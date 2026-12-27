import {
  convertADToBS,
  formatBSDate,
  parseBSDate,
  toDayNumber,
  toDevanagariDigits,
  type NepaliDayInfoOf,
  type NepaliDayNote,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { toDayInfo } from "@/registry/nepali/lib/nepali-day-info"
import {
  HOLIDAY_YEARS,
  type HolidayAudience,
  type HolidayEntry,
} from "@/registry/nepali/lib/nepali-holidays-data"

export type { HolidayAudience, HolidayEntry }

export interface Holiday {
  id: string
  name: { en: string; ne: string }
  from: Date
  /** The last day. The same as `from` for a single day. */
  to: Date
  /** Who it is for. Empty for everyone. */
  for: readonly HolidayAudience[]
}

/** A change to the published list: a new day, or an entry with the same id. */
export type HolidayChange =
  | HolidayEntry
  | ({ id: string; removed?: boolean } & Partial<HolidayEntry>)

export interface HolidayOptions {
  /**
   * Groups and places to include besides everyone, or "all". A holiday that is
   * only for some people is never shown as one for everyone.
   */
  audience?: readonly HolidayAudience[] | "all"
  /** What was announced after this file was written, and days of your own. */
  changes?: readonly HolidayChange[]
}

export interface HolidayList {
  /** False when the government has not published that year, or we lack it. */
  isPublished: boolean
  /** Day the list was last compared with the notices, as yyyy-MM-dd. */
  checked?: string
  holidays: Holiday[]
  /** Holidays whose day has not been announced. */
  undated: Omit<Holiday, "from" | "to">[]
}

/** The public holidays of a BS year. */
export function getHolidays(
  year: number,
  { audience = [], changes = [] }: HolidayOptions = {}
): HolidayList {
  const published = HOLIDAY_YEARS[year]
  const entries = new Map<string, HolidayEntry>()
  for (const entry of published?.holidays ?? []) entries.set(entry.id, entry)
  for (const change of changes) {
    if ("removed" in change && change.removed) {
      entries.delete(change.id)
      continue
    }
    const { from } = change
    // The same list of changes can serve several years.
    if (from && !from.startsWith(`${year}-`)) continue
    const known = entries.get(change.id)
    if (!known && !(from && change.name)) continue
    // A new day without a `to` is a single day, even in place of several.
    const merged = { ...known, ...change } as HolidayEntry
    if (from) merged.to = change.to
    entries.set(change.id, merged)
  }

  const holidays: Holiday[] = []
  const undated: HolidayList["undated"] = []
  for (const { id, name, from, to, for: only = [] } of entries.values()) {
    const isForThem =
      only.length === 0 ||
      audience === "all" ||
      only.some((group) => audience.includes(group))
    if (!isForThem) continue
    const start = from ? parseBSDate(from) : null
    if (!start) {
      undated.push({ id, name, for: only })
      continue
    }
    const end = to ? parseBSDate(to) : null
    holidays.push({ id, name, from: start, to: end && end > start ? end : start, for: only })
  }
  holidays.sort((a, b) => a.from.getTime() - b.from.getTime())
  return {
    isPublished: published !== undefined,
    checked: published?.checked,
    holidays,
    undated,
  }
}

const AUDIENCES: Record<
  HolidayAudience,
  { en: string; ne: string }
> = {
  "kathmandu-valley": { en: "Kathmandu Valley only", ne: "काठमाडौँ उपत्यका मात्र" },
  hills: { en: "56 hill and mountain districts", ne: "पहाड र हिमालका ५६ जिल्ला" },
  terai: { en: "21 Terai districts", ne: "तराईका २१ जिल्ला" },
  "siruwa-districts": {
    en: "Jhapa, Morang, Sunsari, Siraha and Saptari only",
    ne: "झापा, मोरङ, सुनसरी, सिराहा र सप्तरी मात्र",
  },
  schools: { en: "Schools and colleges only", ne: "शिक्षण संस्था मात्र" },
  women: { en: "Women employees only", ne: "महिला कर्मचारी मात्र" },
  jitiya: {
    en: "Women employees who keep Jitiya",
    ne: "जितिया मनाउने महिला कर्मचारी मात्र",
  },
  disability: {
    en: "Employees with disabilities only",
    ne: "अपाङ्गता भएका कर्मचारी मात्र",
  },
  newar: { en: "Newar community", ne: "नेवार समुदाय" },
  gaura: { en: "Those who keep Gaura", ne: "गौरा पर्व मनाउनेहरू" },
  dura: { en: "Dura community", ne: "दुरा समुदाय" },
  kirat: { en: "Kirat community", ne: "किराँत धर्मावलम्बी" },
  muslim: { en: "Muslims only", ne: "मुस्लिम धर्मावलम्बी मात्र" },
  sikh: { en: "Sikhs only", ne: "सिख धर्मावलम्बी मात्र" },
}

/** "Kathmandu Valley only", or undefined for everyone. */
export function holidayAudience(
  holiday: Pick<Holiday, "for">,
  locale: NepaliLocale = "en"
): string | undefined {
  if (holiday.for.length === 0) return undefined
  return holiday.for.map((group) => AUDIENCES[group][locale]).join(", ")
}

/** The holidays of BS years as events, for the event calendar and lists. */
export function holidayEvents(
  years: number | readonly number[],
  { locale = "en", ...options }: HolidayOptions & { locale?: NepaliLocale } = {}
) {
  return [years].flat().flatMap((year) =>
    getHolidays(year as number, options).holidays.map((holiday) => ({
      id: `holiday-${year}-${holiday.id}`,
      title: holiday.name[locale],
      from: holiday.from,
      to: holiday.to,
      description: holidayAudience(holiday, locale),
      holiday: true,
    }))
  )
}

/**
 * For `dayInfo` of the calendars: writes holidays in red, with their names. Call
 * it once, outside of your component.
 */
export function holidayInfo(options: HolidayOptions = {}): NepaliDayInfoOf {
  const lists = new Map<number, HolidayList>()
  return (date, locale) => {
    const year = convertADToBS(date)?.year
    if (year === undefined) return undefined
    let list = lists.get(year)
    if (!list) lists.set(year, (list = getHolidays(year, options)))

    const day = toDayNumber(date)
    const notes = list.holidays
      .filter(({ from, to }) => toDayNumber(from) <= day && toDayNumber(to) >= day)
      .map<NepaliDayNote>((holiday) => {
        const only = holidayAudience(holiday, locale)
        const ne = locale === "ne"
        return {
          kind: "holiday",
          id: holiday.id,
          text: holiday.name[locale],
          detail: only
            ? `${ne ? "बिदा" : "Holiday"}: ${only}`
            : ne
              ? "सार्वजनिक बिदा"
              : "Public holiday",
        }
      })
    if (notes.length > 0) return { ...toDayInfo(notes), isHoliday: true }
    if (list.isPublished) return undefined
    return toDayInfo([{ kind: "none", text: missingYear(year, locale) }])
  }
}

const LAST_YEAR = Math.max(...Object.keys(HOLIDAY_YEARS).map(Number))

function missingYear(year: number, locale: NepaliLocale) {
  const isAhead = year > LAST_YEAR
  if (locale === "ne") {
    return `${toDevanagariDigits(year)} का सार्वजनिक बिदा ${isAhead ? "प्रकाशित भएका छैनन्" : "यहाँ छैनन्"}।`
  }
  return isAhead
    ? `The holidays of ${year} are not published yet.`
    : `The holidays of ${year} are not in this list.`
}

/**
 * What to say below a list: the day it was checked, and what has no date yet.
 * "Holidays of 2083, checked on Poush 12, 2083. No date yet: Eid al-Fitr."
 */
export function holidayStatus(
  year: number,
  { locale = "en", ...options }: HolidayOptions & { locale?: NepaliLocale } = {}
): string {
  const { isPublished, checked, undated } = getHolidays(year, options)
  if (!isPublished || !checked) return missingYear(year, locale)
  const [y, m, d] = checked.split("-").map(Number)
  const day = new Date(y, m - 1, d)
  const names = undated.map(({ name }) => name[locale]).join(", ")
  if (locale === "ne") {
    return (
      `${toDevanagariDigits(year)} का बिदा, ${formatBSDate(day, "y MMMM d", "ne")} मा जाँचिएको।` +
      (names && ` मिति तोकिन बाँकी: ${names}।`)
    )
  }
  return (
    `Holidays of ${year}, checked on ${formatBSDate(day, "MMMM d, y")}.` +
    (names && ` No date yet: ${names}.`)
  )
}
