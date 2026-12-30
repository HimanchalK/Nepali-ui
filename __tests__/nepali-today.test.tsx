import { fireEvent, render, screen } from "@testing-library/react"
import { isSameDay, startOfDay } from "date-fns"

import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker, NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"

const today = startOfDay(new Date())
const old = new Date(2015, 3, 20)
const button = () => screen.getByRole("button", { name: /^(Today|आज)$/ })
const todayCell = () => screen.queryByRole("button", { name: /^(Today|आज), / })

test("picks today in a picker, as midnight and as text, and closes it", () => {
  const onValueChange = jest.fn()
  render(<NepaliDatePicker defaultValue={old} onValueChange={onValueChange} />)
  fireEvent.click(screen.getByRole("button"))
  expect(todayCell()).toBeNull()
  fireEvent.click(button())
  expect(onValueChange).toHaveBeenCalledTimes(1)
  expect(onValueChange).toHaveBeenCalledWith(today, toDateText(today))
  expect(screen.queryByRole("dialog")).toBeNull()
})

test("picks today in the typed field, in Nepali", () => {
  const onValueChange = jest.fn()
  render(<NepaliDateInput locale="ne" onValueChange={onValueChange} />)
  fireEvent.click(screen.getByRole("button"))
  fireEvent.click(button())
  expect(onValueChange).toHaveBeenCalledWith(today, toDateText(today))
})

test("goes to today in a range, and picks nothing", () => {
  const onValueChange = jest.fn()
  render(<NepaliDateRangePicker defaultValue={{ from: old, to: old }} onValueChange={onValueChange} />)
  fireEvent.click(screen.getByRole("button"))
  fireEvent.click(button())
  expect(todayCell()).not.toBeNull()
  expect(onValueChange).not.toHaveBeenCalled()
})

test("does not clear today when it is chosen already", () => {
  const onSelect = jest.fn()
  render(<NepaliCalendar mode="single" selected={today} onSelect={onSelect} />)
  fireEvent.click(button())
  expect(onSelect).not.toHaveBeenCalled()
})

test("is off where today can't be picked, and can be left out", () => {
  const { rerender } = render(
    <NepaliCalendar mode="single" disabled={(date) => isSameDay(date, today)} />
  )
  expect(button()).toBeDisabled()
  rerender(<NepaliCalendar key="old" mode="single" endMonth={old} />)
  expect(button()).toBeDisabled()
  rerender(<NepaliCalendar mode="single" showToday={false} />)
  expect(screen.queryByRole("button", { name: "Today" })).toBeNull()
})
