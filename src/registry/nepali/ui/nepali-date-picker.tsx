"use client"

import * as React from "react"
import { cn } from "cn"
import { isSameDay } from "date-fns"
import { ChevronDownIcon } from "lucide-react"
import { dateMatchModifiers, type DateRange } from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  inTimeZone,
  toDateText,
  toRangeText,
  type DateCalendar,
  type DateRangeText,
} from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import {
  RANGE_PRESETS,
  getPresetRange,
  trimRange,
  type NepaliDateRange,
  type RangePreset,
} from "@/registry/nepali/lib/nepali-date-ranges"
import {
  NepaliCalendar,
  type NepaliCalendarProps,
} from "@/registry/nepali/ui/nepali-calendar"
import {
  ClearButton,
  POPOVER_CLASS,
  DateLeaf,
  FormValue,
  useValue,
  showDate,
} from "@/registry/nepali/ui/nepali-picker-parts"

/** Any calendar prop (disabled, captionLayout, startMonth...) can be passed. */
type PickerProps<T, Text> = Omit<
  NepaliCalendarProps,
  "mode" | "selected" | "onSelect" | "required" | "className" | "id"
> & {
  /** Id of the trigger button, for a label's `htmlFor`. */
  id?: string
  /**
   * Name in a form, which receives the date as "2024-04-27". A range sends two,
   * `name-from` and `name-to`.
   */
  name?: string
  /**
   * The calendar of the text that a form and `onValueChange` get: "ad", as
   * "2024-04-27", or "bs", as "2081-01-15". The `Date` is the same for both.
   */
  valueCalendar?: DateCalendar
  /** Stops a form from submitting without a date, and removes "Clear". */
  required?: boolean
  /** Controls the picker. Pass undefined for "no date". */
  value?: T | null
  defaultValue?: T
  /** Also gives the date as text, "2024-04-27". Save or send the text. */
  onValueChange?: (value: T | undefined, text?: Text) => void
  placeholder?: string
  /** date-fns format tokens, shown in BS. */
  dateFormat?: string
  /** Classes for the trigger button. */
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

export type NepaliDatePickerProps = PickerProps<Date, string>

/** A range of your own, worked out when the calendar opens. */
export interface RangeShortcut {
  label: string
  range: (today: Date) => NepaliDateRange | null
}

export type NepaliDateRangePickerProps = PickerProps<DateRange, DateRangeText> & {
  /**
   * Ranges to choose with one click. `true` offers this month, the last 30 days
   * and this fiscal year. Or list presets, and ranges of your own.
   */
  shortcuts?: boolean | readonly (RangePreset | RangeShortcut)[]
}

export function NepaliDatePicker(props: NepaliDatePickerProps) {
  const {
    id,
    name,
    valueCalendar,
    required,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "PPP",
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const valueId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [date, setDate] = useValue(
    "value" in props,
    value,
    defaultValue,
    (next) => onValueChange?.(next, toDateText(next, valueCalendar)),
    triggerRef
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        lang={locale}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        // A label replaces the text of a button, so read the date after it.
        aria-describedby={cn(valueId, ariaDescribedby)}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!date}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-56 justify-start gap-2.5 px-2.5 text-left font-normal has-[>svg]:px-2.5 data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <DateLeaf date={date} locale={locale} />
        <span id={valueId} className="truncate">
          {date ? showDate(date, dateFormat, locale) : placeholder}
        </span>
        <ChevronDownIcon className="ml-auto text-muted-foreground" />
      </PopoverTrigger>
      <FormValue
        name={name}
        date={date}
        calendar={valueCalendar}
        required={required}
        disabled={calendarProps.disabled === true}
        triggerRef={triggerRef}
      />
      <PopoverContent
        aria-label={placeholder}
        className={POPOVER_CLASS}
        align="start"
      >
        <NepaliCalendar
          // Opens on a day, where the arrow keys work, and not on a button.
          autoFocus
          defaultMonth={date}
          {...calendarProps}
          action={
            date && !required && (
              <ClearButton
                locale={locale}
                onClick={() => {
                  setDate(undefined)
                  setOpen(false)
                }}
              />
            )
          }
          locale={locale}
          mode="single"
          // Clicking the chosen day again keeps it.
          required
          selected={date}
          onSelect={(next) => {
            if (!date || !isSameDay(date, next)) setDate(next)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

const NARROW = "(max-width: 767px)"

/** Whether the window is a phone's. Hiding a month in CSS would trap the arrow keys. */
function useIsNarrow() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia?.(NARROW)
      query?.addEventListener("change", onChange)
      return () => query?.removeEventListener("change", onChange)
    },
    () => window.matchMedia?.(NARROW).matches ?? false,
    () => false
  )
}

const DEFAULT_SHORTCUTS: RangePreset[] = [
  "this-month",
  "last-30-days",
  "this-fiscal-year",
]

/** Whether the calendar doesn't let one pick a day, or go to its month. */
export function isBlocked(
  date: Date,
  {
    disabled,
    startMonth,
    endMonth,
  }: Pick<NepaliCalendarProps, "disabled" | "startMonth" | "endMonth">
): boolean {
  if (startMonth && date < nepaliDateLib.startOfMonth!(startMonth)) return true
  if (endMonth && date > nepaliDateLib.endOfMonth!(endMonth)) return true
  return Boolean(disabled && dateMatchModifiers(date, disabled))
}

/** Beside the calendar, or above it on a narrow screen. Only rendered in an open popover. */
function Shortcuts({
  shortcuts,
  range,
  onSelect,
  calendarProps: { locale = "en", today: givenToday, timeZone, ...limits },
}: {
  shortcuts: readonly (RangePreset | RangeShortcut)[]
  range?: DateRange
  onSelect: (range: NepaliDateRange) => void
  calendarProps: Pick<
    NepaliCalendarProps,
    "locale" | "disabled" | "startMonth" | "endMonth" | "today" | "timeZone"
  >
}) {
  const [now] = React.useState(() => new Date())
  const today = givenToday ?? (timeZone ? inTimeZone(now, timeZone) : now)
  return (
    <div
      role="group"
      aria-label={locale === "ne" ? "छोटो बाटो" : "Shortcuts"}
      className="flex flex-wrap gap-1 border-b p-1.5 lg:w-40 lg:flex-col lg:flex-nowrap lg:border-r lg:border-b-0"
    >
      {shortcuts.map((shortcut) => {
        const isPreset = typeof shortcut === "string"
        const label = isPreset ? RANGE_PRESETS[shortcut][locale] : shortcut.label
        const whole = isPreset
          ? getPresetRange(shortcut, today)
          : shortcut.range(today)
        const days =
          whole &&
          trimRange(whole, (date) => isBlocked(date, limits))
        const isChosen =
          range?.from && range.to && days
            ? isSameDay(range.from, days.from) && isSameDay(range.to, days.to)
            : false
        return (
          <button
            key={label}
            type="button"
            aria-pressed={isChosen}
            disabled={!days}
            onClick={() => days && onSelect(days)}
            className={cn(
              buttonVariants({ variant: isChosen ? "secondary" : "ghost" }),
              "h-9 justify-start px-2.5 font-normal"
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function NepaliDateRangePicker(props: NepaliDateRangePickerProps) {
  const isNarrow = useIsNarrow()
  const {
    id,
    name,
    valueCalendar,
    required,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = locale === "ne" ? "मिति छान्नुहोस्" : "Pick a date",
    dateFormat = "LLL dd, y",
    className,
    shortcuts = false,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
    ...calendarProps
  } = props
  const valueId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [range, setRange] = useValue(
    "value" in props,
    value,
    defaultValue,
    (next) => onValueChange?.(next, toRangeText(next, valueCalendar)),
    triggerRef
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={triggerRef}
        id={id}
        lang={locale}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        // A label replaces the text of a button, so read the date after it.
        aria-describedby={cn(valueId, ariaDescribedby)}
        aria-invalid={ariaInvalid}
        disabled={calendarProps.disabled === true}
        data-empty={!range?.from}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "w-72 justify-start gap-2.5 px-2.5 text-left font-normal data-[empty=true]:text-muted-foreground",
          className
        )}
      >
        <DateLeaf date={range?.from} locale={locale} />
        <span id={valueId} className="truncate">
          {range?.from
            ? [range.from, range.to]
                .filter((date) => date !== undefined)
                .map((date) => showDate(date, dateFormat, locale))
                // One day, as after the first click, is written once.
                .filter((text, i, all) => text !== all[i - 1])
                .join(" - ")
            : placeholder}
        </span>
        <ChevronDownIcon className="ml-auto text-muted-foreground" />
      </PopoverTrigger>
      {(["from", "to"] as const).map((end) => (
        <FormValue
          key={end}
          name={name && `${name}-${end}`}
          date={range?.[end]}
          calendar={valueCalendar}
          required={required}
          disabled={calendarProps.disabled === true}
          triggerRef={triggerRef}
        />
      ))}
      <PopoverContent
        aria-label={placeholder}
        className={POPOVER_CLASS}
        align="start"
      >
        <div className="flex flex-col lg:flex-row">
          {shortcuts && (
            <Shortcuts
              shortcuts={shortcuts === true ? DEFAULT_SHORTCUTS : shortcuts}
              range={range}
              onSelect={(next) => {
                setRange(next)
                setOpen(false)
              }}
              calendarProps={{ ...calendarProps, locale }}
            />
          )}
          <NepaliCalendar
            autoFocus
            defaultMonth={range?.from}
            {...calendarProps}
            action={
              range?.from && !required && (
                <ClearButton
                  locale={locale}
                  onClick={() => {
                    setRange(undefined)
                    setOpen(false)
                  }}
                />
              )
            }
            // Phones have room for one month; the arrows still reach the rest.
            numberOfMonths={isNarrow ? 1 : (calendarProps.numberOfMonths ?? 2)}
            locale={locale}
            mode="range"
            required
            selected={range}
            onSelect={setRange}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
