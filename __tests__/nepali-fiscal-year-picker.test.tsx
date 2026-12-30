import { act, fireEvent, render, screen, within } from "@testing-library/react"

import { toRangeText } from "@/registry/nepali/lib/nepali-date"
import {
  formatFiscalPeriod,
  getFiscalDate,
  getFiscalPeriod,
} from "@/registry/nepali/lib/nepali-fiscal-year"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"

it("tells the chosen year besides its label", () => {
  render(
    <>
      <label htmlFor="year">Report for</label>
      <NepaliFiscalYearPicker id="year" defaultValue={{ from: new Date(2026, 6, 17), to: new Date(2027, 6, 16) }} />
    </>
  )
  expect(screen.getByRole("button", { name: "Report for" })).toHaveAccessibleDescription("FY 2083/84")
})

// The popover finds its place a moment after it opens. Without this the page is gone by then.
afterEach(() => act(() => new Promise<void>((done) => setTimeout(done))))

const thisYear = getFiscalDate(new Date())!.year
const year = (back: number) => getFiscalPeriod("year", thisYear - back)!
const named = (name: string | RegExp) => screen.getByRole("button", { name })
const open = () => fireEvent.click(screen.getByRole("button"))

it.each([
  ["en", /^This year, /, 0],
  ["en", /^Last year, /, 1],
  ["ne", /^यो वर्ष, /, 0],
  ["ne", /^गत वर्ष, /, 1],
] as const)("picks a whole year in one press: %s %s", (locale, name, back) => {
  for (const smallest of ["month", "quarter", "year"] as const) {
    const onValueChange = jest.fn()
    const { unmount } = render(
      <NepaliFiscalYearPicker locale={locale} smallest={smallest} onValueChange={onValueChange} />
    )
    open()
    fireEvent.click(named(name))
    expect(onValueChange).toHaveBeenCalledWith(year(back), toRangeText(year(back)))
    expect(screen.queryByRole("dialog")).toBeNull()
    unmount()
  }
})

it("turns off a year that is not allowed", () => {
  render(<NepaliFiscalYearPicker disabled={({ from }) => from >= year(0).from} />)
  open()
  expect(named(/^This year/)).toBeDisabled()
  expect(named(/^Last year/)).toBeEnabled()
})

it("goes to a far year through the list, and picks nothing on the way", () => {
  const onValueChange = jest.fn()
  render(<NepaliFiscalYearPicker onValueChange={onValueChange} />)
  open()
  fireEvent.click(named(/choose another year/))
  const list = within(screen.getByRole("dialog"))
  expect(document.activeElement).toHaveAccessibleName(formatFiscalPeriod(year(0)))
  fireEvent.click(named("Previous"))
  const far = getFiscalPeriod("year", thisYear - 13)!
  fireEvent.click(list.getByRole("button", { name: formatFiscalPeriod(far) }))
  expect(onValueChange).not.toHaveBeenCalled()
  expect(document.activeElement).toHaveTextContent(formatFiscalPeriod(far))
  fireEvent.click(named(/^Whole year/))
  expect(onValueChange).toHaveBeenCalledWith(far, toRangeText(far))
})
