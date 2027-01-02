/**
 * `@himanchal/nepali-ui/date`: dates of the Bikram Sambat calendar as text,
 * "2083-01-15", from 1975 to 2100 BS. As text they have no time and no time zone,
 * and two of them compare as they are: "2083-01-15" < "2083-02-01". A BS date may
 * also come as "२०८३/१/५". What is no date, or outside the calendar, gives null.
 *
 * The build makes one file of it that loads nothing else.
 */
import {
  convertADToBS,
  convertBSToAD,
  getDaysInBSMonth,
  parseBSDate,
  toDayNumber,
  type BSDate,
} from "@/registry/nepali/lib/nepali-date"
import { readDate } from "@/registry/nepali/lib/nepali-relative-time"

const write = (year: number, month: number, day: number) =>
  [String(year).padStart(4, "0"), month, day]
    .map((part) => String(part).padStart(2, "0"))
    .join("-")

const toBSText = (ad: Date): string | null => {
  const bs = convertADToBS(ad)
  return bs && write(bs.year, bs.month + 1, bs.day)
}

const toADText = (ad: Date) =>
  write(ad.getFullYear(), ad.getMonth() + 1, ad.getDate())

/** An empty column of a database arrives as null, whatever the type says. */
const parse = (bs: string): Date | null =>
  typeof bs === "string" ? parseBSDate(bs) : null

const read = (bs: string): BSDate | null => {
  const ad = parse(bs)
  return ad && convertADToBS(ad)
}

/**
 * An AD day in BS: "2026-04-14" gives "2083-01-01". Takes what databases and APIs
 * give, also with a time; a moment with a zone is read on Nepal's clock, and a
 * `Date` on the clock of the machine.
 */
export function toBS(ad: string | Date): string | null {
  // `new Date` finds a date in almost any text.
  if (typeof ad === "string" && !/^\s*\d{4}-\d{2}-\d{2}(?!\d)/.test(ad)) return null
  const day = readDate(ad)?.local
  return day ? toBSText(day) : null
}

/** A BS day in AD: "2083-01-01" gives "2026-04-14". */
export function toAD(bs: string): string | null {
  const ad = parse(bs)
  return ad && toADText(ad)
}

/** Days later, or earlier with a number below zero. */
export function addBSDays(bs: string, count: number): string | null {
  const ad = parse(bs)
  // "1" from a form would be joined to the day instead of added.
  if (!ad || !Number.isInteger(count)) return null
  return toBSText(new Date(ad.getFullYear(), ad.getMonth(), ad.getDate() + count))
}

/** Months later, or earlier. The 32nd becomes the last day of a shorter month. */
export function addBSMonths(bs: string, count: number): string | null {
  const from = read(bs)
  if (!from || !Number.isInteger(count)) return null
  const index = from.year * 12 + from.month + count
  const year = Math.floor(index / 12)
  const month = index - year * 12
  const days = getDaysInBSMonth(year, month)
  return days ? write(year, month + 1, Math.min(from.day, days)) : null
}

/** Years later, or earlier. The 32nd becomes the last day of a shorter month. */
export function addBSYears(bs: string, count: number): string | null {
  return Number.isInteger(count) ? addBSMonths(bs, count * 12) : null
}

/** The first day of the month that a day is in. */
export function firstDayOfBSMonth(bs: string): string | null {
  const day = read(bs)
  return day && write(day.year, day.month + 1, 1)
}

/** The last day of the month that a day is in: the 29th to the 32nd. */
export function lastDayOfBSMonth(bs: string): string | null {
  const day = read(bs)
  return day && write(day.year, day.month + 1, getDaysInBSMonth(day.year, day.month)!)
}

export interface BSAge {
  years: number
  months: number
  days: number
}

/** By its clock of 5:45 ahead, so that it also works where there is no `Intl`. */
const todayInNepal = () =>
  toBS(new Date(Date.now() + 345 * 60_000).toISOString().slice(0, 10))

/**
 * The age on a day in BS, which is today in Nepal if left out. A month is full on
 * the day of birth, or on the last day of a month that is too short for it. Null
 * before the birth.
 */
export function getBSAge(
  birth: string,
  on: string = todayInNepal() ?? ""
): BSAge | null {
  const from = read(birth)
  const to = read(on)
  if (!from || !to) return null
  let months = (to.year - from.year) * 12 + to.month - from.month
  if (to.day < Math.min(from.day, getDaysInBSMonth(to.year, to.month)!)) months--
  if (months < 0) return null
  const full = parse(addBSMonths(birth, months)!)!
  return {
    years: Math.floor(months / 12),
    months: months % 12,
    days: toDayNumber(convertBSToAD(to)!) - toDayNumber(full),
  }
}

export interface BSMonthDay {
  /** "2083-01-15" */
  bs: string
  /** "2026-04-28" */
  ad: string
  /** False for the days before and after the month, which fill its weeks. */
  inMonth: boolean
}

/**
 * The weeks of the month that a day is in, each from Sunday to Saturday. Null
 * stands for a day outside the calendar.
 */
export function getBSMonthWeeks(bs: string): (BSMonthDay | null)[][] | null {
  const from = read(bs)
  const first = from && convertBSToAD({ ...from, day: 1 })
  if (!first) return null
  const month = write(from.year, from.month + 1, 1).slice(0, 7)
  const before = first.getDay()
  const weeks = Math.ceil((before + getDaysInBSMonth(from.year, from.month)!) / 7)
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const ad = new Date(first.getFullYear(), first.getMonth(), first.getDate() + week * 7 + weekday - before)
      const day = toBSText(ad)
      return day ? { bs: day, ad: toADText(ad), inMonth: day.startsWith(month) } : null
    })
  )
}
