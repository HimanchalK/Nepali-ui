import { convertADToBS, parseBSDate, type DateCalendar } from "@/registry/nepali/lib/nepali-date"
import { readDate } from "@/registry/nepali/lib/nepali-relative-time"

/** "2026-12-29" for a date or a moment in text, or undefined. "2083-09-14" with "bs". */
export function dayOf(text: string, calendar?: DateCalendar) {
  if (calendar === "bs") return parseBSDate(text) ?? undefined
  const date = readDate(text)?.local
  // A year the calendar doesn't have counts as unreadable.
  return date && convertADToBS(date) ? date : undefined
}
