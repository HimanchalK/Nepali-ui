"use client"

import * as React from "react"
import { cn } from "cn"

import {
  formatBSDate,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { holidayStatus } from "@/registry/nepali/lib/nepali-holidays"
import {
  WEEKDAYS,
  getOpeningDays,
  getOpeningState,
  toNepalTime,
  type DayHours,
  type OpeningDay,
  type OpeningOptions,
  type OpeningSpan,
  type OpeningState,
} from "@/registry/nepali/lib/nepali-opening-hours"
import { formatNepaliTime } from "@/registry/nepali/lib/nepali-time"
import { useNow } from "@/registry/nepali/lib/use-now"

export interface NepaliOpeningHoursProps
  extends Omit<React.ComponentProps<"section">, "children">,
    OpeningOptions {
  /** Puts days that follow each other and have the same hours in one row. */
  grouped?: boolean
  locale?: NepaliLocale
}

const TEXT = {
  en: {
    label: "Opening hours",
    day: "Day",
    hours: "Hours",
    openNow: "Open now",
    closed: "Closed",
    closedNow: "Closed now",
    allDay: "Open 24 hours",
    notKnown: "Not known",
    todayNotKnown: "The hours of today are not known",
    closes: (when: string) => `closes ${when}`,
    opens: (when: string) => `opens ${when}`,
    midnight: "midnight",
    at: (time: string) => `at ${time}`,
    tomorrow: "tomorrow",
    onDay: (day: string) => `on ${day}`,
    span: (from: string, to: string) => `${from} to ${to}`,
    unlessHoliday: "unless it is a holiday",
    nepal: (time: string) =>
      `These are times in Nepal, where it is ${time} now.`,
  },
  ne: {
    label: "खुल्ने समय",
    day: "बार",
    hours: "समय",
    openNow: "अहिले खुला छ",
    closed: "बन्द",
    closedNow: "अहिले बन्द छ",
    allDay: "चौबीसै घण्टा खुला",
    notKnown: "थाहा छैन",
    todayNotKnown: "आजको समय थाहा छैन",
    closes: (when: string) => `${when} बन्द हुन्छ`,
    opens: (when: string) => `${when} खुल्छ`,
    midnight: "मध्यरात",
    at: (time: string) => (time === "मध्यरात" ? "मध्यरातमा" : `${time} बजे`),
    tomorrow: "भोलि",
    onDay: (day: string) => day,
    span: (from: string, to: string) => `${from} देखि ${to} सम्म`,
    unlessHoliday: "बिदा नपरेमा",
    nepal: (time: string) => `यो नेपालको समय हो। त्यहाँ अहिले ${time} बजेको छ।`,
  },
}

/** The hours of a week, and a line that says whether it is open now in Nepal. */
export function NepaliOpeningHours({
  hours,
  seasons,
  specialDays,
  holidays,
  grouped = false,
  locale = "en",
  className,
  ...props
}: NepaliOpeningHoursProps) {
  const text = TEXT[locale]
  const options = { hours, seasons, specialDays, holidays }

  // Every 30 seconds, and every second in the last minute before a change.
  const slow = useNow()
  const soon = slow === null ? null : getOpeningState(options, slow).changesAt
  const isNear = soon !== null && soon.getTime() - slow! < 60_000
  const fast = useNow(isNear)
  const now = slow === null ? null : Math.max(slow, fast ?? 0)
  const state = now === null ? null : getOpeningState(options, now)

  // The same week comes back all year, unless some of its days have a date. Then
  // only a browser knows the hours of this one, and a server leaves them out.
  const hasDates = !!(seasons?.length || specialDays?.length || holidays)
  const days =
    now !== null
      ? getOpeningDays(options, now)
      : getOpeningDays({ hours }, 0)
  const rows: Row[] = [...days]
    .sort((a, b) => a.date.getDay() - b.date.getDay())
    .map((day) => ({
      days: [day],
      lines: hoursOf(day, locale),
      note: state ? noteOf(day, state.today, locale) : undefined,
      isToday: day.date.getTime() === state?.today.date.getTime(),
      height: heightOf(day.date.getDay(), options),
    }))
  const shown = grouped ? group(rows) : rows

  const isElsewhere =
    now !== null && new Date(now).getTimezoneOffset() !== -345
  const season = state?.today.season?.name
  const notes = [
    season && `${season}${locale === "ne" ? "।" : "."}`,
    isElsewhere &&
      text.nepal(formatNepaliTime(toNepalTime(now).time, locale)),
    ...(state && holidays
      ? [...new Set(days.map(({ date }) => formatBSDate(date, "y")))]
          .sort()
          .map((year) =>
            holidayStatus(Number(year), {
              ...(typeof holidays === "object" && holidays),
              locale,
            })
          )
      : []),
  ].filter(Boolean)

  return (
    <section
      data-slot="nepali-opening-hours"
      lang={locale}
      data-status={state?.status}
      aria-label={text.label}
      aria-busy={state === null || undefined}
      className={cn("@container w-full max-w-md", className)}
      {...props}
    >
      <p
        data-slot="nepali-opening-hours-status"
        // Two lines where it is narrow, so that a long day never adds one.
        className="flex min-h-[1lh] items-baseline @max-sm:min-h-[2lh] gap-2 px-2 text-lg leading-snug"
      >
        {state && (
          <>
            <span
              aria-hidden
              className={cn(
                "size-2.5 shrink-0 -translate-y-px rounded-full border-2 transition-colors duration-200 motion-reduce:transition-none",
                state.status === "open"
                  ? "border-primary bg-primary"
                  : "border-muted-foreground"
              )}
            />
            {/* A new element for each state, so that it fades in. */}
            <span
              key={`${state.status}-${state.changesAt?.getTime()}`}
              className="min-w-0 transition-opacity duration-200 ease-out motion-reduce:transition-none starting:opacity-0"
            >
              <StatusLine state={state} now={now!} locale={locale} />
            </span>
          </>
        )}
      </p>
      <table className="mt-2 w-full border-separate border-spacing-0 text-sm leading-5">
        <thead className="sr-only">
          <tr>
            <th scope="col">{text.day}</th>
            <th scope="col">{text.hours}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map(({ days, lines, note, isToday, height }) => {
            const [first, last] = [days[0], days.at(-1)!].map(({ date }) =>
              formatBSDate(date, "EEEE", locale)
            )
            return (
              <tr
                key={first}
                aria-current={isToday ? "date" : undefined}
                className={cn(
                  "[&>*]:px-2 [&>*]:py-1.5 [&>:first-child]:rounded-l-md [&>:last-child]:rounded-r-md",
                  isToday && "font-semibold [&>*]:bg-muted"
                )}
                // Room for a break and a note, before they are known.
                style={{ height: `${height}rem` }}
              >
                <th scope="row" className={cn(
                    "text-left align-middle",
                    isToday ? "font-semibold" : "font-normal"
                  )}>
                  {first === last ? first : `${first} – ${last}`}
                </th>
                <td className="text-right align-middle tabular-nums">
                  {(state || !hasDates) && (
                    <>
                      {lines.map((line) => (
                        <span
                          key={line}
                          className={cn(
                            "block",
                            days[0].spans?.length
                              ? "whitespace-nowrap"
                              : "text-muted-foreground"
                          )}
                        >
                          {line}
                        </span>
                      ))}
                      {note && (
                        <span className="block text-xs font-normal text-muted-foreground">
                          {note}
                        </span>
                      )}
                    </>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p
        className={cn(
          "mt-2 px-2 text-xs leading-4 text-muted-foreground",
          holidays
            ? "min-h-12 @md:min-h-8"
            : seasons?.length
              ? "min-h-8 @md:min-h-4"
              : "min-h-4"
        )}
      >
        {notes.join(" ")}
      </p>
    </section>
  )
}

interface Row {
  days: OpeningDay[]
  lines: string[]
  note?: string
  isToday: boolean
  /** In rem. */
  height: number
}

/** "Open now, closes at 5:00 PM" */
function StatusLine({
  state: { status, changesAt, span },
  now,
  locale,
}: {
  state: OpeningState
  now: number
  locale: NepaliLocale
}) {
  const text = TEXT[locale]
  if (status === "unknown") {
    if (!span) return text.todayNotKnown
    return `${text.span(...timesOf(span, locale))}, ${text.unlessHoliday}`
  }
  const isOpen = status === "open"
  if (!changesAt) {
    return <b className="font-semibold">{isOpen ? text.openNow : text.closedNow}</b>
  }

  const { time } = toNepalTime(changesAt)
  const isMidnight = isOpen && time === "00:00"
  // Midnight ends the day before it.
  const { day, date } = toNepalTime(changesAt.getTime() - (isMidnight ? 1 : 0))
  const away = day - toNepalTime(now).day
  // At 11 PM, "closes at 2:00 AM" needs no "tomorrow".
  const isTonight = isOpen && changesAt.getTime() - now < 12 * 3_600_000
  const when =
    away === 0 || isTonight
      ? ""
      : away === 1
        ? text.tomorrow
        : text.onDay(
            away < 7
              ? formatBSDate(date, "EEEE", locale)
              : locale === "ne"
                ? `${formatBSDate(date, "LLLL d", "ne")} गते`
                : formatBSDate(date, "d LLLL")
          )
  const at = text.at(isMidnight ? text.midnight : formatNepaliTime(time, locale))
  return (
    <>
      <b className="font-semibold">
        {isOpen ? text.openNow : locale === "ne" ? text.closedNow : text.closed}
      </b>
      <span className="@max-sm:hidden">, </span>
      <span className="@max-sm:block @max-sm:text-base">
        {(isOpen ? text.closes : text.opens)(when ? `${when} ${at}` : at)}
      </span>
    </>
  )
}

function timesOf({ from, to }: OpeningSpan, locale: NepaliLocale): [string, string] {
  return [
    formatNepaliTime(from, locale),
    to === "00:00" ? TEXT[locale].midnight : formatNepaliTime(to, locale),
  ]
}

function hoursOf({ spans, isAllDay }: OpeningDay, locale: NepaliLocale) {
  const text = TEXT[locale]
  if (!spans) return [text.notKnown]
  if (isAllDay) return [text.allDay]
  if (spans.length === 0) return [text.closed]
  return spans.map((span) => timesOf(span, locale).join(" – "))
}

/** Why a day differs from the week: "Maghe Sankranti, 1 Magh". */
function noteOf(day: OpeningDay, today: OpeningDay, locale: NepaliLocale) {
  const { special, holidays, isSure, spans, season, date } = day
  if (special || holidays.length > 0) {
    const reasons = special
      ? [special.reason]
      : holidays.map(({ name }) => name[locale])
    const on = formatBSDate(date, locale === "ne" ? "LLLL d" : "d LLLL", locale)
    return [...reasons, on].filter(Boolean).join(", ")
  }
  if (!isSure && spans?.length) return TEXT[locale].unlessHoliday
  return season === today.season ? undefined : season?.name
}

/** Days that follow each other in one row, if everything in it is the same. */
function group(rows: Row[]) {
  const groups: Row[] = []
  for (const row of rows) {
    const last = groups.at(-1)
    if (last && last.note === row.note && last.lines.join() === row.lines.join()) {
      last.days.push(...row.days)
      last.isToday ||= row.isToday
      last.height = Math.max(last.height, row.height)
    } else groups.push({ ...row, days: [...row.days] })
  }
  return groups
}

/** As high as the day can get, so that nothing moves once its hours are known. */
function heightOf(
  weekday: number,
  { hours, seasons = [], specialDays = [], holidays }: OpeningOptions
) {
  const count = (hours: DayHours | undefined) =>
    Array.isArray(hours) ? hours.length : 1
  const name = WEEKDAYS[weekday]
  const lines = Math.max(
    1,
    ...[hours, ...seasons.map(({ hours }) => hours)].map((week) => count(week[name])),
    ...specialDays.map(({ hours }) => count(hours))
  )
  const hasNote =
    holidays || specialDays.length > 0 || seasons.some(({ name }) => name)
  return Math.max(2.5, lines * 1.25 + (hasNote ? 1 : 0) + 0.75)
}
