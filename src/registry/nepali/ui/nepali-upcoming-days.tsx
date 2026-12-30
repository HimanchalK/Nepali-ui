"use client"

import * as React from "react"
import { cn } from "cn"

import {
  formatBSDate,
  toDayNumber,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  placeEvents,
  type NepaliEvent,
} from "@/registry/nepali/lib/nepali-events"
import {
  findLongWeekends,
  GOVERNMENT_WEEKEND,
} from "@/registry/nepali/lib/nepali-long-weekends"
import { formatRelativeTime } from "@/registry/nepali/lib/nepali-relative-time"
import { useToday } from "@/registry/nepali/lib/use-now"

export interface NepaliUpcomingDaysProps
  extends Omit<React.ComponentProps<"section">, "children" | "title"> {
  /** Holidays, festivals and events of your own. The list brings none. */
  events: readonly NepaliEvent[]
  /** How many rows there are at most. */
  limit?: number
  /**
   * Days of the week that are off, 0 for Sunday. Saturday and Sunday, as in
   * government offices; `[6]` where only Saturday is.
   */
  weekend?: readonly number[]
  /** Null for none, if the page has a heading of its own. */
  title?: React.ReactNode
  /** Small print below, such as the day the holidays were checked. */
  note?: React.ReactNode
  /** The clock that says which day is today, such as "Asia/Kathmandu". */
  timeZone?: string
  locale?: NepaliLocale
}

const TEXT = {
  en: {
    title: "Upcoming days",
    none: "Nothing is coming up.",
    now: "now",
    in: (n: number) => `in ${n} days`,
    off: (n: number) => `${n} days off`,
    to: (from: string, to: string) => `${from} to ${to}`,
  },
  ne: {
    title: "आउँदा दिनहरू",
    none: "अहिले केही छैन।",
    now: "अहिले चलिरहेको",
    in: (n: number) => `${toDevanagariDigits(n)} दिन पछि`,
    off: (n: number) => `${toDevanagariDigits(n)} दिन बिदा`,
    to: (from: string, to: string) => `${from}देखि ${to}सम्म`,
  },
}

interface Row {
  key: string
  from: Date
  to: Date
  events: NepaliEvent[]
  /** Days off in a row, for a long weekend. */
  days?: number
}

/** The next holidays, festivals and events, with long weekends in one piece. */
export function NepaliUpcomingDays({
  events,
  limit = 6,
  weekend = GOVERNMENT_WEEKEND,
  title,
  note,
  timeZone,
  locale = "en",
  className,
  ...props
}: NepaliUpcomingDaysProps) {
  const text = TEXT[locale]
  const today = useToday(timeZone)
  const id = React.useId()
  const heading = title === undefined ? text.title : title

  const breaks = findLongWeekends(events, { weekend, timeZone })
  const inBreaks = new Set(breaks.flatMap(({ holidays }) => holidays))
  const rows: Row[] = [
    ...breaks.map(({ from, to, days, holidays }) => ({
      key: `break-${toDayNumber(from)}`,
      from,
      to,
      days,
      events: holidays,
    })),
    ...placeEvents(events, timeZone)
      .filter(({ event }) => !inBreaks.has(event))
      .map(({ event, from, to, start, end }) => ({
        key: String(event.id),
        from,
        to: end > start ? to : from,
        events: [event],
      })),
  ].sort((a, b) => toDayNumber(a.from) - toDayNumber(b.from))
  // Only a browser knows which day it is.
  const now = today && toDayNumber(today)
  const shown =
    now === null
      ? []
      : rows.filter(({ to }) => toDayNumber(to) >= now).slice(0, limit)

  return (
    <section
      data-slot="nepali-upcoming-days"
      // Your own words may be in Nepali with English around them.
      lang={locale === "ne" ? "ne" : undefined}
      aria-labelledby={heading ? id : undefined}
      aria-busy={now === null || undefined}
      className={cn("w-full", now === null && "min-h-72", className)}
      {...props}
    >
      {heading && (
        <h3 id={id} className="pb-1 text-lg leading-tight font-semibold">
          {heading}
        </h3>
      )}
      {now !== null && shown.length === 0 && (
        <p className="py-2 text-sm text-muted-foreground">{text.none}</p>
      )}
      <ul className="divide-y">
        {shown.map((row) => (
          <li key={row.key} className="flex items-center gap-3 py-2.5">
            <DateBlock row={row} locale={locale} />
            <div className="min-w-0 flex-1 leading-snug">
              <p className="font-medium">
                {row.events.map((event, i) => (
                  <React.Fragment key={event.id}>
                    {i > 0 && ", "}
                    {event.href ? (
                      <a
                        href={event.href}
                        className="rounded-sm underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {event.title}
                      </a>
                    ) : (
                      event.title
                    )}
                  </React.Fragment>
                ))}
              </p>
              {row.events.map(
                ({ id, title, description }) =>
                  description && (
                    <p key={id} className="text-sm">
                      {row.events.length > 1 && `${title}: `}
                      {description}
                    </p>
                  )
              )}
              <p className="text-sm text-muted-foreground">
                {toDayNumber(row.to) > toDayNumber(row.from)
                  ? text.to(
                      formatBSDate(row.from, "EEEE", locale),
                      formatBSDate(row.to, "EEEE", locale)
                    )
                  : formatBSDate(row.from, "EEEE", locale)}
                ,{" "}
                {howFar(row.from, today!, locale)}
              </p>
            </div>
            {row.days && (
              <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium">
                {text.off(row.days)}
              </span>
            )}
          </li>
        ))}
      </ul>
      {note && <p className="pt-1 text-xs text-muted-foreground">{note}</p>}
    </section>
  )
}

/** "in 13 days": to the day for a month, as people plan around them. */
function howFar(date: Date, today: Date, locale: NepaliLocale) {
  const days = toDayNumber(date) - toDayNumber(today)
  if (days < 0) return TEXT[locale].now
  if (days < 7 || days > 30) {
    return formatRelativeTime(date, { now: today, locale, smallest: "day" })
  }
  return TEXT[locale].in(days)
}

/** "25–27" over "Poush", or "29–2" over "Poush–Magh". */
function DateBlock({ row, locale }: { row: Row; locale: NepaliLocale }) {
  const both = (pattern: string) => {
    const from = formatBSDate(row.from, pattern, locale)
    const to = formatBSDate(row.to, pattern, locale)
    return { from, to }
  }
  const day = both("d")
  const name = both("MMMM")
  const month = name.from === name.to ? name : both("MMM")
  const isOneDay = toDayNumber(row.from) === toDayNumber(row.to)
  const isOff = row.events.some(({ holiday }) => holiday)
  return (
    <p className="w-15 shrink-0 text-center leading-tight">
      <span
        className={cn(
          "block font-semibold whitespace-nowrap tabular-nums",
          isOff && "text-saturday"
        )}
      >
        {isOneDay ? day.from : `${day.from}–${day.to}`}
      </span>
      <span className="block text-xs whitespace-nowrap text-muted-foreground">
        {month.from === month.to ? month.from : `${month.from}–${month.to}`}
      </span>
    </p>
  )
}
