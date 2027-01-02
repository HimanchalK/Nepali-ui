"use client"

import * as React from "react"
import { cn } from "cn"
import { format, parseISO, startOfDay } from "date-fns"
import { ArrowLeftRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  inTimeZone,
  isCalculatedBSYear,
  parseBSDate,
  toDateText,
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { known, toFormValue } from "@/registry/nepali/ui/nepali-picker-parts"

export interface NepaliDateConverterProps {
  value?: Date | null
  defaultValue?: Date
  /**
   * Called with undefined while there is no date that can be converted. Also
   * gives the AD date as text, "2024-04-27". Save or send the text.
   */
  onValueChange?: (date: Date | undefined, text?: string) => void
  /** The clock that says what today is, such as "Asia/Kathmandu". */
  timeZone?: string
  locale?: NepaliLocale
  className?: string
}

const TEXT = {
  en: {
    group: "Date converter",
    bs: "Date in BS",
    ad: "Date in AD",
    today: "Today",
    estimated: "Estimated",
    empty: "Enter a date on either side.",
    wrong: (from: string, to: string) =>
      `There is no such day. Enter one from ${from} to ${to}.`,
  },
  ne: {
    group: "मिति रूपान्तरण",
    bs: "मिति (वि.सं.)",
    ad: "मिति (ई.सं.)",
    today: "आज",
    estimated: "अनुमानित",
    empty: "कुनै एकतिर मिति लेख्नुहोस्।",
    wrong: (from: string, to: string) =>
      `यस्तो मिति छैन। ${from} देखि ${to} सम्मको मिति लेख्नुहोस्।`,
  },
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

const FIRST = convertBSToAD({ year: BS_MIN_YEAR, month: 0, day: 1 })!
const LAST = convertBSToAD({
  year: BS_MAX_YEAR,
  month: 11,
  day: getDaysInBSMonth(BS_MAX_YEAR, 11)!,
})!

const formatBS = (date: Date, locale: NepaliLocale) =>
  formatBSDate(date, locale === "ne" ? "yyyy LLLL d" : "d LLLL yyyy", locale)

const formatAD = (date: Date, locale: NepaliLocale) =>
  locale === "ne"
    ? toDevanagariDigits(
        `${date.getFullYear()} ${GREGORIAN_NE[date.getMonth()]} ${date.getDate()}`
      )
    : format(date, "d MMMM yyyy")

/**
 * A date in BS and in AD, side by side. Either one can be typed or picked, and
 * the other follows, so there is no direction to choose and nothing to press.
 */
export function NepaliDateConverter(props: NepaliDateConverterProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    timeZone,
    locale = "en",
    className,
  } = props
  const text = TEXT[locale]
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  // What the AD field holds when that is no date we know. Null shows the date.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)
  const date = known("value" in props ? value : internal)
  // What the BS field was left with, if it is no date. It keeps its own text.
  const [leftBS, setLeftBS] = React.useState("")
  // A year is typed digit by digit, and "0002" is not a mistake yet.
  const isWrongAD = Boolean(draft) && !typing && !date
  const isWrongBS = Boolean(leftBS.trim()) && !typing && !date
  // The calendar of that year is not published, so its months may still change.
  const isEstimated = Boolean(date && isCalculatedBSYear(convertADToBS(date)?.year ?? 0))
  const formatWrong = isWrongBS ? formatBS : formatAD

  // A new date takes the place of whatever could not be read, on both sides.
  const time = date?.getTime()
  const [lastTime, setLastTime] = React.useState(time)
  if (time !== lastTime) {
    setLastTime(time)
    if (date) {
      setDraft(null)
      setLeftBS("")
    }
  }

  function setDate(next: Date | undefined) {
    setInternal(next)
    onValueChange?.(next, toDateText(next))
  }

  function handleAD(typed: string) {
    const next = typed ? parseISO(typed) : undefined
    const isKnown = Boolean(next && convertADToBS(next))
    // A date is kept as the value only, or it would come back after a reset.
    setDraft(isKnown ? null : typed)
    setTyping(true)
    setDate(isKnown ? next : undefined)
  }

  function handleToday() {
    const now = new Date()
    setDraft(null)
    setDate(startOfDay(timeZone ? inTimeZone(now, timeZone) : now))
  }

  return (
    <div
      role="group"
      aria-label={text.group}
      lang={locale}
      data-slot="nepali-date-converter"
      className={cn("@container w-full max-w-lg", className)}
    >
      <div className="grid gap-x-3 gap-y-4 @sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div
          className="space-y-2"
          onBlur={({ target }) => {
            if (!(target instanceof HTMLInputElement)) return
            setLeftBS(parseBSDate(target.value) ? "" : target.value)
          }}
        >
          <label htmlFor={`${id}-bs`} className="block text-sm leading-none font-medium">
            {text.bs}
          </label>
          <NepaliDateInput
            id={`${id}-bs`}
            aria-describedby={`${id}-result`}
            value={date}
            onValueChange={(next) => {
              setDraft(null)
              setDate(next)
            }}
            timeZone={timeZone}
            captionLayout="dropdown"
            startMonth={FIRST}
            endMonth={LAST}
            locale={locale}
          />
        </div>
        <ArrowLeftRightIcon
          aria-hidden
          className="mb-2.5 size-4 self-end text-muted-foreground @max-sm:hidden"
        />
        <div className="space-y-2">
          <label htmlFor={`${id}-ad`} className="block text-sm leading-none font-medium">
            {text.ad}
          </label>
          <Input
            id={`${id}-ad`}
            type="date"
            min={toFormValue(FIRST)}
            max={toFormValue(LAST)}
            value={date ? toFormValue(date) : (draft ?? "")}
            aria-invalid={isWrongAD || undefined}
            aria-describedby={`${id}-result`}
            onChange={(event) => handleAD(event.target.value)}
            onBlur={() => setTyping(false)}
          />
        </div>
      </div>
      <div className="mt-4 flex min-h-20 items-center justify-between gap-4 rounded-md bg-muted px-4 py-3">
        <div id={`${id}-result`} role="status" className="min-w-0">
          {date ? (
            <>
              <p className="text-lg leading-snug font-semibold">
                {formatBS(date, locale)}
                {isEstimated && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {text.estimated}
                  </span>
                )}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatAD(date, locale)}, {formatBSDate(date, "EEEE", locale)}
              </p>
            </>
          ) : (
            <p
              className={cn(
                "text-sm",
                isWrongAD || isWrongBS ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {isWrongAD || isWrongBS
                ? text.wrong(formatWrong(FIRST, locale), formatWrong(LAST, locale))
                : text.empty}
            </p>
          )}
        </div>
        <Button type="button" variant="outline" onClick={handleToday}>
          {text.today}
        </Button>
      </div>
    </div>
  )
}
