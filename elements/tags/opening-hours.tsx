import {
  WEEKDAYS,
  type DayHours,
  type OpeningDates,
  type WeekHours,
} from "@/registry/nepali/lib/nepali-opening-hours"
import { NepaliOpeningHours } from "@/registry/nepali/ui/nepali-opening-hours"

import { isObject, list, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

const span = (value: Record<string, unknown>) => ({ from: text(value.from) ?? "", to: text(value.to) ?? "" })

/** What can't be read becomes "Not known", and never "Closed". */
function dayHours(value: unknown): DayHours {
  if (typeof value === "string") return value as DayHours
  if (!isObject(value)) return undefined as unknown as DayHours
  return "from" in value ? span(value) : Object.values(value).filter(isObject).map(span)
}

function weekHours(value: unknown) {
  if (!isObject(value)) throw new Error("`hours` is not an object with the days of the week")
  return Object.fromEntries(WEEKDAYS.map((day) => [day, dayHours(value[day])])) as WeekHours
}

/** `bs` or `ad`: a day, or the first and the last. */
function dates({ bs, ad }: Record<string, unknown>) {
  const days = (value: unknown) =>
    Array.isArray(value) ? [text(value[0]) ?? "", text(value[1]) ?? ""] : text(value)
  return { bs: days(bs), ad: days(ad) } as OpeningDates
}

define(
  "nui-opening-hours",
  shown({
    data: ["hours", "seasons", "special-days"],
    view: ({ data, locale }) =>
      data.hours == null ? null : (
        <NepaliOpeningHours
          hours={weekHours(data.hours)}
          seasons={list(data.seasons, "seasons").map((season) => ({
            ...dates(season),
            hours: weekHours(season.hours),
            name: text(season.name),
          }))}
          specialDays={list(data.specialDays, "special-days").map((day) => ({
            ...dates(day),
            hours: dayHours(day.hours),
            reason: text(day.reason),
          }))}
          locale={locale}
        />
      ),
  })
)
