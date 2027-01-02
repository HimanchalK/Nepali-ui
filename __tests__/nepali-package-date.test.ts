import { addDays as addADDays } from "date-fns"

import { toAD as rootToAD, toBS as rootToBS } from "../packages/nepali-ui/src/convert"
import {
  addBSDays,
  addBSMonths,
  addBSYears,
  firstDayOfBSMonth,
  getBSAge,
  getBSMonthWeeks,
  lastDayOfBSMonth,
  toAD,
  toBS,
} from "../packages/nepali-ui/src/date"
import { formatBSDate, getDaysInBSMonth } from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"

const FIRST = new Date(1918, 3, 13)
/** To the last day of 2100 BS. */
const COUNT = 46022

test("every day of the calendar is the same as the main functions say, both ways", () => {
  const wrong: string[] = []
  for (let i = 0; i < COUNT; i++) {
    const date = addADDays(FIRST, i)
    const ad = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    const bs = toBS(ad)
    if (!bs || bs !== rootToBS(ad) || bs !== toBS(date) || toAD(bs) !== ad || rootToAD(bs) !== ad) wrong.push(ad)
  }
  expect(wrong).toEqual([])
  expect([toBS("1918-04-12"), toBS(addADDays(FIRST, COUNT - 1)), toBS(addADDays(FIRST, COUNT))]).toEqual([null, lastDayOfBSMonth("2100-12-01"), null])
})

test("text with a time is read as the main function reads it", () => {
  const texts = ["2026-04-14 10:30:00", "2026-04-13T18:15:00Z", "2026-04-13 18:14:59+00", "2026-04-14T00:00:00", " 2026-04-14 ", "2026-04-144", "14 April 2026", "2026", "2026-02-30", "26-1-1", ""]
  expect(texts.map((text) => toBS(text))).toEqual(texts.map((text) => rootToBS(text)))
  expect([toBS("2026-04-13T18:15:00Z"), toBS("2026-04-13T18:14:59Z")]).toEqual(["2083-01-01", "2082-12-30"])
})

test("months and years are added as the calendars do it", () => {
  for (let i = 0; i < COUNT - 500; i += 11) {
    const date = addADDays(FIRST, i)
    const bs = formatBSDate(date, "yyyy-MM-dd")
    const later = (count: number) => formatBSDate(nepaliDateLib.addMonths!(date, count), "yyyy-MM-dd")
    expect([addBSMonths(bs, 1), addBSMonths(bs, 12), addBSYears(bs, 1)]).toEqual([later(1), later(12), later(12)])
  }
  expect(addBSMonths("2083-01-31", -1)).toBe("2082-12-30")
  expect([addBSMonths("1975-01-01", -1), addBSMonths("2100-12-01", 1), addBSYears("2100-01-01", 1), addBSDays("1975-01-01", -1)]).toEqual([null, null, null, null])
})

test("a month begins on the 1st and ends on its last day", () => {
  for (let year = 1975; year <= 2100; year++)
    for (let month = 0; month < 12; month++) {
      const at = `${year}-${String(month + 1).padStart(2, "0")}`
      expect([firstDayOfBSMonth(`${at}-15`), lastDayOfBSMonth(`${at}-15`)]).toEqual([`${at}-01`, `${at}-${getDaysInBSMonth(year, month)}`])
    }
})

test("an age adds up to the day it is asked for, and never to a full month too few", () => {
  let count = 0
  for (let i = 0; i < COUNT; i += 97)
    for (let j = i; j < COUNT; j += 1009) {
      const [birth, on] = [i, j].map((day) => toBS(addADDays(FIRST, day))!)
      const { years, months, days } = getBSAge(birth, on)!
      const whole = years * 12 + months
      const next = addBSMonths(birth, whole + 1)
      if (addBSDays(addBSMonths(birth, whole)!, days) !== on || months > 11 || days < 0 || (next && next <= on)) throw new Error(`${birth} to ${on}`)
      count++
    }
  expect(count).toBeGreaterThan(10000)
  expect(getBSAge("2058-03-12", "2083-09-18")).toEqual({ years: 25, months: 6, days: 6 })
  expect(getBSAge("2083-01-15", "2083-01-15")).toEqual({ years: 0, months: 0, days: 0 })
  expect(getBSAge("2083-01-15", "2083-01-14")).toBeNull()
})

test("an age without a day is the age today in Nepal", () => {
  // 00:10 in Nepal on 14 April 2026, and still the 13th in UTC.
  jest.useFakeTimers({ now: new Date("2026-04-13T18:25:00Z") })
  expect(getBSAge("2082-01-01")).toEqual({ years: 1, months: 0, days: 0 })
  jest.useRealTimers()
})

test("what is no date gives null", () => {
  const all = (bs: string) => [toAD(bs), addBSDays(bs, 1), addBSMonths(bs, 1), addBSYears(bs, 1), firstDayOfBSMonth(bs), lastDayOfBSMonth(bs), getBSMonthWeeks(bs), getBSAge(bs), getBSAge("2050-01-01", bs)]
  for (const text of ["", "2083-01-32", "2083-13-01", "2101-01-01", "soon", null, undefined]) {
    const list = all(text as string)
    // Left out, the second day of an age is today.
    expect(text === undefined ? list.slice(0, -1) : list).toEqual(list.map(() => null).slice(text === undefined ? 1 : 0))
  }
  expect([toBS(null as never), toBS(undefined as never), toBS(new Date(NaN))]).toEqual([null, null, null])
  // From a form or a division: no wrong date, but none.
  for (const count of ["1", 1.5, NaN, Infinity, undefined] as number[])
    expect([addBSDays("2083-01-15", count), addBSMonths("2083-01-15", count), addBSYears("2083-01-15", count)]).toEqual([null, null, null])
  expect(addBSDays("२०८३/१/५", 0)).toBe("2083-01-05")
})

test("a month has whole weeks from Sunday, also at the ends of the calendar", () => {
  const weeks = getBSMonthWeeks("2083-01-15")!
  expect(weeks.every((week) => week.length === 7)).toBe(true)
  expect(weeks[0].map((day) => day?.bs.slice(8))).toEqual(["29", "30", "01", "02", "03", "04", "05"])
  expect(weeks.flat().filter((day) => day?.inMonth)).toHaveLength(31)
  expect(weeks[0][2]).toEqual({ bs: "2083-01-01", ad: "2026-04-14", inMonth: true })
  expect(getBSMonthWeeks("1975-01-01")![0][0]).toBeNull()
  expect(getBSMonthWeeks("2100-12-01")!.flat().filter((day) => day?.inMonth).length).toBeGreaterThan(28)
})
