import * as React from "react"
import { cn } from "cn"
import { format } from "date-fns"

import {
  formatBSDate,
  toDevanagariDigits,
  type NepaliDayInfoOf,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"

export interface NepaliDayNotesProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /** The chosen day. Nothing is drawn without one. */
  date: Date | null | undefined
  /** The same function as `dayInfo` of the calendar. */
  dayInfo: NepaliDayInfoOf
  locale?: NepaliLocale
}

/** Not every browser knows them. */
const GREGORIAN_NE = [
  "जनवरी",
  "फेब्रुअरी",
  "मार्च",
  "अप्रिल",
  "मे",
  "जुन",
  "जुलाई",
  "अगस्ट",
  "सेप्टेम्बर",
  "अक्टोबर",
  "नोभेम्बर",
  "डिसेम्बर",
]

const MARKS = {
  holiday: "bg-saturday",
  festival: "bg-[var(--festival,oklch(0.62_0.12_75))]",
  tithi: "border border-muted-foreground",
  none: "",
}

/**
 * The names of a day's holidays, festivals and tithi, which have no room in the
 * grid. Made for the `footer` of `NepaliCalendar`.
 */
export function NepaliDayNotes({
  date,
  dayInfo,
  locale = "en",
  className,
  ...props
}: NepaliDayNotesProps) {
  const day = formatBSDate(date, "MMMM d", locale)
  if (!date || !day) return null
  const notes = dayInfo(date, locale)?.notes ?? []
  const gregorian =
    locale === "ne"
      ? `${GREGORIAN_NE[date.getMonth()]} ${toDevanagariDigits(date.getDate())}`
      : format(date, "MMMM d")
  return (
    <div
      data-slot="nepali-day-notes"
      // As wide as the calendar above it, and no wider.
      className={cn("w-0 min-w-full pt-3 text-sm leading-normal", className)}
      {...props}
    >
      <p className="font-semibold">
        {day}{" "}
        <span className="font-normal text-muted-foreground">
          {formatBSDate(date, "EEEE", locale)}, {gregorian}
        </span>
      </p>
      <ul className="mt-1 space-y-0.5">
        {notes.map(({ kind, text, detail }) => (
          <li
            key={kind + text}
            className={cn(
              "flex gap-2",
              kind === "none" && "text-muted-foreground"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "mt-[0.47em] size-1.5 shrink-0 rounded-full",
                MARKS[kind]
              )}
            />
            <span className="min-w-0">
              {text}
              {detail && (
                <span className="block text-[0.8125rem] leading-snug text-muted-foreground">
                  {detail}
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
