import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import {
  convertPreeti,
  looksLikePreeti,
} from "@/registry/nepali/lib/nepali-preeti-detect"
import {
  NepaliPreetiInput,
  type NepaliPreetiInputProps,
} from "@/registry/nepali/ui/nepali-preeti-input"

describe("looksLikePreeti", () => {
  it.each([
    "g]kfn",
    "g]kfn ;/sf/",
    "k|wfgdGqL",
    "sf7df8f}+",
    "hfgsf/L",
    // Lines as documents have them: a year, a virama that was typed, and
    // letters of the old keys that are not on the keyboard, such as ¿ and –.
    "k|:tfljt ah]6 M cfly{s jif{ @)*#–@)*$",
    "xfd|f ljBfyL{x¿sf] glthf clxn] x]g'{xf];\\ M",
    ";+;b\\ ejg glhs}sf] gofF k':tsfno M ;do / lgod",
  ])("knows %s", (text) => expect(looksLikePreeti(text)).toBe(true))

  it.each([
    "",
    "Dear sir",
    "Himanchal Khatiwada",
    "don't, it's",
    "and/or, he/she, km/h",
    "Name/Address",
    "c/o Ram Thapa, A/C no. 0123",
    "McDonald on YouTube",
    "A4 size paper",
    "covid19, 9am 5pm",
    "‘Quoted’ and “quoted”",
    "ram.sharma@example.com",
    "https://example.com/a/b?c=1",
    "9841234567, 2081/05/12",
    "mero naam ram ho",
    // Letters alone could be anything.
    "gfd ldlt",
    "नेपाल (२०८०).",
    "नेपाल g]kfn",
  ])("leaves %s", (text) => expect(looksLikePreeti(text)).toBe(false))
})

describe("convertPreeti", () => {
  it("keeps addresses, spaces and lines", () => {
    expect(convertPreeti("g]kfn  ;/sf/\n\tinfo@example.com (www.example.com")).toBe(
      "नेपाल  सरकार\n\tinfo@example.com ९www.example.com"
    )
    expect(convertPreeti("7]ufgf M info@example.com")).toBe("ठेगाना : info@example.com")
    // No address: a full stop without a space after it.
    expect(convertPreeti("5.sf")).toBe("छ।का")
  })

  it("keeps lines of English if asked to", () => {
    const english = "Please send this form by Friday."
    expect(convertPreeti(`g]kfn\n${english}`, { keepEnglish: true })).toBe(`नेपाल\n${english}`)
    expect(convertPreeti(english)).not.toBe(english)
  })

  it("does not hang on a long row of letters", () => {
    const long = "A".repeat(20_000)
    expect(looksLikePreeti(`${long}]`)).toBe(false)
    expect(convertPreeti(long)).toBe(long)
  })
})

describe("NepaliPreetiInput", () => {
  const field = () => screen.getByRole<HTMLTextAreaElement>("textbox")
  const button = (name: string) => screen.getByRole("button", { name })
  const offered = () => screen.queryByRole("group", { name: "Preview in Unicode" })

  /** What a browser does when text is typed or pasted over the selection. */
  function insert(text: string, inputType = "insertText") {
    const input = field()
    if (inputType === "insertFromPaste") fireEvent.paste(input)
    const { selectionStart: start, selectionEnd: end, value } = input
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!
    act(() => {
      setter.call(input, value.slice(0, start) + text + value.slice(end))
      input.setSelectionRange(start + text.length, start + text.length)
      input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType }))
    })
  }
  const paste = (text: string) => insert(text, "insertFromPaste")
  const select = (start: number, end = start) => field().setSelectionRange(start, end)

  function Controlled(props: NepaliPreetiInputProps) {
    const [text, setText] = useState(props.defaultValue ?? "")
    return (
      <>
        <NepaliPreetiInput {...props} value={text} onValueChange={setText} />
        <button onClick={() => setText("something else")}>Load</button>
      </>
    )
  }

  it("converts only the pasted piece, once asked, and puts it back", async () => {
    render(<Controlled defaultValue="(a) old (b)" />)
    select(4, 7)
    paste("g]kfn")
    expect(field()).toHaveValue("(a) g]kfn (b)")
    expect(offered()).toHaveTextContent("नेपाल")
    expect(screen.getByRole("status")).toHaveTextContent("This looks like Preeti")

    await act(async () => fireEvent.click(button("Convert")))
    expect(field()).toHaveValue("(a) नेपाल (b)")
    expect(field()).toHaveFocus()
    expect(offered()).toBeNull()
    expect(screen.getByRole("status")).toHaveTextContent("Converted to Unicode.")

    // Undo keeps what was typed since, on both sides.
    select(field().value.length)
    insert("!")
    select(0)
    insert("> ")
    await act(async () => fireEvent.click(button("Undo")))
    expect(field()).toHaveValue("> (a) g]kfn (b)!")
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull()
  })

  it("offers nothing for English, Unicode or what is typed", () => {
    render(<NepaliPreetiInput />)
    paste("Dear sir, ")
    paste("नेपाल ")
    insert("g]kfn")
    expect(offered()).toBeNull()
    expect(screen.getByRole("status")).toBeEmptyDOMElement()
  })

  it("takes the offer back once the piece is different", () => {
    render(<Controlled />)
    paste("g]kfn")
    select(2)
    insert("x")
    expect(offered()).toBeNull()

    select(0, 9)
    paste("g]kfn")
    expect(offered()).not.toBeNull()
    fireEvent.click(button("Load"))
    expect(offered()).toBeNull()
    expect(field()).toHaveValue("something else")
  })

  it("keeps the text as it is", () => {
    render(<NepaliPreetiInput />)
    paste("g]kfn")
    fireEvent.click(button("Keep as it is"))
    expect(offered()).toBeNull()
    expect(field()).toHaveValue("g]kfn")
  })

  it("converts the selection, also words of letters alone", async () => {
    render(<NepaliPreetiInput defaultValue="gfd M (क)." />)
    select(0)
    fireEvent.click(button("Preeti to Unicode"))
    expect(screen.getByRole("status")).toHaveTextContent("Select the text in Preeti first.")
    select(0, 10)
    fireEvent.click(button("Preeti to Unicode"))
    expect(screen.getByRole("status")).toHaveTextContent("already in Unicode")
    expect(field()).toHaveValue("gfd M (क).")
    select(0, 3)
    await act(async () => fireEvent.click(button("Preeti to Unicode")))
    expect(field()).toHaveValue("नाम M (क).")
    await act(async () => fireEvent.click(button("Undo")))
    expect(field()).toHaveValue("gfd M (क).")
  })

  it("converts everything when nothing is selected, but for lines of English", async () => {
    render(<NepaliPreetiInput defaultValue={"g]kfn\nDear sir and madam"} />)
    select(0)
    await act(async () => fireEvent.click(button("Preeti to Unicode")))
    expect(field()).toHaveValue("नेपाल\nDear sir and madam")
    await act(async () => fireEvent.click(button("Undo")))
    expect(field()).toHaveValue("g]kfn\nDear sir and madam")
  })

  it("converts letters alone when they are all there is", async () => {
    render(<NepaliPreetiInput defaultValue="gfd" />)
    select(0)
    await act(async () => fireEvent.click(button("Preeti to Unicode")))
    expect(field()).toHaveValue("नाम")
  })

  it("leaves a piece that would not fit", () => {
    render(<NepaliPreetiInput maxLength={6} defaultValue="q/ qq" />)
    select(0, 5)
    fireEvent.click(button("Preeti to Unicode"))
    expect(field()).toHaveValue("q/ qq")
    expect(screen.getByRole("status")).toHaveTextContent("too long")
  })

  it("does nothing while it can't be edited", () => {
    const { rerender } = render(<NepaliPreetiInput />)
    paste("g]kfn")
    rerender(<NepaliPreetiInput readOnly />)
    expect(offered()).toBeNull()
    expect(button("Preeti to Unicode")).toBeDisabled()
  })

  it("resets with its form, and speaks Nepali", async () => {
    const { container } = render(
      <form><NepaliPreetiInput name="notice" locale="ne" defaultValue="क" /></form>
    )
    select(1)
    paste("g]kfn")
    expect(button("बदल्नुहोस्")).toBeEnabled()
    const form = container.querySelector("form")!
    expect(new FormData(form).get("notice")).toBe("कg]kfn")
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(field()).toHaveValue("क")
    expect(screen.queryByRole("button", { name: "बदल्नुहोस्" })).toBeNull()
  })
})
