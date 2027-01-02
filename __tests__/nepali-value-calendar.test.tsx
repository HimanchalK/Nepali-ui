import { fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"

import { getFiscalPeriod } from "@/registry/nepali/lib/nepali-fiscal-year"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker, NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"
import { NepaliLeaveRequest } from "@/registry/nepali/ui/nepali-leave-request"
import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"

/** 1 and 7 Baishakh 2083. */
const NEW_YEAR = new Date(2026, 3, 14)
const WEEK = { from: NEW_YEAR, to: new Date(2026, 3, 20) }
const button = (name: string | RegExp) => screen.getByRole("button", { name })
const change = jest.fn()
/** The last argument of the last call: the date as text. */
const text = () => change.mock.lastCall.at(-1)

/** What a form around the field sends. */
function sent(field: React.ReactNode) {
  const { container } = render(<form>{field}</form>)
  return Object.fromEntries(new FormData(container.querySelector("form")!))
}

beforeEach(() => {
  change.mockClear()
  jest.useFakeTimers({ now: new Date(2026, 3, 20, 12) })
})
afterEach(() => void jest.useRealTimers())

describe('valueCalendar="bs" in a form', () => {
  const policy = { weeklyOff: [6], holidays: false as const }
  const week = { "d-from": "2083-01-01", "d-to": "2083-01-07" }

  it.each<[string, React.ReactNode, object]>([
    ["date picker", <NepaliDatePicker key="" valueCalendar="bs" name="d" defaultValue={NEW_YEAR} />, { d: "2083-01-01" }],
    ["date input", <NepaliDateInput key="" valueCalendar="bs" name="d" defaultValue={NEW_YEAR} />, { d: "2083-01-01" }],
    ["wheel picker", <NepaliWheelPicker key="" valueCalendar="bs" name="d" defaultValue={NEW_YEAR} />, { d: "2083-01-01" }],
    ["range picker", <NepaliDateRangePicker key="" valueCalendar="bs" name="d" defaultValue={WEEK} />, week],
    ["date filter", <NepaliDateFilter key="" valueCalendar="bs" name="d" defaultValue={WEEK} />, week],
    ["leave request", <NepaliLeaveRequest key="" valueCalendar="bs" name="d" defaultValue={WEEK} policy={policy} />, week],
    // Asar 2084 has 32 days, which no English month has.
    ["fiscal year picker", <NepaliFiscalYearPicker key="" valueCalendar="bs" name="d" defaultValue={getFiscalPeriod("year", 2083)!} />, { "d-from": "2083-04-01", "d-to": "2084-03-32" }],
  ])("%s sends the Nepali date", (_, field, values) => {
    expect(sent(field)).toEqual(values)
  })

  it("citizenship sends the day of issue in BS, and the rest as before", () => {
    expect(
      sent(<NepaliCitizenshipInput valueCalendar="bs" name="c" defaultValue={{ number: "12-01-70-12345", issuedOn: NEW_YEAR }} />)
    ).toMatchObject({ "c-number": "12-01-70-12345", "c-issued-on": "2083-01-01" })
  })

  it("keeps ASCII digits in Nepali, as it is data", () => {
    expect(sent(<NepaliDatePicker locale="ne" valueCalendar="bs" name="d" defaultValue={NEW_YEAR} />)).toEqual({ d: "2083-01-01" })
  })

  it("sends AD without it, and with \"ad\"", () => {
    expect(sent(<NepaliDatePicker name="d" defaultValue={NEW_YEAR} />)).toEqual({ d: "2026-04-14" })
    expect(sent(<NepaliDatePicker valueCalendar="ad" name="e" defaultValue={NEW_YEAR} />)).toEqual({ e: "2026-04-14" })
  })

  it("sends nothing for a day that the BS calendar lacks", () => {
    expect(sent(<NepaliDatePicker valueCalendar="bs" name="d" defaultValue={new Date(1900, 0, 1)} />)).toEqual({ d: "" })
  })

  it("leaves no stray attribute in the page", () => {
    const { container } = render(
      <>
        <NepaliLeaveRequest valueCalendar="bs" policy={policy} />
        <NepaliCitizenshipInput valueCalendar="bs" />
        <NepaliDateFilter valueCalendar="bs" />
      </>
    )
    expect(container.innerHTML).not.toMatch(/valuecalendar/i)
  })
})

describe('valueCalendar="bs" in onValueChange', () => {
  it("gives the Date as before, and the text in BS", () => {
    render(<NepaliDatePicker valueCalendar="bs" defaultValue={NEW_YEAR} onValueChange={change} />)
    fireEvent.click(button(/2083/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(change.mock.lastCall).toEqual([new Date(2026, 3, 23), "2083-01-10"])
    fireEvent.click(button(/2083/))
    fireEvent.click(button("Clear"))
    expect(change.mock.lastCall).toEqual([undefined, undefined])
  })
  it("in the range picker, also while one end is open", () => {
    render(<NepaliDateRangePicker valueCalendar="bs" defaultMonth={NEW_YEAR} onValueChange={change} />)
    fireEvent.click(button(/Pick a date/))
    fireEvent.click(button(/Baishakh 10th/))
    expect(text().from).toBe("2083-01-10")
    fireEvent.click(button(/Baishakh 12th/))
    expect(text()).toEqual({ from: "2083-01-10", to: "2083-01-12" })
  })
  it("in the typed input, in the same form whatever was typed", () => {
    render(<NepaliDateInput valueCalendar="bs" onValueChange={change} />)
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "२०८३/१/१०" } })
    expect(text()).toBe("2083-01-10")
  })
  it("in the date filter", () => {
    render(<NepaliDateFilter valueCalendar="bs" onValueChange={change} />)
    fireEvent.click(button("Today"))
    expect(text()).toEqual({ from: "2083-01-07", to: "2083-01-07" })
  })
  it("in the fiscal year picker", () => {
    render(<NepaliFiscalYearPicker smallest="year" valueCalendar="bs" onValueChange={change} />)
    fireEvent.click(button(/Pick a fiscal year/))
    fireEvent.click(button(/^FY 2082\/83/))
    expect(text()).toEqual({ from: "2082-04-01", to: "2083-03-32" })
  })
})
