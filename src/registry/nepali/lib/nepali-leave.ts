import { parseISO } from "date-fns"

import { convertADToBS, toDayNumber } from "@/registry/nepali/lib/nepali-date"
import {
  getHolidays,
  type Holiday,
  type HolidayEntry,
  type HolidayList,
  type HolidayOptions,
} from "@/registry/nepali/lib/nepali-holidays"
import { HOLIDAY_YEARS } from "@/registry/nepali/lib/nepali-holidays-data"

export interface LeaveHolidays extends HolidayOptions {
  /**
   * The employer's own list for a whole BS year, in place of the government's.
   * The holidays of that year are then known, even if none were published.
   */
  years?: Readonly<Record<number, readonly HolidayEntry[]>>
}

/** What the employer decided. The library has no default, and neither has the law. */
export interface LeavePolicy {
  /** Days of the week that leave doesn't use up, 0 for Sunday. `[]` for none. */
  weeklyOff: readonly number[]
  /**
   * Whether leave doesn't use up public holidays either. `true` takes the
   * government's list, of the holidays that are for everyone.
   */
  holidays: boolean | LeaveHolidays
}

/** A Date is read by the local clock. Text has to be an AD day: "2026-12-28". */
export type LeaveDate = Date | FormDataEntryValue | null | undefined

export interface LeaveDayOff {
  date: Date
  /** It is one of the weekly days off. */
  isWeeklyOff: boolean
  /** The holidays on it. Empty if it is only a weekly day off. */
  holidays: Holiday[]
}

interface LeaveDays {
  /** All days from the first to the last. */
  total: number
  /** The days that leave doesn't use up, once each. */
  leftOut: LeaveDayOff[]
  /** Holidays of these years without a date yet. One may fall in the leave. */
  undated: HolidayList["undated"]
}

export type LeaveCount =
  | ({ status: "counted"; days: number } & LeaveDays)
  /** It touches BS years whose holidays aren't known, so it may be fewer days. */
  | ({ status: "unknown"; atMost: number; years: number[] } & LeaveDays)
  /** Not two days, in the wrong order, or outside of the BS calendar. */
  | { status: "invalid" }

/** The options of `getHolidays` for one year. */
export function leaveHolidayOptions(
  year: number,
  holidays: LeavePolicy["holidays"]
): HolidayOptions {
  if (typeof holidays !== "object") return {}
  const { years, ...options } = holidays
  const own = years?.[year]
  if (!own) return options
  return {
    ...options,
    changes: [
      ...(HOLIDAY_YEARS[year]?.holidays ?? []).map(({ id }) => ({ id, removed: true })),
      // Without a date in this year it would be dropped. This way it is undated.
      ...own.map((day) => ({
        ...day,
        from: day.from?.startsWith(`${year}-`) ? day.from : `${year}-`,
      })),
    ],
  }
}

function readDay(value: LeaveDate) {
  const date =
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? parseISO(value)
      : value
  return date instanceof Date && convertADToBS(date) ? date : null
}

/**
 * How many days of leave it takes from one day to another, both included. For
 * the browser and the server alike: give both the same policy.
 */
export function countLeaveDays(
  { from, to }: { from?: LeaveDate; to?: LeaveDate },
  { weeklyOff, holidays }: LeavePolicy
): LeaveCount {
  const first = readDay(from)
  const last = readDay(to)
  if (!first || !last) return { status: "invalid" }
  const start = toDayNumber(first)
  const total = toDayNumber(last) - start + 1
  if (total < 1) return { status: "invalid" }

  const years: number[] = []
  const undated: HolidayList["undated"] = []
  const holidaysOn = new Map<number, Holiday[]>()
  const lastYear = convertADToBS(last)!.year
  for (let year = convertADToBS(first)!.year; holidays && year <= lastYear; year++) {
    const list = getHolidays(year, leaveHolidayOptions(year, holidays))
    const isOwn = typeof holidays === "object" && holidays.years?.[year]
    if (!list.isPublished && !isOwn) years.push(year)
    undated.push(...list.undated)
    for (const holiday of list.holidays) {
      const end = toDayNumber(holiday.to)
      for (let day = toDayNumber(holiday.from); day <= end; day++) {
        holidaysOn.set(day, [...(holidaysOn.get(day) ?? []), holiday])
      }
    }
  }

  const leftOut: LeaveDayOff[] = []
  for (let i = 0; i < total; i++) {
    const date = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i)
    const isWeeklyOff = weeklyOff.includes(date.getDay())
    const found = holidaysOn.get(start + i) ?? []
    if (isWeeklyOff || found.length > 0) leftOut.push({ date, isWeeklyOff, holidays: found })
  }

  const days = total - leftOut.length
  // Without a day to take away, no holiday can change it.
  return years.length > 0 && days > 0
    ? { status: "unknown", atMost: days, years, total, leftOut, undated }
    : { status: "counted", days, total, leftOut, undated: days > 0 ? undated : [] }
}
