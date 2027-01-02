"use client"

import * as React from "react"
import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import {
  formatBSDate,
  toDateText,
  type DateCalendar,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

/** A leaf of a tear-off calendar showing the chosen day. */
export function DateLeaf({
  date,
  locale = "en",
}: {
  date?: Date
  locale?: NepaliLocale
}) {
  return (
    <span
      aria-hidden
      className="flex size-5.5 shrink-0 flex-col overflow-hidden rounded-[3px] border border-current/40 text-[0.6875rem] leading-none font-semibold text-foreground"
    >
      <span className="h-1 bg-saturday" />
      <span className="flex flex-1 items-center justify-center">
        {formatBSDate(date, "d", locale)}
      </span>
    </span>
  )
}

type Period = { from?: Date; to?: Date }

/**
 * The date or the range, or undefined if there is none: null, and what an empty
 * column of a database turns into, such as `new Date("")` or `{ from: null }`.
 */
export function known<T>(value: T | null | undefined): T | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value
  }
  if (!value) return undefined
  const { from, to } = value as Period
  const start = known(from)
  const end = known(to)
  if (!start) return undefined
  // The same object, if there is nothing to take out.
  return start === from && end === to ? value : { ...value, to: end }
}

/**
 * Controlled when the `value` prop is present at all: with `useState<Date>()`
 * it is undefined until a date is picked, and again after a reset. Null counts
 * as undefined, for React Hook Form, which can't store undefined.
 */
export function useValue<T>(
  isControlled: boolean,
  value: T | null | undefined,
  defaultValue: T | undefined,
  onValueChange: ((value: T | undefined) => void) | undefined,
  triggerRef: React.RefObject<HTMLButtonElement | null>
) {
  const [internal, setInternal] = React.useState(defaultValue)
  useFormReset(triggerRef, () => setInternal(defaultValue))
  const setValue = (next: T | undefined) => {
    setInternal(next)
    onValueChange?.(next)
  }
  return [known(isControlled ? value : internal), setValue] as const
}

/**
 * For a popover: scrolls when the window is too short for it, instead of running
 * off the screen. The variables are those of Radix and of Base UI.
 */
export const POPOVER_CLASS =
  "max-h-[var(--radix-popover-content-available-height,var(--available-height,none))] w-auto overflow-y-auto p-0"

/** A date as it is shown. One that the BS calendar lacks is still sent, so say it in AD. */
export const showDate = (date: Date, format: string, locale: NepaliLocale) =>
  formatBSDate(date, format, locale) ||
  `${toDateText(date)} ${locale === "ne" ? "ई.सं." : "AD"}`

/** What a form submits: the AD date, as a native date input would, or the BS date. */
export const toFormValue = (date?: Date, calendar?: DateCalendar) =>
  toDateText(date, calendar) ?? ""

/**
 * Carries a picker's value in a form. It is a real input, only out of sight,
 * because browsers skip `required` on hidden ones. When the browser focuses it
 * to report a missing date, focus moves on to the picker's button.
 */
export function FormValue({
  name,
  date,
  calendar,
  required,
  disabled,
  triggerRef,
}: {
  name?: string
  date?: Date
  calendar?: DateCalendar
  required?: boolean
  disabled?: boolean
  triggerRef: React.RefObject<HTMLButtonElement | null>
}) {
  if (!name && !required) return null
  return (
    <input
      aria-hidden
      tabIndex={-1}
      autoComplete="off"
      className="sr-only"
      name={name}
      value={toFormValue(date, calendar)}
      onChange={() => {}}
      onFocus={() => triggerRef.current?.focus()}
      required={required}
      disabled={disabled}
    />
  )
}

export function ClearButton({
  locale,
  onClick,
}: {
  locale: NepaliLocale
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(buttonVariants({ variant: "ghost" }), "h-8 flex-1")}
    >
      {locale === "ne" ? "हटाउनुहोस्" : "Clear"}
    </button>
  )
}
