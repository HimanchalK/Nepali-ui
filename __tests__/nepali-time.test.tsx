import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import {
  DAY_PARTS,
  findNepaliTimes,
  formatNepaliTime,
  getDayPart,
  parseNepaliTime,
} from "@/registry/nepali/lib/nepali-time"
import { NepaliTimeInput, type NepaliTimeInputProps } from "@/registry/nepali/ui/nepali-time-input"

const pad = (n: number) => String(n).padStart(2, "0")
const EVERY_MINUTE = Array.from({ length: 1440 }, (_, i) => `${pad(Math.floor(i / 60))}:${pad(i % 60)}`)

describe("the functions", () => {
  it.each(["en", "ne"] as const)("write and read back every minute in %s", (locale) => {
    for (const clock of [12, 24] as const) {
      const texts = EVERY_MINUTE.map((time) => formatNepaliTime(time, locale, { clock }))
      expect(new Set(texts).size).toBe(1440)
      expect(texts.map((text) => parseNepaliTime(text, { clock }))).toEqual(EVERY_MINUTE)
    }
  })

  it("write the word that the standard has for each hour", () => {
    const words = EVERY_MINUTE.filter((time) => time.endsWith(":00")).map((time) => formatNepaliTime(time, "ne").split(" ")[0])
    const expected = [["रात", 4], ["बिहान", 8], ["दिउँसो", 4], ["साँझ", 3], ["बेलुकी", 3], ["रात", 2]] as const
    expect(words).toEqual(expected.flatMap(([word, count]) => Array(count).fill(word)))
    expect([0, 4, 12, 16, 19, 22].map(getDayPart)).toEqual(["night", "morning", "afternoon", "evening", "late-evening", "night"])
  })

  it("write a time", () => {
    expect(formatNepaliTime("10:30", "ne")).toBe("बिहान १०:३०")
    expect(formatNepaliTime("19:00", "ne")).toBe("बेलुकी ७:००")
    expect(formatNepaliTime("00:05")).toBe("12:05 AM")
    expect(formatNepaliTime("12:00")).toBe("12:00 PM")
    expect(formatNepaliTime("07:05:30", "ne", { clock: 24 })).toBe("०७:०५")
    for (const none of ["", null, undefined, "24:00", "7:00", "12:60", "x"]) expect(formatNepaliTime(none)).toBe("")
  })

  it.each([
    ["10:30 am", "10:30"], ["10.30 a.m.", "10:30"], ["बिहान १०:३०", "10:30"], ["७ः३० बजे बिहान", "07:30"],
    ["7 pm", "19:00"], ["7:30P.M.", "19:30"], ["PM 7", "19:00"], ["19.30", "19:30"], ["1930", "19:30"], ["730 pm", "19:30"], ["१९:३०", "19:30"],
    ["साँझ ६ बजे", "18:00"], ["सांझ ६", "18:00"], ["बेलुका ७ बजे", "19:00"], ["बेलुकाको ७ बजे", "19:00"], ["बेलुका ६ बजे", "18:00"], ["बेलुकी ७:००", "19:00"],
    ["राति ८ बजे", "20:00"], ["रातको १२ बजे", "00:00"], ["राति २", "02:00"], ["बिहान ३:००", "03:00"], ["विहान ५", "05:00"],
    ["दिउँसो १२:३०", "12:30"], ["दिउसो २", "14:00"], ["दिउँसो ११", "11:00"], ["अपरान्ह २", "14:00"], ["अपराह्न ७", "19:00"], ["पूर्वाह्न ७", "07:00"],
    ["12 am", "00:00"], ["12 pm", "12:00"], ["noon", "12:00"], ["मध्यान्ह १२:००", "12:00"], ["मध्यरात", "00:00"], ["0:30", "00:30"],
    ["बेलुकी १९:००", "19:00"],
  ])("read %s", (text, time) => expect(findNepaliTimes(text)).toEqual([time]))

  it("give both times where there are two, and guess neither", () => {
    expect(findNepaliTimes("७:००")).toEqual(["07:00", "19:00"])
    expect(findNepaliTimes("12:15 बजे")).toEqual(["00:15", "12:15"])
    expect(parseNepaliTime("07:00")).toBeNull()
    expect(parseNepaliTime("07:00", { clock: 24 })).toBe("07:00")
    expect(parseNepaliTime("7 pm", { clock: 24 })).toBe("19:00")
  })

  it.each(["", "बेलुकी", "बिहान १९:००", "बिहान १२:३०", "राति ६", "13 am", "24:00", "7:60", "7:3", "10:301", "7 8", "7 pm बिहान", "constructor 7", "7 -", "-7"])(
    "do not read %p", (text) => expect(findNepaliTimes(text)).toEqual([])
  )

  it("leave no word with two times for an hour", () => {
    for (const { ne } of DAY_PARTS)
      for (let hour = 1; hour <= 12; hour++) expect(findNepaliTimes(`${ne} ${hour}`).length).toBeLessThanOrEqual(1)
  })
})

describe("NepaliTimeInput", () => {
  const onValueChange = jest.fn()
  beforeEach(() => onValueChange.mockClear())
  const setup = (props: NepaliTimeInputProps = {}) => {
    const { container } = render(<form><NepaliTimeInput aria-label="Time" name="time" onValueChange={onValueChange} {...props} /></form>)
    const form = container.querySelector("form")!
    return { form, field: screen.getByRole<HTMLInputElement>("combobox"), sent: () => new FormData(form).get("time") }
  }
  const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } })
  const options = () => screen.queryAllByRole("option").map((option) => option.textContent)

  it("takes a typed time and writes it out", () => {
    const { field, sent } = setup({ locale: "ne" })
    type(field, "बेलुका 7:30")
    expect(field).toHaveValue("बेलुका ७:३०")
    expect(options()).toEqual(["बेलुकी ७:३०"])
    fireEvent.blur(field)
    expect(field).toHaveValue("बेलुकी ७:३०")
    expect(sent()).toBe("19:30")
    expect(onValueChange.mock.calls).toEqual([["19:30"]])
    type(field, "")
    expect(sent()).toBe("")
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
  })

  it("asks when a time may be two", () => {
    const { field, form, sent } = setup({ locale: "ne", defaultValue: "10:00" })
    type(field, "७:००")
    expect(options()).toEqual(["बिहान ७:००", "बेलुकी ७:००"])
    // Enter does not submit it.
    expect(fireEvent.keyDown(field, { key: "Enter" })).toBe(false)
    fireEvent.blur(field)
    expect(field).toHaveValue("७:००")
    expect(field).toBeInvalid()
    expect(field.validationMessage).toBe("बिहान ७:०० वा बेलुकी ७:०० छान्नुहोस्।")
    expect(form.checkValidity()).toBe(false)
    expect(sent()).toBe("")
    fireEvent.click(screen.getByRole("button", { name: "बेलुकी ७:००" }))
    expect(field).toHaveValue("बेलुकी ७:००")
    expect(form.checkValidity()).toBe(true)
    expect(sent()).toBe("19:00")
    expect(screen.queryByRole("button", { name: "बिहान ७:००" })).toBeNull()
  })

  it("does not ask when min and max leave one", () => {
    const { field, sent } = setup({ min: "10:00", max: "17:00" })
    type(field, "2")
    fireEvent.blur(field)
    expect(field).toHaveValue("2:00 PM")
    type(field, "7 pm")
    fireEvent.blur(field)
    expect(field.validationMessage).toBe("Enter a time from 10:00 AM to 5:00 PM.")
    expect(sent()).toBe("")
  })

  it("keeps text that is no time, to be corrected", () => {
    const { field } = setup({ defaultValue: "10:00" })
    type(field, "soon")
    expect(options()).toEqual([])
    fireEvent.blur(field)
    expect(field).toHaveValue("soon")
    expect(field.validationMessage).toBe("Enter a time, such as 10:30 AM.")
    expect(onValueChange.mock.calls).toEqual([[undefined]])
  })

  it("lists times by the step, over midnight too", () => {
    const { field } = setup({ min: "22:00", max: "01:00", step: 60 })
    fireEvent.click(field)
    expect(options()).toEqual(["10:00 PM", "11:00 PM", "12:00 AM", "1:00 AM"])
    type(field, "23:15")
    expect(onValueChange).toHaveBeenLastCalledWith("23:15")
    fireEvent.blur(field)
    type(field, "2 am")
    fireEvent.blur(field)
    expect(field).toBeInvalid()
  })

  it("goes through the list with the keys", () => {
    const { field, sent } = setup({ defaultValue: "19:30" })
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(options()).toHaveLength(48)
    expect(screen.getByRole("option", { selected: true })).toHaveTextContent("7:30 PM")
    fireEvent.keyDown(field, { key: "ArrowDown" })
    fireEvent.keyDown(field, { key: "Enter" })
    expect(sent()).toBe("20:00")
    expect(options()).toEqual([])
    fireEvent.click(field)
    fireEvent.keyDown(field, { key: "Escape" })
    expect(options()).toEqual([])
  })

  it("opens from the button and closes on a press outside", () => {
    setup()
    fireEvent.click(screen.getByRole("button", { name: "Show times" }))
    expect(options()).toHaveLength(48)
    fireEvent.pointerDown(document.body)
    expect(options()).toEqual([])
    fireEvent.click(screen.getByRole("button", { name: "Show times" }))
    fireEvent.click(screen.getByRole("option", { name: "6:00 PM" }))
    expect(onValueChange).toHaveBeenLastCalledWith("18:00")
  })

  it("follows its value, and goes back when the form is reset", () => {
    jest.useFakeTimers()
    const { form, field, sent } = setup({ defaultValue: "08:00:00" })
    expect(field).toHaveValue("8:00 AM")
    type(field, "9 pm")
    fireEvent.blur(field)
    form.reset()
    act(() => void jest.runAllTimers())
    expect(sent()).toBe("08:00")
    jest.useRealTimers()
  })

  it("lets a new value from outside replace text that was none", () => {
    function Parent() {
      const [time, setTime] = useState<string | undefined>("10:00")
      return <><NepaliTimeInput value={time} onValueChange={setTime} clock={24} /><button onClick={() => setTime("07:00")}>Set</button></>
    }
    render(<Parent />)
    const field = screen.getByRole("combobox")
    type(field, "x")
    fireEvent.blur(field)
    expect(field).toHaveValue("x")
    fireEvent.click(screen.getByText("Set"))
    expect(field).toHaveValue("07:00")
  })
})

describe("the first and last time", () => {
  const field = () => screen.getByRole<HTMLInputElement>("combobox")
  /** The option that the list opens at. */
  const opensAt = (props: NepaliTimeInputProps) => {
    const { unmount } = render(<NepaliTimeInput {...props} />)
    fireEvent.keyDown(field(), { key: "ArrowDown" })
    const text = screen.getByRole("option", { selected: true }).textContent
    unmount()
    return text
  }
  const NIGHT = { min: "20:00", max: "04:00" }

  it("opens the list at the time, or the last one before it", () => {
    expect(opensAt({ defaultValue: "23:45" })).toBe("11:30 PM")
    expect(opensAt({ defaultValue: "00:10" })).toBe("12:00 AM")
    expect(opensAt({})).toBe("9:00 AM")
    expect(opensAt({ ...NIGHT, defaultValue: "01:00" })).toBe("1:00 AM")
    expect(opensAt({ ...NIGHT, defaultValue: "23:59" })).toBe("11:30 PM")
    expect(opensAt(NIGHT)).toBe("8:00 PM")
    expect(opensAt({ min: "10:00", max: "17:00" })).toBe("10:00 AM")
    expect(opensAt({ min: "10:00", max: "17:00", defaultValue: "18:00" })).toBe("5:00 PM")
    expect(opensAt({ min: "10:00", max: "17:00", defaultValue: "08:00" })).toBe("10:00 AM")
    expect(opensAt({ min: "10:10", max: "17:00", step: 45, defaultValue: "17:00" })).toBe("4:55 PM")
  })

  it.each([
    ["en", "Enter a time from 10:00 AM to 5:00 PM."],
    ["ne", "बिहान १०:०० देखि साँझ ५:०० सम्मको समय लेख्नुहोस्।"],
  ] as const)("refuses a given time outside them: %s", (locale, message) => {
    jest.useFakeTimers()
    const { container } = render(<form><NepaliTimeInput name="time" locale={locale} min="10:00" max="17:00" defaultValue="18:00" /></form>)
    const form = container.querySelector("form")!
    expect(screen.getByText(message)).toBeInTheDocument()
    expect(field()).toHaveAttribute("aria-invalid", "true")
    expect(field().validationMessage).toBe(message)
    expect(form.checkValidity()).toBe(false)
    for (const text of ["", "11 am"]) {
      fireEvent.change(field(), { target: { value: text } })
      fireEvent.blur(field())
      expect(form.checkValidity()).toBe(true)
      expect(screen.queryByText(message)).toBeNull()
    }
    form.reset()
    act(() => void jest.runAllTimers())
    expect(form.checkValidity()).toBe(false)
    jest.useRealTimers()
  })

  it("takes the first and the last, and a range over midnight", () => {
    const { rerender } = render(<NepaliTimeInput value="10:00" min="10:00" max="17:00" />)
    const isValid = (value: string, props: NepaliTimeInputProps) => {
      rerender(<NepaliTimeInput value={value} {...props} />)
      return field().validity.valid
    }
    expect(["09:59", "10:00", "17:00:30", "17:01"].map((time) => isValid(time, { min: "10:00", max: "17:00" }))).toEqual([false, true, true, false])
    expect(["19:59", "20:00", "00:00", "04:00", "04:01"].map((time) => isValid(time, NIGHT))).toEqual([false, true, true, true, false])
    expect(isValid("03:00", { min: "soon" })).toBe(true)
    rerender(<NepaliTimeInput value="09:00" min="10:00" disabled />)
    expect(screen.queryByText(/Enter a time/)).toBeNull()
  })
})
