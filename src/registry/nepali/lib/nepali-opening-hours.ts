import { BS_MIN_YEAR, convertADToBS } from "@/registry/nepali/lib/nepali-date"
import { BS_MONTH_DAYS } from "@/registry/nepali/lib/nepali-date-data"
import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  getHolidays,
  type Holiday,
  type HolidayList,
  type HolidayOptions,
} from "@/registry/nepali/lib/nepali-holidays"

/**
 * From "10:00" up to "17:00", on a clock of 24 hours. A `to` that is not after
 * `from` is on the next day: "18:00" to "02:00".
 */
export interface OpeningSpan {
  from: string
  to: string
}

/** Several spans have a break between them. */
export type DayHours = "closed" | "all-day" | OpeningSpan | readonly OpeningSpan[]

export const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const

/** Every day is needed: one that is left out is "not known", and not closed. */
export type WeekHours = Record<(typeof WEEKDAYS)[number], DayHours>

/** One day, or the first and the last of several. */
type Days = string | readonly [from: string, to: string]

/**
 * Days in BS or in AD, such as "2083-07-16", or "07-16" for every year. The key
 * names the calendar, because 2083 is a year in both.
 */
export type OpeningDates = { bs: Days; ad?: undefined } | { ad: Days; bs?: undefined }

/** A part of the year with other hours. */
export type OpeningSeason = OpeningDates & { hours: WeekHours; name?: string }

/** Days that are closed or have other hours, whatever the week or a holiday says. */
export type SpecialDay = OpeningDates & { hours: DayHours; reason?: string }

export interface OpeningOptions {
  hours: WeekHours
  /** Where two of them meet, the later one in the list counts. */
  seasons?: readonly OpeningSeason[]
  specialDays?: readonly SpecialDay[]
  /** Closed on public holidays. Off by default, because many shops stay open. */
  holidays?: boolean | HolidayOptions
}

export interface OpeningDay {
  date: Date
  /** Empty when closed. Null when the hours are missing or can't be read. */
  spans: OpeningSpan[] | null
  isAllDay: boolean
  /** The holidays that close this day. */
  holidays: Holiday[]
  /** False in a year whose holidays are not in the list. It may be closed. */
  isSure: boolean
  season?: OpeningSeason
  special?: SpecialDay
}

export interface OpeningState {
  /** "unknown" is never a guess: it may be open or closed. */
  status: "open" | "closed" | "unknown"
  /** When it closes or opens next. Null when that isn't known, or far away. */
  changesAt: Date | null
  /** The hours that the moment is in. */
  span?: OpeningSpan
  today: OpeningDay
}

/** Nepal has no summer time, so its clock is UTC and 5 hours 45 minutes. */
const NEPAL_OFFSET = 345
const DAY = 24 * 60

const pad = (n: number) => String(n).padStart(2, "0")
const writeTime = (minutes: number) =>
  `${pad(Math.floor((minutes % DAY) / 60))}:${pad(minutes % 60)}`

/** Minutes and days are counted from 1970, by the clock of Nepal. */
const toMinutes = (moment: Date | number) =>
  Math.floor(Number(moment) / 60_000) + NEPAL_OFFSET

/** Local midnight of a day, as the date functions take it. */
function toDate(day: number) {
  const utc = new Date(day * DAY * 60_000)
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate())
}

/** The day and the time in Nepal, such as "17:00", wherever this runs. */
export function toNepalTime(moment: Date | number) {
  const minutes = toMinutes(moment)
  const day = Math.floor(minutes / DAY)
  return { day, date: toDate(day), time: writeTime(minutes - day * DAY) }
}

interface Span {
  start: number
  end: number
}

function readTime(text: string) {
  const match = /^(\d{1,2}):([0-5]\d)(?::[0-5]\d)?$/.exec(text ?? "")
  const minutes = match ? Number(match[1]) * 60 + Number(match[2]) : NaN
  return minutes <= DAY ? minutes : null
}

/** Minutes of the day, in order. Null for hours that can't be read. */
function readHours(hours: DayHours | null | undefined): Span[] | null {
  if (hours === "closed") return []
  if (hours === "all-day") return [{ start: 0, end: DAY }]
  if (!hours || typeof hours !== "object") return null
  const spans: Span[] = []
  for (const { from, to } of [hours].flat() as OpeningSpan[]) {
    const start = readTime(from)
    const end = readTime(to)
    if (start === null || end === null || start === DAY) return null
    spans.push({ start, end: end > start ? end : end + DAY })
  }
  return spans.sort((a, b) => a.start - b.start)
}

/** A date in one number: 20830716, or 716 for every year. */
const toKey = (year: number, month: number, day: number) =>
  year * 10_000 + month * 100 + day

function readKey(text: string, isBS: boolean) {
  const match = /^(?:(\d{4})-)?(\d{1,2})-(\d{1,2})$/.exec(
    fromDevanagariDigits(String(text)).trim()
  )
  if (!match) return null
  const [year, month, day] = match.slice(1).map((part) => Number(part ?? 0))
  const lengths = isBS
    ? year
      ? [BS_MONTH_DAYS[year - BS_MIN_YEAR]?.[month - 1]]
      : BS_MONTH_DAYS.map((months) => months[month - 1])
    : // The year 2000 has a 29th of February.
      [month >= 1 && month <= 12 ? new Date(year || 2000, month, 0).getDate() : 0]
  const isReal = day > 0 && lengths.some((length) => day <= (length ?? 0))
  return isReal ? toKey(year, month, day) : null
}

/** Whether a day is one of those. Null for dates that can't be read. */
function readDates({ bs, ad }: OpeningDates) {
  const days = bs ?? ad
  if (!days) return null
  const [from, to] = (typeof days === "string" ? [days, days] : days).map((day) =>
    readKey(day, bs !== undefined)
  )
  if (!from || !to || from > 10_000 !== to > 10_000) return null
  const isYearly = from < 10_000
  if (!isYearly && to < from) return null
  return (keys: { bs: number; ad: number }) => {
    const key = (bs !== undefined ? keys.bs : keys.ad) % (isYearly ? 10_000 : Infinity)
    // From Poush to Baishakh goes over the new year.
    return from <= to ? key >= from && key <= to : key >= from || key <= to
  }
}

type ReadDay = OpeningDay & { minutes: Span[] | null }

/** Reads the options once, and then any day, counted from 1970. */
function createReader({
  hours,
  seasons = [],
  specialDays = [],
  holidays = false,
}: OpeningOptions) {
  const readSeasons = seasons.map((season) => ({ season, covers: readDates(season) }))
  const readSpecial = specialDays.map((special) => ({ special, covers: readDates(special) }))
  // One of them may be about any day, so no day is known.
  const isBroken = [...readSeasons, ...readSpecial].some(({ covers }) => !covers)
  const lists = new Map<number, HolidayList>()
  const days = new Map<number, ReadDay>()

  const listOf = (year: number) => {
    let list = lists.get(year)
    if (!list) {
      list = getHolidays(year, typeof holidays === "object" ? holidays : {})
      lists.set(year, list)
    }
    return list
  }

  const read = (day: number): ReadDay => {
    const date = toDate(day)
    const bs = convertADToBS(date)
    const keys = {
      bs: bs ? toKey(bs.year, bs.month + 1, bs.day) : NaN,
      ad: toKey(date.getFullYear(), date.getMonth() + 1, date.getDate()),
    }
    const special = readSpecial.filter(({ covers }) => covers?.(keys)).at(-1)?.special
    const season = special
      ? undefined
      : readSeasons.filter(({ covers }) => covers?.(keys)).at(-1)?.season
    const week = season ? season.hours : hours
    let minutes = isBroken
      ? null
      : readHours(special ? special.hours : week?.[WEEKDAYS[date.getDay()]])

    let closedBy: Holiday[] = []
    let isSure = true
    // Whoever gives the hours of a day by hand knows about its holiday.
    if (holidays && !special) {
      const list = bs && listOf(bs.year)
      isSure = !!list?.isPublished
      closedBy = list
        ? list.holidays.filter(({ from, to }) => from <= date && date <= to)
        : []
      if (closedBy.length > 0) {
        minutes = minutes && []
        isSure = true
      }
    }
    return {
      date,
      minutes,
      spans:
        minutes &&
        minutes.map(({ start, end }) => ({ from: writeTime(start), to: writeTime(end) })),
      isAllDay: !!minutes?.some(({ start, end }) => start === 0 && end === DAY),
      holidays: closedBy,
      isSure,
      season,
      special,
    }
  }

  return (day: number) => {
    let found = days.get(day)
    if (!found) days.set(day, (found = read(day)))
    return found
  }
}

/** The hours of a day in Nepal and of those after it: seven, by default. */
export function getOpeningDays(
  options: OpeningOptions,
  moment: Date | number = Date.now(),
  count = 7
): OpeningDay[] {
  const dayAt = createReader(options)
  const { day } = toNepalTime(moment)
  return Array.from({ length: count }, (_, i) => dayAt(day + i))
}

/**
 * Whether it is open at a moment, and when that changes. Never "open" on a day
 * whose hours or holidays are not known.
 */
export function getOpeningState(
  options: OpeningOptions,
  moment: Date | number = Date.now()
): OpeningState {
  const dayAt = createReader(options)
  const now = toMinutes(moment)
  const day = Math.floor(now / DAY)
  const today = dayAt(day)

  /** The spans that a minute is in. One may be left from the day before. */
  const spansAt = (minute: number) => {
    const on = Math.floor(minute / DAY)
    return [on - 1, on].flatMap((n) => {
      const { minutes, spans, isSure } = dayAt(n)
      return (minutes ?? []).flatMap(({ start, end }, i) =>
        n * DAY + start <= minute && minute < n * DAY + end
          ? { end: n * DAY + end, isSure, span: spans![i] }
          : []
      )
    })
  }

  const findClosing = () => {
    let end = now
    // A week later it is as good as always open.
    while (end - now <= 7 * DAY) {
      const running = spansAt(end)
      if (running.length === 0) {
        return dayAt(Math.floor(end / DAY)).minutes ? end : null
      }
      const sure = running.filter(({ isSure }) => isSure)
      if (sure.length === 0) return null
      end = Math.max(...sure.map((span) => span.end))
    }
    return null
  }

  const findOpening = () => {
    // A lodge may be closed for all but a season.
    for (let n = day; n < day + 370; n++) {
      const { minutes, isSure } = dayAt(n)
      if (!minutes) return null
      const next = minutes.find(({ start }) => n * DAY + start > now)
      if (next) return isSure ? n * DAY + next.start : null
    }
    return null
  }

  const running = spansAt(now)
  const status = !today.spans
    ? "unknown"
    : running.length === 0
      ? "closed"
      : today.isSure && running.some(({ isSure }) => isSure)
        ? "open"
        : "unknown"
  const change =
    status === "open" ? findClosing() : status === "closed" ? findOpening() : null
  return {
    status,
    changesAt: change === null ? null : new Date((change - NEPAL_OFFSET) * 60_000),
    span: running[0]?.span,
    today,
  }
}
