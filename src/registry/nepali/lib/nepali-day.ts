/**
 * Days of the Bikram Sambat calendar as text, "2083-01-15": no `Date`, and so no
 * time and no time zone. Two of them compare as text: "2083-01-15" < "2083-02-01".
 * Text that is no day, and a day outside the calendar, gives null.
 */
import {
  BS_MIN_YEAR,
  convertADToBS,
  convertBSToAD,
  getDaysInBSMonth,
  parseBSDate,
  type BSDate,
} from "@/registry/nepali/lib/nepali-date"

const write = (year: number, month: number, day: number) =>
  [String(year).padStart(4, "0"), month, day]
    .map((part) => String(part).padStart(2, "0"))
    .join("-")

const fromAD = (ad: Date): string | null => {
  const bs = convertADToBS(ad)
  return bs && write(bs.year, bs.month + 1, bs.day)
}

const toADText = (ad: Date) =>
  write(ad.getFullYear(), ad.getMonth() + 1, ad.getDate())

/** The BS day of a day in AD. */
export function bsOf(ad: string): string | null {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(ad)?.map(Number) ?? []
  const date = new Date(year, month - 1, day)
  return date.getMonth() === month - 1 ? fromAD(date) : null
}

/** The AD day of a day in BS, also of one written "२०८३/१/५". */
export function adOf(bs: string): string | null {
  const ad = parseBSDate(bs)
  return ad && toADText(ad)
}

/** A day as it is kept: "२०८३/१/५" gives "2083-01-05". */
export function tidyDay(bs: string): string | null {
  const ad = parseBSDate(bs)
  return ad && fromAD(ad)
}

const read = (bs: string): BSDate | null => {
  const ad = parseBSDate(bs)
  return ad && convertADToBS(ad)
}

/** Days later, or earlier with a number below zero. */
export function addDays(bs: string, count: number): string | null {
  const ad = parseBSDate(bs)
  return ad && fromAD(new Date(ad.getFullYear(), ad.getMonth(), ad.getDate() + count))
}

/** Months later. The 32nd becomes the last day of a shorter month. */
export function addMonths(bs: string, count: number): string | null {
  const from = read(bs)
  if (!from) return null
  const index = from.year * 12 + from.month + count
  const year = Math.floor(index / 12)
  const month = index - year * 12
  const days = getDaysInBSMonth(year, month)
  return days && write(year, month + 1, Math.min(from.day, days))
    || null
}

export interface MonthDay {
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
export function getMonthWeeks(bs: string): (MonthDay | null)[][] | null {
  const from = read(bs)
  const first = from && convertBSToAD({ ...from, day: 1 })
  if (!first) return null
  const before = first.getDay()
  const weeks = Math.ceil((before + getDaysInBSMonth(from.year, from.month)!) / 7)
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const ad = new Date(first.getFullYear(), first.getMonth(), 1)
      ad.setDate(first.getDate() + week * 7 + weekday - before)
      const day = fromAD(ad)
      return day
        ? { bs: day, ad: toADText(ad), inMonth: day.slice(0, 7) === write(from.year, from.month + 1, 1).slice(0, 7) }
        : null
    })
  )
}

export { BS_MIN_YEAR }
