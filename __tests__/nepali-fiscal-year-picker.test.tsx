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

it("shows an empty field for half a period, or none", () => {
  const from = year(0).from
  const bad = new Date("")
  for (const period of [null, { from: null, to: null }, { from }, { from: bad, to: bad }, { from, to: bad }]) {
    for (const prop of ["value", "defaultValue"]) {
      const { container, unmount } = render(<form><NepaliFiscalYearPicker name="fy" required {...{ [prop]: period }} /></form>)
      expect(screen.getByRole("button")).toHaveTextContent(/^Pick a fiscal year$/)
      const form = container.querySelector("form")!
      expect([...new FormData(form).values()]).toEqual(["", ""])
      expect(form.checkValidity()).toBe(false)
      open()
      expect(screen.getByRole("dialog")).toBeInTheDocument()
      unmount()
    }
  }
})

it("shows a period before 1975 BS in AD, as it is still sent", () => {
  render(<NepaliFiscalYearPicker value={{ from: new Date(1900, 0, 1), to: new Date(1900, 11, 31) }} />)
  expect(screen.getByRole("button")).toHaveTextContent("1900-01-01 AD - 1900-12-31 AD")
})

it("takes a name and a hint, and still tells the year", () => {
  const props = { defaultValue: getFiscalPeriod("year", 2083)!, "aria-describedby": "hint" }
  render(
    <>
      <p id="hint">For the report</p>
      <h2 id="title">Budget</h2>
      <NepaliFiscalYearPicker aria-label="Year" locale="ne" {...props} />
      <NepaliFiscalYearPicker aria-labelledby="title" {...props} />
    </>
  )
  expect(named("Year")).toHaveAccessibleDescription("आ.व. २०८३/८४ For the report")
  expect(named("Year")).toHaveAttribute("lang", "ne")
  expect(named("Budget")).toHaveAccessibleDescription("FY 2083/84 For the report")
})
