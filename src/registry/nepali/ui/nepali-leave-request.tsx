"use client"

import * as React from "react"
import { cn } from "cn"
import type { DateRange } from "react-day-picker"

import { Textarea } from "@/components/ui/textarea"
import {
  convertADToBS,
  formatBSDate,
  toDayNumber,
  toDevanagariDigits,
  type DateCalendar,
  type DateRangeText,
  type NepaliDayInfoOf,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  holidayAudience,
  holidayInfo,
  holidayStatus,
} from "@/registry/nepali/lib/nepali-holidays"
import {
  countLeaveDays,
  leaveHolidayOptions,
  type LeaveCount,
  type LeaveDayOff,
  type LeavePolicy,
} from "@/registry/nepali/lib/nepali-leave"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { known } from "@/registry/nepali/ui/nepali-picker-parts"

export interface NepaliLeaveRequestProps
  extends Omit<React.ComponentProps<"fieldset">, "children" | "defaultValue" | "ref"> {
  /** What the employer decided. Give the same to `countLeaveDays` on the server. */
  policy: LeavePolicy
  value?: DateRange | null
  defaultValue?: DateRange
  /**
   * Called with the days, how many of them are leave, and the dates as text, to
   * send to a server.
   */
  onValueChange?: (
    range: DateRange | undefined,
    count: LeaveCount,
    text?: DateRangeText
  ) => void
  /**
   * Name in a form, which receives the dates `name-from` and `name-to`, as
   * "2024-04-27", and `name-reason`.
   */
  name?: string
  /**
   * The calendar of the text that a form and `onValueChange` get: "ad", as
   * "2024-04-27", or "bs", as "2081-01-15". The `Date`s are the same for both.
   */
  valueCalendar?: DateCalendar
  required?: boolean
  /** Adds an optional field for the reason, or gives it props of its own. */
  reason?: boolean | React.ComponentProps<"textarea">
  locale?: NepaliLocale
}

const TEXT = {
  en: {
    group: "Leave request",
    dates: "First and last day",
    empty: "Choose the first and the last day of your leave.",
    invalid: "These days can’t be counted.",
    days: (n: number) =>
      n === 0 ? "No working days" : `${n} working ${n === 1 ? "day" : "days"}`,
    atMost: (days: string) => `At most ${days}`,
    total: (n: number) => (n === 1 ? "1 day in all" : `${n} days in all`),
    fewer: "It may be fewer.",
    undated: (names: string) =>
      `No date yet: ${names}. If it falls on one of these days, it may be fewer.`,
    leftOut: "Not counted",
    reason: "Reason (optional)",
  },
  ne: {
    group: "बिदाको निवेदन",
    dates: "सुरु र अन्तिम दिन",
    empty: "बिदाको सुरु र अन्तिम दिन छान्नुहोस्।",
    invalid: "यी दिन गन्न मिलेन।",
    days: (n: number) =>
      n === 0 ? "कार्यदिन पर्दैन" : `${toDevanagariDigits(n)} कार्यदिन`,
    atMost: (days: string) => `बढीमा ${days}`,
    total: (n: number) => `जम्मा ${toDevanagariDigits(n)} दिन`,
    fewer: "योभन्दा कम हुन सक्छ।",
    undated: (names: string) =>
      `मिति तोकिन बाँकी: ${names}। यी दिनमा परे कार्यदिन कम हुन सक्छ।`,
    leftOut: "नगनिएका दिन",
    reason: "कारण (ऐच्छिक)",
  },
}

/** Marks the holidays that are left out in the calendar. */
function holidaysOfPolicy(holidays: LeavePolicy["holidays"]): NepaliDayInfoOf {
  const years = new Map<number, NepaliDayInfoOf>()
  return (date, locale) => {
    const year = convertADToBS(date)?.year
    if (year === undefined) return undefined
    let info = years.get(year)
    if (!info) years.set(year, (info = holidayInfo(leaveHolidayOptions(year, holidays))))
    return info(date, locale)
  }
}

/** Days in a row that are off for the same holiday share a row. */
function toRows(leftOut: readonly LeaveDayOff[], locale: NepaliLocale) {
  const rows: { from: Date; to: Date; reason: string; only: string }[] = []
  for (const { date, holidays } of leftOut) {
    const reason =
      holidays.map(({ name }) => name[locale]).join(", ") ||
      formatBSDate(date, "EEEE", locale)
    const only = holidays.flatMap((day) => holidayAudience(day, locale) ?? []).join(", ")
    const last = rows.at(-1)
    if (last?.reason === reason && toDayNumber(date) - toDayNumber(last.to) === 1) {
      last.to = date
    } else rows.push({ from: date, to: date, reason, only })
  }
  return rows
}

/** The days of a leave, how many working days it takes, and which it doesn't. */
export function NepaliLeaveRequest(props: NepaliLeaveRequestProps) {
  const {
    policy,
    value,
    defaultValue,
    onValueChange,
    name,
    valueCalendar,
    required,
    reason = false,
    locale = "en",
    className,
    ...fieldsetProps
  } = props
  const text = TEXT[locale]
  const id = React.useId()
  const ref = React.useRef<HTMLFieldSetElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  useFormReset(ref, () => setInternal(defaultValue))
  const range = known("value" in props ? value : internal)

  const count = countLeaveDays(range ?? {}, policy)
  const rows = count.status === "invalid" ? [] : toRows(count.leftOut, locale)
  const dates = ({ from, to }: (typeof rows)[number]) =>
    [from, to]
      .map((date) => formatBSDate(date, locale === "ne" ? "LLLL d" : "d LLLL", locale))
      .filter((day, i, all) => day !== all[i - 1])
      .join(" – ")

  return (
    <fieldset
      aria-label={text.group}
      {...fieldsetProps}
      ref={ref}
      lang={locale}
      data-slot="nepali-leave-request"
      data-status={count.status}
      className={cn("w-full max-w-md min-w-0 space-y-4", className)}
    >
      <div className="space-y-2">
        <label htmlFor={`${id}-dates`} className="block text-sm leading-none font-medium">
          {text.dates}
        </label>
        <NepaliDateRangePicker
          id={`${id}-dates`}
          aria-describedby={`${id}-count`}
          name={name}
          valueCalendar={valueCalendar}
          required={required}
          value={range}
          onValueChange={(next, text) => {
            setInternal(next)
            onValueChange?.(next, countLeaveDays(next ?? {}, policy), text)
          }}
          dayInfo={policy.holidays ? holidaysOfPolicy(policy.holidays) : undefined}
          locale={locale}
          className="w-full pointer-coarse:h-11"
        />
      </div>

      <div className="rounded-md bg-muted px-4 py-3">
        <div
          id={`${id}-count`}
          role="status"
          className="flex min-h-7 flex-col justify-center text-sm text-muted-foreground"
        >
          {count.status === "invalid" ? (
            <p>{range?.from && range.to ? text.invalid : text.empty}</p>
          ) : (
            <>
              <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-lg leading-snug font-semibold text-foreground">
                  {count.status === "counted"
                    ? text.days(count.days)
                    : text.atMost(text.days(count.atMost))}
                </span>{" "}
                <span>{text.total(count.total)}</span>
              </p>
              {count.status === "unknown" && (
                <p className="mt-1 text-foreground">
                  {count.years.map((year) => holidayStatus(year, { locale })).join(" ")}{" "}
                  {text.fewer}
                </p>
              )}
              {count.undated.length > 0 && (
                <p className="mt-1">
                  {text.undated(count.undated.map(({ name }) => name[locale]).join(", "))}
                </p>
              )}
            </>
          )}
        </div>
        {rows.length > 0 && (
          <div className="mt-3 border-t border-foreground/15 pt-3 text-sm">
            <p id={`${id}-left-out`} className="font-medium">
              {text.leftOut}
            </p>
            <ul aria-labelledby={`${id}-left-out`} className="mt-1">
              {rows.map((row) => (
                <li
                  key={row.from.getTime()}
                  className="flex items-baseline justify-between gap-4 py-1"
                >
                  <span className="min-w-0 break-words">
                    {row.reason}
                    {row.only && (
                      <span className="block text-muted-foreground">{row.only}</span>
                    )}
                  </span>{" "}
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    {dates(row)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {reason && (
        <div className="space-y-2">
          <label htmlFor={`${id}-reason`} className="block text-sm leading-none font-medium">
            {text.reason}
          </label>
          {/* Private, so it stays in the field: no state, and nothing is saved. */}
          <Textarea
            name={name && `${name}-reason`}
            autoComplete="off"
            maxLength={500}
            {...(typeof reason === "object" && reason)}
            id={`${id}-reason`}
          />
        </div>
      )}
    </fieldset>
  )
}
