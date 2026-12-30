import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import { NepaliPhoneSignIn } from "@/registry/nepali/blocks/nepali-phone-sign-in"
import { cleanAmount, roundAmount } from "@/registry/nepali/lib/nepali-amount"
import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { putBack } from "@/registry/nepali/lib/put-back"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"
import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker, NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliLandAreaInput } from "@/registry/nepali/ui/nepali-land-area-input"
import { NepaliLeaveRequest } from "@/registry/nepali/ui/nepali-leave-request"
import { NepaliNationalIdInput } from "@/registry/nepali/ui/nepali-national-id-input"

/** Types as a browser does: each key takes the place of what is selected. */
function type(input: HTMLInputElement, text: string, inputType = "insertText") {
  for (const key of inputType === "insertText" ? text : [text]) {
    const [start, end] = [input.selectionStart!, input.selectionEnd!]
    const next = input.value.slice(0, start) + key + input.value.slice(end)
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, next)
    input.setSelectionRange(start + key.length, start + key.length)
    fireEvent(input, new InputEvent("input", { bubbles: true, inputType: inputType.split(" ")[0], data: key }))
  }
}
const paste = (input: HTMLInputElement, text: string) => type(input, text, "insertFromPaste")
const box = () => screen.getAllByRole<HTMLInputElement>("textbox")[0]
const sent = (container: HTMLElement) => container.querySelector<HTMLInputElement>("[name=x]")!.value

describe("putBack", () => {
  it.each([
    // old, typed, caret, selected again, whole
    ["1200", "R", 1, [0, 4], true],
    ["1200", "12R00", 3, [2, 2], false],
    ["1200", "1R0", 2, [1, 3], false],
    ["1200", "1200R", 5, [4, 4], false],
    ["", "R", 1, [0, 0], true],
  ])("%s with %s", (old, typed, caret, range, whole) => {
    const input = document.createElement("input")
    input.value = typed
    input.setSelectionRange(caret, caret)
    expect(putBack(input, old)).toBe(whole)
    expect([input.value, input.selectionStart, input.selectionEnd]).toEqual([old, ...range])
  })
})

describe("typing a date with spaces", () => {
  it.each([
    ["2083 1 15", "2083-01-15"], ["2083 1 25", "2083-01-25"], ["2083 1 5", "2083-01-05"],
    ["2083 01 15", "2083-01-15"], ["2083 11 5", "2083-11-05"], ["2083 12 30", "2083-12-30"],
    ["2083-1-15", "2083-01-15"], ["2083/1/15", "2083-01-15"], ["2083.1.15", "2083-01-15"],
    ["20830115", "2083-01-15"], ["2083 1 15 ", "2083-01-15"], ["२०८३ १ १५", "2083-01-15"],
    ["2083115", "2083-11-05"],
  ])("%s", (text, shown) => {
    render(<NepaliDateInput />)
    type(box(), text)
    expect(box().value).toBe(shown)
  })
  it("refuses a letter over a chosen date, and still replaces it", () => {
    const { container } = render(<NepaliDateInput name="x" defaultValue={new Date(2026, 3, 14)} />)
    box().select()
    type(box(), "a2083-02-01")
    expect(sent(container)).toBe("2026-05-15")
  })
  it.each(["2083-01-155", "2083-1-155", "2083 01 155"])("does not cut a pasted %s", (text) => {
    const { container } = render(<NepaliDateInput name="x" />)
    paste(box(), text)
    fireEvent.blur(box())
    expect([box().value, sent(container), box().validity.valid]).toEqual([text, "", false])
  })
  it.each(["20830115", "2083 0115", "2083-1-15", " 2083 1 15 "])("reads a pasted %s", (text) => {
    const { container } = render(<NepaliDateInput name="x" />)
    paste(box(), text)
    expect(sent(container)).toBe("2026-04-28")
  })
})

describe("an amount typed over another", () => {
  it.each([
    [1200, "Rs 500", "500"], [77, "Rs. 500", "500"], [1200, "रु. ५००", "500"], [1200, "-500", "500"],
    [1200, "500", "500"], [1200, ".5", "0.5"], [undefined, "Rs. 500", "500"], [1200, "abc", "1200"],
  ])("%s with %s", (before, text, value) => {
    const { container } = render(<NepaliAmountInput name="x" defaultValue={before} />)
    box().select()
    type(box(), text)
    expect(sent(container)).toBe(value)
  })
  it("replaces only the selected part", () => {
    const { container } = render(<NepaliAmountInput name="x" defaultValue={1234} />)
    box().setSelectionRange(2, 4) // "1,[23]4"
    type(box(), "R9")
    expect(sent(container)).toBe("194")
  })
  it.each([
    ["12345.678", "12345.68"], ["Rs. 5,000 only", "5000"], ["रु. ५,००० मात्र ।", "5000"], ["5,000/- only", "5000"], ["0.999", "1"],
  ])("pastes %s", (text, value) => {
    const { container } = render(<NepaliAmountInput name="x" />)
    paste(box(), text)
    expect(sent(container)).toBe(value)
  })
  it.each([
    [12.5, 5, "500", "12.50"], [1234.5, 8, "67", "1234.50"], [12.5, 4, "99", "12.50"], [12.5, 0, "500", "50012.50"],
  ])("does not round %s when something is pasted into it", (before, at, text, value) => {
    const { container } = render(<NepaliAmountInput name="x" defaultValue={before} />)
    box().setSelectionRange(at, at)
    paste(box(), text)
    expect(Number(sent(container))).toBe(Number(value))
  })
  it("pastes 1,200.00 into a field without paisa, but not 1,200.50", () => {
    const { container } = render(<NepaliAmountInput name="x" paisa={false} />)
    paste(box(), "1,200.50")
    expect(sent(container)).toBe("")
    paste(box(), "1,200.00")
    expect(sent(container)).toBe("1200")
  })
  it("still refuses a third digit after the point, and text", () => {
    expect([cleanAmount("12.345"), cleanAmount("only"), cleanAmount("5 onlyx"), roundAmount("abc")]).toEqual([null, "", null, "abc"])
  })
  it("keeps what is selected in a land area too", () => {
    const { container } = render(<NepaliLandAreaInput name="x" defaultValue={5476} />)
    box().select()
    type(box(), "-5")
    expect(sent(container)).toBe(String(5 * 5476))
  })
})

describe("a phone's keyboard, which pastes as if it were typed", () => {
  it("rounds an amount, and does not cut a date", () => {
    const { container, unmount } = render(<NepaliAmountInput name="x" />)
    type(box(), "12345.678", "insertText all")
    expect(sent(container)).toBe("12345.68")
    unmount()
    render(<NepaliDateInput />)
    type(box(), "2083-01-155", "insertText all")
    expect(box().value).toBe("2083-01-155")
  })
  it("leaves text that is no date to be seen", () => {
    render(<NepaliDateInput />)
    type(box(), "Baishakh 1", "insertText all")
    fireEvent.blur(box())
    expect([box().value, box().validity.valid]).toEqual(["Baishakh 1", false])
  })
})

describe("a national ID", () => {
  it.each([["a", "1234567890"], ["-", "1234567890"], ["a5", ""], ["५", ""]])("with %s over it", (text, value) => {
    const { container } = render(<NepaliNationalIdInput name="x" defaultValue="1234567890" />)
    box().select()
    type(box(), text)
    expect(sent(container)).toBe(value)
  })
})

describe("a pasted code", () => {
  const setup = (value = "") => {
    const done = jest.fn()
    render(<NepaliCodeInput defaultValue={value} onComplete={done} />)
    box().setSelectionRange(value.length, value.length)
    return done
  }
  it.each([
    ["12", "654321", "654321"], ["123456", "654321", "654321"], ["123456", "Your code is 654321.", "654321"],
    ["12", "3456", "123456"], ["12", "६५४३२१", "654321"], ["", "654321", "654321"], ["65", "654321", "654321"],
  ])("%s, then %s", (before, text, value) => {
    const done = setup(before)
    paste(box(), text)
    expect([box().value, done.mock.calls]).toEqual([value, [[value]]])
  })
  it("takes no seventh digit", () => {
    const done = setup("123456")
    type(box(), "7")
    expect([box().value, done.mock.calls]).toEqual(["123456", []])
  })
})

describe("a date that is none", () => {
  const none = new Date("")
  it("is no text", () => expect(toDateText(none)).toBeUndefined())
  it.each([
    ["picker", <NepaliDatePicker key="a" name="x" value={none} />],
    ["input", <NepaliDateInput key="b" name="x" value={none} />],
    ["default", <NepaliDateInput key="c" name="x" defaultValue={none} />],
    ["range", <NepaliDateRangePicker key="d" name="x" value={{ from: none, to: none }} />],
    ["nulls", <NepaliDateRangePicker key="e" name="x" value={{ from: null, to: null } as never} />],
    ["filter", <NepaliDateFilter key="f" name="x" value={{ from: none, to: none }} />],
    ["converter", <NepaliDateConverter key="g" value={none} />],
    ["leave", <NepaliLeaveRequest key="h" name="x" policy={{ weeklyOff: [6], holidays: true }} value={{ from: none, to: none }} />],
  ])("leaves the %s empty", (_, element) => {
    const { container } = render(element)
    for (const field of container.querySelectorAll<HTMLInputElement>("input")) expect(field.value).toBe("")
  })
  it("keeps the first day of a range whose last day is none", () => {
    const { container } = render(<NepaliDateRangePicker name="x" value={{ from: new Date(2026, 3, 14), to: none }} />)
    expect([...container.querySelectorAll("input")].map((i) => i.value)).toEqual(["2026-04-14", ""])
  })
  it("shows a date that the BS calendar lacks, as it is sent", () => {
    const { rerender } = render(<NepaliDatePicker value={new Date(1900, 0, 1)} />)
    expect(screen.getByRole("button")).toHaveTextContent("1900-01-01 AD")
    rerender(<NepaliDateInput value={new Date(1900, 0, 1)} />)
    expect(box().value).toBe("1900-01-01 AD")
  })
})

it("keeps shortcuts within the months of the calendar", () => {
  const change = jest.fn()
  render(
    <NepaliDateFilter
      today={new Date(2026, 11, 30)}
      startMonth={new Date(2026, 11, 20)}
      endMonth={new Date(2027, 0, 20)}
      onValueChange={change}
    />
  )
  fireEvent.click(screen.getByRole("button", { name: "This fiscal year" }))
  // Poush and Magh 2083, whole
  expect(change.mock.calls[0][2]).toEqual({ from: "2026-12-16", to: "2027-02-12" })
})

describe("signing in", () => {
  async function toCode(checkCode: () => Promise<string | void>, sendCode = async () => {}) {
    const signedIn = jest.fn()
    render(<NepaliPhoneSignIn sendCode={sendCode} checkCode={checkCode} onSignedIn={signedIn} />)
    type(box(), "9841234567")
    fireEvent.submit(document.querySelector("form")!)
    await screen.findByRole("textbox", { name: /Code/ })
    return signedIn
  }
  it("keeps the code when there is no connection", async () => {
    let online = false
    const signedIn = await toCode(async () => { if (!online) throw new Error("offline") })
    type(box(), "123456")
    expect(await screen.findByRole("alert")).toHaveTextContent("connection")
    expect(box().value).toBe("123456")
    online = true
    fireEvent.submit(document.querySelector("form")!)
    await waitFor(() => expect(signedIn).toHaveBeenCalledTimes(1))
  })
  it("does not stay busy after a function that throws at once", async () => {
    const send = jest.fn(() => { throw new Error() })
    render(<NepaliPhoneSignIn sendCode={send} checkCode={async () => {}} />)
    type(box(), "9841234567")
    for (const times of [1, 2]) {
      fireEvent.submit(document.querySelector("form")!)
      expect(await screen.findByRole("alert")).toBeVisible()
      expect(send).toHaveBeenCalledTimes(times)
    }
  })
  it("empties a code that is wrong", async () => {
    await toCode(async () => "Wrong code")
    type(box(), "123456")
    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong code")
    expect(box().value).toBe("")
  })
  it("ignores a late answer about the old number, and can send again at once", async () => {
    let answer: (message: string) => void = () => {}
    const send = jest.fn(async () => {})
    await toCode(() => new Promise<string>((done) => { answer = done }), send)
    type(box(), "123456")
    fireEvent.click(screen.getByRole("button", { name: "Change number" }))
    // The number is still there.
    fireEvent.submit(document.querySelector("form")!)
    await waitFor(() => expect(send).toHaveBeenCalledTimes(2))
    await screen.findByRole("textbox", { name: /Code/ })
    type(box(), "12")
    answer("Wrong code")
    await new Promise((done) => setTimeout(done))
    expect(screen.queryByRole("alert")).toBeNull()
    expect(box().value).toBe("12")
  })
  it("keeps the code while it is being checked, also with Enter", async () => {
    await toCode(() => new Promise(() => {}))
    type(box(), "123456")
    fireEvent.submit(document.querySelector("form")!)
    await new Promise((done) => setTimeout(done))
    expect(box().value).toBe("123456")
  })
})
