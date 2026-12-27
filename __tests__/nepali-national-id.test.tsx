import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import {
  formatNationalId,
  groupNationalId,
  maskNationalId,
  parseNationalId,
} from "@/registry/nepali/lib/nepali-national-id"
import { NepaliNationalIdInput } from "@/registry/nepali/ui/nepali-national-id-input"

describe("the functions", () => {
  it.each([
    "1234567890", "123-456-789-0", "123 456 789 0", " 123–456—789‑0\n", "१२३-४५६-७८९-०", "१२३४567890", "\u200e123-456-789-0\u202c",
  ])("read %j", (text) => expect(parseNationalId(text)).toBe("1234567890"))

  it.each(["", null, undefined, "123456789", "12345678901", "123-456-789-x", "+1234567890", "123.456.7890"])(
    "reject %j", (text) => expect(parseNationalId(text)).toBeNull())

  it("keep a zero in front", () => expect(formatNationalId("0123456789")).toBe("012-345-678-9"))

  it("group what there is", () => {
    const steps = ["", "1", "123", "1234", "123456", "1234567", "123456789", "1234567890", "12345678901"]
    expect(steps.map((digits) => groupNationalId(digits))).toEqual([
      "", "1", "123", "123-4", "123-456", "123-456-7", "123-456-789", "123-456-789-0", "123-456-789-01",
    ])
  })

  it("format and mask whole numbers only", () => {
    expect(formatNationalId("1234567890", "ne")).toBe("१२३-४५६-७८९-०")
    expect(maskNationalId("1234567890")).toBe("•••-•••-789-0")
    expect(maskNationalId("१२३-४५६-७८९-०", "ne")).toBe("•••-•••-७८९-०")
    for (const none of ["", null, undefined, "123456789"])
      expect([formatNationalId(none), maskNationalId(none)]).toEqual(["", ""])
  })
})

describe("NepaliNationalIdInput", () => {
  const input = () => screen.getByRole<HTMLInputElement>("textbox")
  const type = (value: string) => fireEvent.change(input(), { target: { value } })

  /** What a browser does: the text and the caret change, then the event comes. "|" is the caret. */
  function edit(result: string, inputType = "insertText") {
    const field = input()
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    setter.call(field, result.replace("|", ""))
    field.setSelectionRange(result.indexOf("|"), result.indexOf("|"))
    fireEvent(field, new InputEvent("input", { bubbles: true, inputType }))
  }
  const shown = () => {
    const { value, selectionStart } = input()
    return `${value.slice(0, selectionStart!)}|${value.slice(selectionStart!)}`
  }

  it("puts in the dashes, and gives a value once the number is whole", () => {
    const onValueChange = jest.fn()
    render(<NepaliNationalIdInput onValueChange={onValueChange} />)
    let text = ""
    for (const digit of "123456789") {
      edit(`${text}${digit}|`)
      text = input().value
    }
    expect(shown()).toBe("123-456-789|")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input()).not.toHaveAttribute("aria-invalid", "true")
    edit("123-456-7890|")
    expect(shown()).toBe("123-456-789-0|")
    expect(onValueChange.mock.calls).toEqual([["1234567890"]])
    edit("123-456-789-|", "deleteContentBackward")
    expect(shown()).toBe("123-456-789|")
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
    expect(onValueChange).toHaveBeenCalledTimes(2)
  })

  it("keeps the caret where it was", () => {
    render(<NepaliNationalIdInput defaultValue="123456789" />)
    type("12345678")
    edit("129|3-456-78")
    expect(shown()).toBe("129-|345-678")
    edit("129-3|5-678", "deleteContentBackward")
    expect(shown()).toBe("129-3|56-78")
    edit("129-3x|56-78")
    expect(shown()).toBe("129-3|56-78")
  })

  it("deletes the digit beside a dash", () => {
    render(<NepaliNationalIdInput defaultValue="1234567890" />)
    edit("123|456-789-0", "deleteContentBackward")
    expect(shown()).toBe("12|4-567-890")
    edit("124|567-890", "deleteContentForward")
    expect(shown()).toBe("124-|678-90")
  })

  it("takes pasted numbers, and does not cut one that is too long", () => {
    const onValueChange = jest.fn()
    render(<NepaliNationalIdInput onValueChange={onValueChange} />)
    edit("NIN: १२३ ४५६ ७८९ ०|", "insertFromPaste")
    expect(shown()).toBe("123-456-789-0|")
    expect(onValueChange.mock.calls).toEqual([["1234567890"]])
    // An eleventh digit is not taken.
    edit("1239|-456-789-0")
    expect(shown()).toBe("123-|456-789-0")
    expect(onValueChange).toHaveBeenCalledTimes(1)
    edit("123456789012|", "insertFromPaste")
    expect(shown()).toBe("123-456-789-012|")
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
    expect(input()).toBeInvalid()
  })

  it("marks a short number invalid on blur, and an empty field valid", () => {
    const { rerender } = render(<NepaliNationalIdInput />)
    type("12345")
    expect(input()).toBeValid()
    fireEvent.blur(input())
    expect(input()).toHaveValue("123-45")
    expect(input()).toBeInvalid()
    expect(input().validationMessage).toBe("A National Identity Number has 10 digits.")
    rerender(<NepaliNationalIdInput locale="ne" />)
    expect(input()).toHaveValue("१२३-४५")
    expect(input().validationMessage).toBe("राष्ट्रिय परिचय नम्बर १० अङ्कको हुन्छ।")
    type("")
    fireEvent.blur(input())
    expect(input()).toBeValid()
  })

  it("follows a controlled value", () => {
    function Form() {
      const [nin, setNin] = useState<string | null | undefined>("123-456-789-0")
      return (
        <>
          <NepaliNationalIdInput locale="ne" value={nin} onValueChange={setNin} />
          <button onClick={() => setNin(null)}>Clear</button>
          <output>{nin}</output>
        </>
      )
    }
    render(<Form />)
    expect(input()).toHaveValue("१२३-४५६-७८९-०")
    type("0000000001")
    expect(input()).toHaveValue("०००-०००-०००-१")
    expect(screen.getByRole("status")).toHaveTextContent("0000000001")
    fireEvent.click(screen.getByText("Clear"))
    expect(input()).toHaveValue("")
    expect(input()).toBeValid()
  })

  it("sends the digits in a form, blocks a short number, and resets", () => {
    jest.useFakeTimers()
    const { container } = render(<form><NepaliNationalIdInput name="nin" required defaultValue="1234567890" /></form>)
    const form = container.querySelector("form")!
    const sent = () => Object.fromEntries(new FormData(form))
    expect(sent()).toEqual({ nin: "1234567890" })
    type("")
    expect(form.checkValidity()).toBe(false)
    type("१११-२")
    fireEvent.keyDown(input(), { key: "Enter" })
    expect(form.checkValidity()).toBe(false)
    expect(sent()).toEqual({ nin: "" })
    type("१११-२२२-३३३-४")
    expect(form.checkValidity()).toBe(true)
    expect(sent()).toEqual({ nin: "1112223334" })
    act(() => {
      form.reset()
      jest.runAllTimers()
    })
    expect(input()).toHaveValue("123-456-789-0")
    jest.useRealTimers()
  })

  it("asks for digits, and for no autofill", () => {
    render(<NepaliNationalIdInput aria-label="NIN" />)
    expect(screen.getByLabelText("NIN")).toBe(input())
    expect(input()).toHaveAttribute("inputmode", "numeric")
    expect(input()).toHaveAttribute("autocomplete", "off")
    expect(input()).toHaveAttribute("placeholder", "e.g. 123-456-789-0")
  })
})
