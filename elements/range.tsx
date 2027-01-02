import { toRangeText, type DateCalendar } from "@/registry/nepali/lib/nepali-date"

import { dayOf } from "./day"
import { Field } from "./field"
import { bad, readObject, toJSON } from "./json"

/** {"from":"2026-04-14","to":"2026-04-20"} as days, {} for none, null if it is neither. */
export function readRange(text: string, calendar: DateCalendar): { from?: Date; to?: Date } | null {
  const data = readObject(text)
  if (!data) return null
  const range: { from?: Date; to?: Date } = {}
  for (const end of ["from", "to"] as const) {
    if (!data[end]) continue
    const day = typeof data[end] === "string" ? dayOf(data[end], calendar) : undefined
    if (!day) return null
    range[end] = day
  }
  return range
}

export const rangeText = (range: { from?: Date; to?: Date } | undefined, calendar: DateCalendar) =>
  toJSON(toRangeText(range, calendar))

/** A field whose value is a range. */
export abstract class RangeField extends Field {
  protected messages: [string, string] = ["Please pick the dates.", "मिति छान्नुहोस्"]

  protected read(text: string) {
    const range = readRange(text, this.calendar)
    if (!range) bad(this)
    return range ? rangeText(range, this.calendar) : text
  }
  protected complete(value: string) {
    const range = readRange(value, this.calendar)
    return Boolean(range?.from && range.to)
  }
}
