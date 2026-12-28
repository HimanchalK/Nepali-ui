import { act, fireEvent, render, screen } from "@testing-library/react"

import { countSms, findSmsUnicode, toPlainSms } from "@/registry/nepali/lib/nepali-sms"
import { NepaliSmsInput } from "@/registry/nepali/ui/nepali-sms-input"

const parts = (text: string) => [countSms(text).parts, countSms(text).left]

describe("countSms", () => {
  it("follows the limits of plain text", () => {
    expect(parts("")).toEqual([0, 160])
    expect(parts("a".repeat(160))).toEqual([1, 0])
    expect(parts("a".repeat(161))).toEqual([2, 145])
    expect(parts("a".repeat(306))).toEqual([2, 0])
    expect(parts("a".repeat(307))).toEqual([3, 152])
  })
  it("follows the limits of Unicode, for the whole message", () => {
    expect(parts("न".repeat(70))).toEqual([1, 0])
    expect(parts("न".repeat(71))).toEqual([2, 63])
    expect(parts("a".repeat(70) + "’")).toEqual([2, 63])
    expect(parts("न".repeat(134))).toEqual([2, 0])
    expect(parts("न".repeat(135))).toEqual([3, 66])
  })
  it("counts the extension table twice in plain text only", () => {
    for (const char of "^{}\\[~]|€") expect(parts(char)).toEqual([1, 158])
    expect(parts("[न")).toEqual([1, 68])
    expect(countSms("@£$¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ¤¡ÄÖÑÜ§¿äöñüà").isUnicode).toBe(false)
    for (const char of "`\tçêÀα") expect(countSms(char).isUnicode).toBe(true)
  })
  it("never cuts a character in half", () => {
    // 306 fit into two parts, but € would lie across the first two.
    expect(parts("a".repeat(152) + "€" + "a".repeat(152))).toEqual([3, 152])
    expect(parts("a".repeat(151) + "€" + "a".repeat(153))).toEqual([2, 0])
    expect(parts("न".repeat(66) + "🎉" + "न".repeat(66))).toEqual([3, 66])
    expect(parts("न".repeat(65) + "🎉" + "न".repeat(67))).toEqual([2, 0])
    expect(parts("🎉")).toEqual([1, 68])
  })
  it("takes the line break of a form as one character", () => {
    expect(parts("a\r\nb")).toEqual(parts("a\nb"))
    expect(parts("a\nb")).toEqual([1, 157])
  })
  it("knows the count of providers that take é for Unicode", () => {
    expect(countSms("é" + "a".repeat(99))).toEqual({ isUnicode: false, parts: 1, left: 60, strictParts: 2 })
    expect(countSms("a".repeat(100)).strictParts).toBe(1)
    expect(countSms("न".repeat(100)).strictParts).toBe(2)
  })
})

/** Sparrow's calculator, as its page had it on 2026-12-28. */
function sparrow(text: string) {
  const [single, split] = /[^\x00-\x7f]/.test(text) ? [70, 67] : [160, 153]
  if (text.length <= single) return [text ? 1 : 0, single - text.length]
  const count = Math.ceil(text.length / split)
  return [count, count * split - text.length]
}

it("agrees with the calculator of Sparrow SMS, but for a few characters", () => {
  for (const text of ["a".repeat(161), "a\nb", "🎉", "न".repeat(150), "Namaste “दाइ”"])
    expect(parts(text)).toEqual(sparrow(text))
  expect([sparrow("€"), parts("€")]).toEqual([[1, 69], [1, 158]])
  expect([sparrow("["), parts("[")]).toEqual([[1, 159], [1, 158]])
  expect(sparrow("é".repeat(100))[0]).toBe(countSms("é".repeat(100)).strictParts)
})

describe("findSmsUnicode and toPlainSms", () => {
  it("lists each character once, and an emoji as one", () => {
    expect(findSmsUnicode("“a” “b” € 🇳🇵👍🏽")).toEqual(["“", "”", "🇳🇵", "👍🏽"])
    expect(findSmsUnicode("plain [€]\r\n")).toEqual([])
  })
  it("replaces what Word puts in", () => {
    expect(toPlainSms("“It’s”\u00a010–12…\t`x`\u200b\u00ad\u2028• y")).toBe("\"It's\" 10-12... 'x'\n- y")
  })
  it("leaves a text alone that stays Unicode", () => {
    for (const text of ["“र्\u200dयाल”…", "दाइ – भाइ", "“Party” 🎉"]) expect(toPlainSms(text)).toBe(text)
  })
})

const field = () => screen.getByRole("textbox") as HTMLTextAreaElement
const type = (value: string) => fireEvent.change(field(), { target: { value } })
const WORD = "“Sale”" + "a".repeat(70)

describe("NepaliSmsInput", () => {
  it("shows the parts and the room left, also in Nepali", () => {
    const change = jest.fn()
    const { container, rerender } = render(<NepaliSmsInput onValueChange={change} aria-describedby="more" />)
    expect(container).toHaveTextContent("0 parts 160 characters left")
    expect(screen.queryByRole("button")).toBeNull()
    type("a".repeat(161))
    expect(change).toHaveBeenLastCalledWith("a".repeat(161))
    expect(container).toHaveTextContent("2 parts 145 characters left")
    expect(field()).toHaveAccessibleDescription("2 parts 145 characters left")
    expect(field().getAttribute("aria-describedby")).toMatch(/ more$/)
    rerender(<NepaliSmsInput locale="ne" />)
    expect(container).toHaveTextContent("२ भाग १४५ अक्षर बाँकी")
  })
  it("replaces the characters from Word, and goes back to the field", () => {
    const change = jest.fn()
    const { container } = render(<NepaliSmsInput defaultValue={WORD} onValueChange={change} />)
    expect(container).toHaveTextContent("2 parts")
    expect(container).toHaveTextContent("because of: “ ”")
    fireEvent.click(screen.getByRole("button", { name: "Use plain characters" }))
    expect(change).toHaveBeenCalledWith('"Sale"' + "a".repeat(70))
    expect(container).toHaveTextContent("1 part 84 characters left")
    expect(field()).toHaveFocus()
    expect(screen.queryByRole("button")).toBeNull()
  })
  it("offers no replacement that does nothing or is not allowed", () => {
    const { container, rerender } = render(<NepaliSmsInput value="“Party” 🎉" />)
    expect(container).toHaveTextContent("because of: “ ” 🎉")
    for (const props of [{ value: "“Party” 🎉" }, { value: WORD, readOnly: true }, { value: WORD, disabled: true }, { value: "a…", maxLength: 3 }]) {
      rerender(<NepaliSmsInput {...props} />)
      expect(screen.queryByRole("button")).toBeNull()
    }
  })
  it("names what can't be seen, and doesn't list Nepali", () => {
    const { container, rerender } = render(<NepaliSmsInput value={"a\u00a0b\tc\u200bd\u200de"} />)
    expect(container).toHaveTextContent("because of: special space tab hidden character")
    rerender(<NepaliSmsInput value="“नमस्ते”" />)
    expect(container).toHaveTextContent("because of the Nepali characters.")
  })
  it("tells when some providers count more", () => {
    const { container, rerender } = render(<NepaliSmsInput value={"é" + "a".repeat(99)} />)
    expect(container).toHaveTextContent("Some providers count 2 parts, because of: é")
    rerender(<NepaliSmsInput value="Café" />)
    expect(container).not.toHaveTextContent("providers")
  })
  it("follows its value and the form", () => {
    jest.useFakeTimers()
    const { container, rerender } = render(<form><NepaliSmsInput name="sms" defaultValue="Hi" /></form>)
    const form = container.querySelector("form")!
    type("Hello")
    expect(new FormData(form).get("sms")).toBe("Hello")
    form.reset()
    act(() => void jest.runAllTimers())
    expect(field()).toHaveValue("Hi")
    rerender(<form><NepaliSmsInput key="new" value={null} /></form>)
    type("Hello")
    expect(field()).toHaveValue("")
    jest.useRealTimers()
  })
})

it("gives what the docs say", () => {
  expect(countSms("Your order is ready.")).toEqual({ isUnicode: false, parts: 1, left: 140, strictParts: 1 })
  expect(countSms("तपाईंको सामान तयार छ।")).toEqual({ isUnicode: true, parts: 1, left: 49, strictParts: 1 })
  expect(findSmsUnicode("It’s ready 🎉")).toEqual(["’", "🎉"])
  expect(toPlainSms("It’s ready…")).toBe("It's ready...")
  const offer = "“Dashain sale”: 20% off all shoes until Saturday. Visit us at New Road."
  expect([countSms(offer).parts, countSms(toPlainSms(offer)).parts]).toEqual([2, 1])
})
