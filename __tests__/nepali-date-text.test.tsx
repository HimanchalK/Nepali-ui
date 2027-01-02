import { fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"

import { toDateText, toRangeText } from "@/registry/nepali/lib/nepali-date"
import { NepaliActivityGraph } from "@/registry/nepali/ui/nepali-activity-graph"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"
import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker, NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"
import { NepaliLeaveRequest } from "@/registry/nepali/ui/nepali-leave-request"
import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"

/** 1 Baishakh 2083. */
const NEW_YEAR = new Date(2026, 3, 14)
const button = (name: string | RegExp) => screen.getByRole("button", { name })
const change = jest.fn()
const last = () => change.mock.lastCall

beforeEach(() => {
  change.mockClear()
  jest.useFakeTimers({ now: new Date(2026, 3, 20, 12) })
})
afterEach(() => void jest.useRealTimers())

describe("toDateText", () => {
  it("gives the calendar day at any hour, and nothing for no date", () => {
    expect(toDateText(NEW_YEAR)).toBe("2026-04-14")
    expect(toDateText(new Date(2026, 3, 14, 23, 59, 59))).toBe("2026-04-14")
    expect(toDateText(undefined)).toBeUndefined()
  })
  it("keeps an open range open, in JSON too", () => {
    expect(toRangeText(undefined)).toBeUndefined()
    expect(JSON.stringify(toRangeText({ from: NEW_YEAR }))).toBe('{"from":"2026-04-14"}')
  })
  it("writes the day in BS when asked, in the digits 0 to 9", () => {
    expect(toDateText(NEW_YEAR, "bs")).toBe("2083-01-01")
    // Asar 2083 has 32 days.
    expect(toRangeText({ from: NEW_YEAR, to: new Date(2026, 6, 16) }, "bs")).toEqual({ from: "2083-01-01", to: "2083-03-32" })
    expect([toDateText(undefined, "bs"), toDateText(new Date(""), "bs"), toDateText(new Date(1900, 0, 1), "bs")]).toEqual([undefined, undefined, undefined])
  })
  it("still goes into map, which passes an index too", () => {
    expect([NEW_YEAR].map(toDateText)).toEqual(["2026-04-14"])
    expect([{ from: NEW_YEAR }].map(toRangeText)).toEqual([{ from: "2026-04-14" }])
  })
})

describe("dates as text, beside the Date", () => {
  it("in the date picker, and undefined once cleared", () => {
    render(<NepaliDatePicker defaultValue={NEW_YEAR} onValueChange={change} />)
    fireEvent.click(button(/2083/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(last()).toEqual([new Date(2026, 3, 23), "2026-04-23"])
    fireEvent.click(button(/2083/))
    fireEvent.click(button("Clear"))
    expect(last()).toEqual([undefined, undefined])
  })
  it("still takes a state setter as it is", () => {
    function Form() {
      const [date, setDate] = React.useState<Date>()
      return <><NepaliDatePicker value={date} onValueChange={setDate} /><output>{toDateText(date)}</output></>
    }
    render(<Form />)
    fireEvent.click(button(/Pick a date/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(screen.getByRole("status")).toHaveTextContent("2026-04-23")
  })
  it("on Nepal's clock, wherever the visitor is", () => {
    render(<NepaliDatePicker timeZone="Asia/Kathmandu" defaultMonth={NEW_YEAR} onValueChange={change} />)
    fireEvent.click(button(/Pick a date/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(last()[1]).toBe("2026-04-23")
  })
  it("in the range picker, from the first click", () => {
    render(<NepaliDateRangePicker numberOfMonths={1} defaultMonth={NEW_YEAR} onValueChange={change} />)
    fireEvent.click(button(/Pick a date/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(last()[1]).toEqual(toRangeText(last()[0]))
    expect(last()[1].from).toBe("2026-04-23")
    fireEvent.click(button(/Baishakh 12th/))
    expect(last()[1]).toEqual({ from: "2026-04-23", to: "2026-04-25" })
  })
  it("in the typed input, and nothing for half a date", () => {
    render(<NepaliDateInput onValueChange={change} />)
    const input = screen.getByRole("textbox")
    fireEvent.change(input, { target: { value: "2083-01-01" } })
    expect(last()).toEqual([NEW_YEAR, "2026-04-14"])
    fireEvent.change(input, { target: { value: "२०८३-०१-१०" } })
    expect(last()[1]).toBe("2026-04-23")
    fireEvent.change(input, { target: { value: "2083-01-9" } })
    fireEvent.change(input, { target: { value: "2083-13" } })
    fireEvent.blur(input)
    expect(last()).toEqual([undefined, undefined])
  })
  it("at both ends of the calendar", () => {
    render(<NepaliDateInput onValueChange={change} />)
    const input = screen.getByRole("textbox")
    fireEvent.change(input, { target: { value: "1975-01-01" } })
    expect(last()[1]).toBe("1918-04-13")
    fireEvent.change(input, { target: { value: "2100-12-30" } })
    expect(last()[1]).toBe("2044-04-12")
  })
  it("in the converter, from either side", () => {
    render(<NepaliDateConverter onValueChange={change} />)
    fireEvent.change(document.querySelector('input[type="date"]')!, { target: { value: "2026-04-23" } })
    expect(last()).toEqual([new Date(2026, 3, 23), "2026-04-23"])
  })
  it("in the wheels", () => {
    render(<NepaliWheelPicker defaultValue={NEW_YEAR} onValueChange={change} />)
    fireEvent.keyDown(screen.getByRole("listbox", { name: "Day" }), { key: "ArrowDown" })
    expect(last()).toEqual([new Date(2026, 3, 15), "2026-04-15"])
  })
  it("in the filter, after the preset", () => {
    render(<NepaliDateFilter onValueChange={change} />)
    fireEvent.click(button("This month"))
    expect(last().slice(1)).toEqual(["this-month", { from: "2026-04-14", to: "2026-05-14" }])
    fireEvent.click(button("All"))
    expect(last()).toEqual([undefined, undefined, undefined])
  })
  it("in the fiscal year picker", () => {
    render(<NepaliFiscalYearPicker smallest="year" onValueChange={change} />)
    fireEvent.click(button(/Pick a fiscal year/))
    fireEvent.click(button(/^FY 2082\/83/))
    expect(last()[1]).toEqual({ from: "2025-07-17", to: "2026-07-16" })
  })
  it("in the leave request, after the count", () => {
    render(<NepaliLeaveRequest policy={{ weeklyOff: [6], holidays: false }} onValueChange={change} />)
    fireEvent.click(screen.getAllByRole("button")[0])
    fireEvent.click(button(/Baishakh 10th/))
    fireEvent.click(button(/Baishakh 12th/))
    expect(last()[2]).toEqual({ from: "2026-04-23", to: "2026-04-25" })
  })
  it("on the citizenship certificate", () => {
    render(<NepaliCitizenshipInput onValueChange={change} />)
    fireEvent.change(screen.getByLabelText("Date of issue (BS)"), { target: { value: "2060-01-15" } })
    expect(last()).toEqual([{ issuedOn: new Date(2003, 3, 28) }, "2003-04-28"])
  })
  it("in the event calendar, for a day and a month", () => {
    const month = jest.fn()
    render(<NepaliEventCalendar events={[]} onSelectDate={change} onMonthChange={month} />)
    fireEvent.click(button(/Baishakh 10th/))
    expect(last()).toEqual([new Date(2026, 3, 23), "2026-04-23"])
    fireEvent.click(button("Next month"))
    expect(last()[0]).toBeUndefined()
    expect(month.mock.lastCall).toEqual([new Date(2026, 4, 15), "2026-05-15"])
  })
  it("in the activity graph", () => {
    render(<NepaliActivityGraph days={[]} aria-label="Attendance" onSelectDate={change} />)
    fireEvent.click(button(/^Baishakh 1st, 2083/))
    expect(last()).toEqual([NEW_YEAR, "2026-04-14"])
  })
})

test("the first press selects a date that is there, and the next one places the caret", () => {
  render(<NepaliDateInput aria-label="Date" defaultValue={new Date(2026, 3, 14)} />)
  const input = screen.getByLabelText<HTMLInputElement>("Date")
  const press = () => {
    fireEvent.mouseDown(input)
    input.focus()
    input.setSelectionRange(4, 4)
    fireEvent.click(input)
    return [input.selectionStart, input.selectionEnd]
  }
  expect(press()).toEqual([0, 10])
  expect(press()).toEqual([4, 4])
})
