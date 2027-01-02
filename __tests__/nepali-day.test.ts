import { addDays as addADDays } from "date-fns"

import { toAD, toBS } from "../packages/nepali-ui/src/convert"
import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import { addDays, addMonths, adOf, bsOf, getMonthWeeks, tidyDay } from "@/registry/nepali/lib/nepali-day"

const FIRST = new Date(1918, 3, 13)
const COUNT = 45972

test("every day of the calendar is the same as today's functions say, both ways", () => {
  const wrong: string[] = []
  for (let i = 0; i < COUNT; i++) {
    const date = addADDays(FIRST, i)
    const ad = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    const bs = bsOf(ad)
    if (!bs || bs !== toBS(ad) || adOf(bs) !== ad || toAD(bs) !== ad) wrong.push(ad)
  }
  expect(wrong).toEqual([])
  expect([bsOf("1918-04-12"), bsOf("2044-02-25")]).toEqual([null, toBS("2044-02-25")])
})

test("months are added as the calendars do it", () => {
  for (let i = 0; i < COUNT - 500; i += 11) {
    const date = addADDays(FIRST, i)
    const bs = formatBSDate(date, "yyyy-MM-dd")
    for (const count of [1, 12]) expect(addMonths(bs, count)).toBe(formatBSDate(nepaliDateLib.addMonths!(date, count), "yyyy-MM-dd"))
  }
  expect(addMonths("2083-01-31", -1)).toBe("2082-12-30")
  expect([addMonths("1975-01-01", -1), addMonths("2100-12-01", 1), addDays("1975-01-01", -1)]).toEqual([null, null, null])
})

test("text that is no day gives null", () => {
  for (const text of ["", "2083-01-32", "2083-13-01", "2101-01-01", "soon"]) {
    expect([tidyDay(text), adOf(text), addDays(text, 1), addMonths(text, 1), getMonthWeeks(text)]).toEqual([null, null, null, null, null])
  }
  for (const text of ["", "2026-02-30", "2026-13-01", "26-1-1"]) expect(bsOf(text)).toBeNull()
  expect(tidyDay("२०८३/१/५")).toBe("2083-01-05")
})

test("a month has whole weeks from Sunday, also at the ends of the calendar", () => {
  const weeks = getMonthWeeks("2083-01-15")!
  expect(weeks.every((week) => week.length === 7)).toBe(true)
  expect(weeks[0].map((day) => day?.bs.slice(8))).toEqual(["29", "30", "01", "02", "03", "04", "05"])
  expect(weeks.flat().filter((day) => day?.inMonth)).toHaveLength(31)
  expect(weeks[0][2]).toEqual({ bs: "2083-01-01", ad: "2026-04-14", inMonth: true })
  expect(getMonthWeeks("1975-01-01")![0][0]).toBeNull()
  expect(getMonthWeeks("2100-12-01")!.flat().filter((day) => day?.inMonth).length).toBeGreaterThan(28)
})
