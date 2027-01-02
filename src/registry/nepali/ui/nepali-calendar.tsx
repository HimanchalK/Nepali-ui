"use client"

import * as React from "react"
import { cn } from "cn"
import { format, startOfDay } from "date-fns"
import { enUS } from "date-fns/locale"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react"
import {
  DayPicker,
  dateMatchModifiers,
  useDayPicker,
  type CustomComponents,
  type DayPickerProps,
  type Labels,
} from "react-day-picker"

import { buttonVariants } from "@/components/ui/button"
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  inTimeZone,
  isCalculatedBSYear,
  toDevanagariDigits,
  type NepaliDayInfoOf,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import { openOnClick } from "@/registry/nepali/lib/open-on-click"

// Omit on each member, so `selected` and `onSelect` still follow `mode`.
type WithoutLocale<T> = T extends unknown
  ? Omit<T, "locale" | "dateLib">
  : never

export type NepaliCalendarProps = WithoutLocale<DayPickerProps> & {
  /** Language of the calendar: English or Nepali. */
  locale?: NepaliLocale
  /** Show the Gregorian (AD) dates in small print. */
  showGregorian?: boolean
  /**
   * What there is to say about a day: its tithi, a holiday or a festival. The
   * calendar has none of its own. Needs a `mode`.
   */
  dayInfo?: NepaliDayInfoOf
  /**
   * A button below the days that goes to today. With `mode="single"` it also
   * picks it. On by default.
   */
  showToday?: boolean
  /** Stands beside that button. The pickers put "Clear" here. */
  action?: React.ReactNode
}

const DayInfo = React.createContext<{
  of: NepaliDayInfoOf
  locale: NepaliLocale
} | null>(null)

const FIRST_MONTH = convertBSToAD({ year: BS_MIN_YEAR, month: 0, day: 1 })!
const LAST_MONTH = convertBSToAD({ year: BS_MAX_YEAR, month: 11, day: 1 })!

/** Only the code is read (by nepaliDateLib and for the `lang` attribute). */
const NE_LOCALE = { ...enUS, code: "ne" }

const NE_LABELS: Partial<Labels> = {
  labelDayButton: (date, modifiers) =>
    (modifiers.today ? "आज, " : "") +
    formatBSDate(date, "PPPP", "ne") +
    (modifiers.selected ? ", चयन गरिएको" : ""),
  labelGridcell: (date, modifiers) =>
    (modifiers?.today ? "आज, " : "") + formatBSDate(date, "PPPP", "ne"),
  labelMonthDropdown: () => "महिना छान्नुहोस्",
  labelYearDropdown: () => "वर्ष छान्नुहोस्",
  labelNext: () => "अर्को महिना",
  labelPrevious: () => "अघिल्लो महिना",
  labelNav: () => "महिना बदल्नुहोस्",
  labelWeekNumber: (week) => `हप्ता ${toDevanagariDigits(week)}`,
  labelWeekNumberHeader: () => "हप्ता",
}

const NAV_BUTTON =
  "inline-flex size-8 items-center justify-center rounded-md outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-40"

const CLASS_NAMES = {
  months: "relative flex flex-col gap-6 md:flex-row",
  month: "flex flex-col gap-3",
  month_caption: "flex min-h-11 items-start pr-18",
  caption_label:
    "flex items-center gap-1 text-lg leading-tight font-semibold [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
  dropdowns: "flex items-center gap-3",
  dropdown_root:
    "relative flex min-h-6 items-center rounded-sm hover:text-saturday has-focus-visible:ring-2 has-focus-visible:ring-ring",
  dropdown:
    "absolute inset-0 cursor-pointer bg-popover text-popover-foreground opacity-0",
  nav: "absolute top-0 right-0 z-10 flex gap-1",
  button_previous: NAV_BUTTON,
  button_next: NAV_BUTTON,
  month_grid: "border-collapse",
  weekdays: "flex",
  weekday: "w-(--cell-size) flex-1 pb-1.5 text-center text-sm font-medium",
  week_number_header: "w-8",
  week_number:
    "flex w-8 items-center justify-center text-xs text-muted-foreground",
  weeks: "block border-t border-l",
  week: "flex",
  day: "relative min-w-(--cell-size) flex-1 border-r border-b text-center",
  range_start: "bg-primary/10",
  range_middle: "bg-primary/10",
  range_end: "bg-primary/10",
  today: "bg-muted",
  outside: "",
  disabled: "",
  hidden: "invisible",
}

/** The Gregorian months a BS month covers, as printed on a patro. */
function gregorianMonths(month: Date) {
  const end = nepaliDateLib.endOfMonth!(month)
  const sameYear = month.getFullYear() === end.getFullYear()
  return `${format(month, sameYear ? "MMM" : "MMM yyyy")}/${format(end, "MMM yyyy")}`
}

/** The loop people draw around a date on a paper calendar. */
function PenRing({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 46 40"
      fill="none"
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-[45%] left-1/2 aspect-[46/40] h-[78%] max-w-full -translate-1/2 group-data-[gregorian=false]/calendar:top-1/2 text-primary",
        className
      )}
    >
      <path
        d="M36 4C24-1 5 5 3 19c-2 13 12 19 24 17 12-1 18-10 16-19C41 7 28 2 11 9"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={1}
        className="transition-[stroke-dashoffset] duration-300 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
      />
    </svg>
  )
}

/**
 * In a range, the days before and after a month are only there to be read. The
 * month beside it usually has the same days, and those can be picked.
 */
function useIsReadOnly(outside: boolean) {
  const { dayPickerProps } = useDayPicker()
  return outside && dayPickerProps.mode === "range"
}

const Day: CustomComponents["Day"] = ({
  day,
  modifiers,
  className,
  ...props
}) => {
  const { classNames } = useDayPicker()
  if (!useIsReadOnly(day.outside) || modifiers.hidden) {
    return <td className={className} {...props} />
  }
  return (
    <td
      {...props}
      className={cn(classNames.day, classNames.outside)}
      aria-selected={undefined}
      aria-disabled
      data-selected={undefined}
    />
  )
}

const DAY_CLASS =
  "relative flex h-(--cell-height) w-full items-center justify-center pb-1 text-lg leading-none group-data-[gregorian=false]/calendar:pb-0"

/** For every day of a calendar with a tithi in it, so that they line up. */
const WITH_TITHI = {
  day: "group-has-data-[slot=tithi]/calendar:min-h-12 group-has-data-[slot=tithi]/calendar:pb-3.5! group-has-data-[slot=tithi]/calendar:text-[1.0625rem]",
  gregorian:
    "group-has-data-[slot=tithi]/calendar:top-0.5 group-has-data-[slot=tithi]/calendar:right-0.5 group-has-data-[slot=tithi]/calendar:bottom-auto group-has-data-[slot=tithi]/calendar:text-[0.53rem]",
  ring: "group-has-data-[slot=tithi]/calendar:top-[36%]! group-has-data-[slot=tithi]/calendar:h-[62%]",
}

const DayButton: CustomComponents["DayButton"] = ({
  day,
  modifiers,
  className,
  children,
  ...props
}) => {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])
  const dayInfo = React.useContext(DayInfo)
  // The days of other months stay plain.
  const info = modifiers.outside
    ? undefined
    : dayInfo?.of(day.date, dayInfo.locale)

  const gregorianDay = (
    <span
      aria-hidden
      data-slot="gregorian-day"
      className={cn(
        "absolute right-1 bottom-0.5 text-[0.625rem] font-normal text-muted-foreground group-data-[gregorian=false]/calendar:hidden",
        dayInfo && WITH_TITHI.gregorian
      )}
    >
      {day.date.getDate()}
    </span>
  )
  if (useIsReadOnly(modifiers.outside)) {
    return (
      <span
        className={cn(
          DAY_CLASS,
          "cursor-default text-muted-foreground",
          dayInfo && WITH_TITHI.day
        )}
      >
        {children}
        {gregorianDay}
      </span>
    )
  }

  const muted = modifiers.outside || modifiers.disabled
  return (
    <button
      ref={ref}
      className={cn(
        DAY_CLASS,
        "outline-none hover:bg-accent hover:text-accent-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none",
        muted
          ? "text-muted-foreground"
          : day.date.getDay() === 6 || info?.isHoliday
            ? "font-medium text-saturday hover:text-saturday"
            : "font-medium",
        modifiers.disabled && "line-through opacity-60",
        modifiers.selected && "font-bold",
        dayInfo && WITH_TITHI.day,
        className
      )}
      {...props}
      aria-label={
        info?.label
          ? [props["aria-label"], info.label].filter(Boolean).join(", ")
          : props["aria-label"]
      }
    >
      {modifiers.selected && !modifiers.range_middle && (
        <PenRing className={dayInfo ? WITH_TITHI.ring : undefined} />
      )}
      {children}
      {gregorianDay}
      {info?.isFestival && (
        <span
          aria-hidden
          data-slot="festival"
          className="absolute top-1 left-1 size-1.25 rounded-full bg-[var(--festival,oklch(0.62_0.12_75))]"
        />
      )}
      {info?.tithi && (
        <span
          aria-hidden
          data-slot="tithi"
          className={cn(
            "absolute inset-x-0 bottom-1 text-center font-normal whitespace-nowrap text-muted-foreground",
            // The names are longer in English letters.
            dayInfo?.locale === "ne"
              ? "text-[0.625rem] tracking-tight"
              : "text-[0.5625rem] tracking-[-0.07em]",
            "leading-3"
          )}
        >
          {info.tithi}
        </span>
      )}
    </button>
  )
}

const Actions = React.createContext<{
  today: Date | null
  locale: NepaliLocale
  action?: React.ReactNode
}>({ today: null, locale: "en" })

const MonthCaption: CustomComponents["MonthCaption"] = ({
  calendarMonth,
  children,
  className,
}) => {
  const { locale } = React.useContext(Actions)
  const year = convertADToBS(calendarMonth.date)?.year
  return (
    <div className={className}>
      <div>
        {children}
        <p className="flex gap-1.5 text-xs text-muted-foreground">
          <span
            data-slot="gregorian-months"
            className="group-data-[gregorian=false]/calendar:hidden"
          >
            {gregorianMonths(calendarMonth.date)}
          </span>
          {/* Always there, or screen readers would not say it when it changes. */}
          <span data-slot="estimated" role="status">
            {year && isCalculatedBSYear(year)
              ? locale === "ne"
                ? "अनुमानित"
                : "Estimated"
              : null}
          </span>
        </p>
      </div>
    </div>
  )
}

const Chevron: CustomComponents["Chevron"] = ({ orientation, className }) => {
  const Icon =
    orientation === "left"
      ? ChevronLeftIcon
      : orientation === "right"
        ? ChevronRightIcon
        : ChevronDownIcon
  return <Icon className={cn("size-4", className)} />
}

const Select: CustomComponents["Select"] = (props) => (
  <select {...props} {...openOnClick} />
)

/** Goes to today. Where one day is picked, it picks it, if that is allowed. */
function TodayButton({ today, locale }: { today: Date; locale: NepaliLocale }) {
  const { dayPickerProps, goToMonth, isSelected, select } = useDayPicker<{
    mode: "single"
  }>()
  const { mode, disabled, startMonth, endMonth, required } = dayPickerProps
  const picks = mode === "single"
  const cannot =
    (startMonth && today < nepaliDateLib.startOfMonth!(startMonth)) ||
    (endMonth && today > nepaliDateLib.endOfMonth!(endMonth)) ||
    (picks && disabled && dateMatchModifiers(today, disabled))
  return (
    <button
      type="button"
      disabled={Boolean(cannot)}
      onClick={(event) => {
        goToMonth(today)
        // Picking the chosen day again would clear it, unless one is required.
        if (picks && (required || !isSelected?.(today)))
          select?.(today, { today: true }, event)
      }}
      className={cn(buttonVariants({ variant: "ghost" }), "h-8 flex-1")}
    >
      {locale === "ne" ? "आज" : "Today"}
    </button>
  )
}

const Root: CustomComponents["Root"] = ({ rootRef, children, ...props }) => {
  const { today, locale, action } = React.useContext(Actions)
  return (
    <div {...props} ref={rootRef}>
      {children}
      {(today || action) && (
        <div
          data-slot="calendar-actions"
          className="mt-1.5 -mb-1.5 flex gap-1.5"
        >
          {today && <TodayButton today={today} locale={locale} />}
          {action}
        </div>
      )}
    </div>
  )
}

const COMPONENTS = { Root, Day, DayButton, MonthCaption, Chevron, Select }

/**
 * A Bikram Sambat calendar styled after the Nepali wall patro. Takes React
 * DayPicker's props and ordinary Date objects; only what is displayed is in BS.
 */
export function NepaliCalendar(props: NepaliCalendarProps) {
  // DayPicker reads the current date. Next.js with cacheComponents only allows
  // that inside a Suspense boundary, and leaves it out of the prerendered page.
  return (
    <React.Suspense fallback={null}>
      <Calendar {...props} />
    </React.Suspense>
  )
}

function Calendar({
  locale = "en",
  showGregorian = true,
  dayInfo,
  showToday = true,
  action,
  className,
  classNames,
  components,
  formatters,
  labels,
  timeZone,
  ...props
}: NepaliCalendarProps) {
  const isNepali = locale === "ne"
  // Only today depends on the time zone. DayPicker would also move the chosen
  // day, a local midnight, to the day it is in that zone.
  const [now] = React.useState(() => new Date())
  const today = timeZone ? inTimeZone(now, timeZone) : undefined
  const actions = {
    // Midnight, like every other day that is picked.
    today: showToday ? startOfDay(props.today ?? today ?? now) : null,
    locale,
    action,
  }
  const weekEndsOnSaturday =
    !props.weekStartsOn && !props.ISOWeek && !props.broadcastCalendar

  const picker = (
    <Actions value={actions}>
      <DayPicker
        showOutsideDays
        today={today}
        {...(props as DayPickerProps)}
        // Also with a list of years, which DayPicker would end at this year.
        startMonth={props.startMonth ?? FIRST_MONTH}
        endMonth={props.endMonth ?? LAST_MONTH}
        data-slot="calendar"
        data-gregorian={showGregorian}
        className={cn(
          "group/calendar w-fit p-3 [--cell-height:--spacing(11)] [--cell-size:--spacing(10)]",
          dayInfo && "has-data-[slot=tithi]:[--cell-size:--spacing(11)]",
          className
        )}
        classNames={{
          ...CLASS_NAMES,
          weekday: cn(
            CLASS_NAMES.weekday,
            weekEndsOnSaturday && "last:text-saturday"
          ),
          ...classNames,
        }}
        components={{ ...COMPONENTS, ...components }}
        dateLib={nepaliDateLib}
        locale={isNepali ? NE_LOCALE : enUS}
        numerals={isNepali ? "deva" : "latn"}
        labels={isNepali ? { ...NE_LABELS, ...labels } : labels}
        formatters={formatters}
      />
    </Actions>
  )
  if (!dayInfo) return picker
  return <DayInfo value={{ of: dayInfo, locale }}>{picker}</DayInfo>
}
