import {
  convertADToBS,
  formatBSDate,
  parseBSDate,
  toDateText,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { readDate } from "@/registry/nepali/lib/nepali-relative-time"

/**
 * An AD day in BS: "2026-04-14" gives "2083-01-01". Takes what databases and
 * APIs give, also with a time; a moment with a zone is read on Nepal's clock.
 * `format` takes date-fns tokens. Null for what is no date, or outside 1975 to
 * 2100 BS.
 */
export function toBS(
  ad: string | Date,
  format = "yyyy-MM-dd",
  locale: NepaliLocale = "en"
): string | null {
  // `new Date` finds a date in almost any text.
  if (typeof ad === "string" && !/^\s*\d{4}-\d{2}-\d{2}(?!\d)/.test(ad)) return null
  const day = readDate(ad)?.local
  return day && convertADToBS(day) ? formatBSDate(day, format, locale) : null
}

/** A BS day in AD: "2083-01-01" gives "2026-04-14". Null if there is no such day. */
export function toAD(bs: string): string | null {
  // An empty column of a database arrives as null, whatever the type says.
  const day = typeof bs === "string" && parseBSDate(bs)
  return (day && toDateText(day)) || null
}
