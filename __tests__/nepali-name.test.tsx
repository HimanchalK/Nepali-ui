import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { NepaliNameInput, type NepaliName } from "@/registry/nepali/ui/nepali-name-input"

const en = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name in English" })
const ne = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name in Nepali" })
const type = (field: HTMLInputElement, value: string) => fireEvent.change(field, { target: { value } })
/** Letter by letter, as a person does. */
const typeSlowly = (text: string) => {
  for (let i = 1; i <= text.length; i++) type(en(), text.slice(0, i))
}

describe("NepaliNameInput", () => {
  it.each([
    ["Sita Shrestha", "सीता श्रेष्ठ"], ["RAM BAHADUR THAPA", "राम बहादुर थापा"], ["Himanchal Khatiwada", "हिमाञ्चल खतिवडा"],
    ["Pooja Kumari Yadav", "पूजा कुमारी यादव"],
  ])("writes %s in Nepali", (english, nepali) => {
    render(<NepaliNameInput />)
    typeSlowly(english)
    expect(en()).toHaveValue(english)
    expect(ne()).toHaveValue(nepali)
  })

  it("changes the spelling of the word being typed with the arrows", () => {
    const onValueChange = jest.fn()
    render(<NepaliNameInput onValueChange={onValueChange} />)
    typeSlowly("Ram")
    fireEvent.keyDown(en(), { key: "ArrowDown" })
    expect(ne()).toHaveValue("रम")
    type(en(), "Ram ")
    expect(screen.queryByRole("listbox")).toBeNull()
    type(en(), "Ram Thapa")
    expect(ne()).toHaveValue("रम थापा")
    expect(onValueChange).toHaveBeenLastCalledWith({ en: "Ram Thapa", ne: "रम थापा" })
  })

  it("takes a spelling with a click, and closes with Escape and on blur", () => {
    render(<NepaliNameInput />)
    typeSlowly("Hari Ram")
    fireEvent.click(screen.getByRole("option", { name: "रम" }))
    expect(ne()).toHaveValue("हरि रम")
    expect(screen.getByRole("option", { name: "रम" })).toHaveAttribute("aria-selected", "true")
    expect(fireEvent.keyDown(en(), { key: "Escape" })).toBe(false)
    expect(screen.queryByRole("listbox")).toBeNull()
    type(en(), "Hari Rama")
    fireEvent.blur(en())
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("keeps corrections, and leaves a different Nepali name alone", () => {
    render(<NepaliNameInput />)
    typeSlowly("Sita")
    type(ne(), "सिता")
    type(en(), "Sita Thapa")
    expect(ne()).toHaveValue("सिता थापा")
    type(ne(), "सिता कुमारी थापा")
    type(en(), "Sita Thapaa")
    expect(ne()).toHaveValue("सिता कुमारी थापा")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  describe("with the same word twice", () => {
    /** Types at a place, letter by letter. "<" deletes the letter before. */
    const typeAt = (caret: number, keys: string) => {
      for (const key of keys) {
        const { value } = en()
        const before = key === "<" ? value.slice(0, caret - 1) : value.slice(0, caret) + key
        paste(before, value.slice(caret))
        caret = before.length
      }
    }
    /** Changes the text at once. The caret stands between the two parts. */
    const paste = (before: string, after: string) =>
      fireEvent.change(en(), { target: { value: before + after, selectionStart: before.length, selectionEnd: before.length } })
    const start = (nepali: string) => {
      render(<NepaliNameInput />)
      typeSlowly("Ram Ram")
      type(ne(), nepali)
    }

    it("keeps a correction at its place while typing goes on", () => {
      start("राम रम")
      typeAt(7, " Rai")
      expect(ne()).toHaveValue("राम रम राई")
      typeAt(11, "<<<<")
      expect(ne()).toHaveValue("राम रम")
    })
    it("chosen with the arrows too", () => {
      render(<NepaliNameInput />)
      typeSlowly("Ram Ram")
      fireEvent.keyDown(en(), { key: "ArrowDown" })
      typeAt(7, " Rai")
      expect(ne()).toHaveValue("राम रम राई")
    })
    it("when the word before it is deleted, by letters or at once", () => {
      start("राम रम")
      typeAt(4, "<<<<")
      expect(en()).toHaveValue("Ram")
      expect(ne()).toHaveValue("रम")
    })
    it("when the word before it is cut", () => {
      start("राम रम")
      paste("", "Ram")
      expect(ne()).toHaveValue("रम")
    })
    it("when the word after it is cut", () => {
      start("राम रम")
      paste("Ram ", "")
      expect(ne()).toHaveValue("राम")
    })
    it("when a word is typed before it, and then one after it", () => {
      start("रम राम")
      typeAt(0, "Sita ")
      expect(ne()).toHaveValue("सीता रम राम")
      typeAt(12, " Rai")
      expect(en()).toHaveValue("Sita Ram Ram Rai")
      expect(ne()).toHaveValue("सीता रम राम राई")
    })
    it("when the same word is typed before it", () => {
      start("रम राम")
      typeAt(0, "Ram ")
      expect(ne()).toHaveValue("राम रम राम")
    })
    it("when another is pasted over its neighbour, or over all", () => {
      start("राम रम")
      paste("Hari", " Ram")
      expect(ne()).toHaveValue("हरि रम")
      paste("Sita Thapa", "")
      expect(ne()).toHaveValue("सीता थापा")
    })
    it("and never when the Nepali name was rewritten", () => {
      start("राम बहादुर रम")
      typeAt(7, " Rai")
      expect(ne()).toHaveValue("राम बहादुर रम")
    })
    it("nor over a Nepali name that was written first", () => {
      render(<NepaliNameInput />)
      type(ne(), "सिता थपा")
      typeAt(0, "Sita Thapa")
      expect(ne()).toHaveValue("सिता थपा")
      typeAt(10, " Rai")
      expect(ne()).toHaveValue("सिता थपा राई")
    })
  })

  it("marks the language of each part", () => {
    const { container } = render(<NepaliNameInput locale="ne" />)
    expect(container.firstChild).toHaveAttribute("lang", "ne")
    expect(screen.getByRole("textbox", { name: "नाम (अङ्ग्रेजीमा)" })).toHaveAttribute("lang", "en")
  })

  it("follows a controlled value, sends both, and resets", async () => {
    function Form() {
      const [name, setName] = useState<NepaliName | null>({ en: "Ram", ne: "राम" })
      return (
        <>
          <NepaliNameInput value={name} onValueChange={setName} />
          <button onClick={() => setName(null)}>empty</button>
        </>
      )
    }
    const { unmount } = render(<Form />)
    fireEvent.click(screen.getByText("empty"))
    expect(en()).toHaveValue("")
    expect(ne()).toHaveValue("")
    unmount()

    const { container } = render(<form><NepaliNameInput name="father" defaultValue={{ en: "Hari", ne: "हरि" }} /></form>)
    const form = container.querySelector("form")!
    type(en(), "Hari Thapa")
    expect(Object.fromEntries(new FormData(form))).toEqual({ "father-en": "Hari Thapa", "father-ne": "हरि थापा" })
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(en()).toHaveValue("Hari")
    expect(ne()).toHaveValue("हरि")
  })
})
