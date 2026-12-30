"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, ClockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  findNepaliTimes,
  formatNepaliTime,
  type NepaliClock,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-time"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliTimeInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the 24-hour time, such as "19:30". */
  name?: string
  /** Controls the field, as a 24-hour time. Pass undefined for "no time". */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string | undefined) => void
  /** Minutes between the times in the list. Any minute can be typed. */
  step?: number
  /** First and last time, such as "10:00". A `max` before `min` is past midnight. */
  min?: string
  max?: string
  /** 12 hours with a word such as बेलुकी or PM, or 24 hours. */
  clock?: NepaliClock
  /** Language of the digits and words: English or Nepali. */
  locale?: NepaliLocale
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    open: "Show times",
    list: "Times",
    which: "Which time do you mean?",
    either: (a: string, b: string) => `Choose ${a} or ${b}.`,
    unknown: (example: string) => `Enter a time, such as ${example}.`,
    between: (min: string, max: string) => `Enter a time from ${min} to ${max}.`,
  },
  ne: {
    open: "समयहरू हेर्नुहोस्",
    list: "समयहरू",
    which: "कुन समय हो?",
    either: (a: string, b: string) => `${a} वा ${b} छान्नुहोस्।`,
    unknown: (example: string) => `समय लेख्नुहोस्, जस्तै ${example}।`,
    between: (min: string, max: string) => `${min} देखि ${max} सम्मको समय लेख्नुहोस्।`,
  },
}

const DAY = 24 * 60

/** "19:30" as minutes since midnight. Undefined if it isn't a time. */
function toMinutes(value: string | null | undefined) {
  if (!formatNepaliTime(value)) return undefined
  const [hours, minutes] = value!.split(":").map(Number)
  return hours * 60 + minutes
}

const toValue = (minutes: number) =>
  [Math.floor(minutes / 60) % 24, minutes % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":")

/**
 * A time of the day, typed or chosen from a list. It reads "7 pm", "19:30" and
 * "साँझ ६ बजे". Where "7:00" may be the morning or the evening, it asks.
 */
export function NepaliTimeInput(props: NepaliTimeInputProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    step = 30,
    min,
    max,
    clock = 12,
    locale = "en",
    placeholder,
    required,
    disabled,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const write = (time?: string) => formatNepaliTime(time, locale, { clock })
  const listId = React.useId()
  const messageId = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const [internal, setInternal] = React.useState(defaultValue)
  // Without the seconds that a database may send.
  const minutes = toMinutes("value" in props ? value : internal)
  const time = minutes === undefined ? undefined : toValue(minutes)
  // Typed text, kept after blur only if it is not a time. Null shows the time.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  /** The marked time in the list, or -1. */
  const [active, setActive] = React.useState(-1)
  // A new time from outside takes the place of text that was none.
  const [lastTime, setLastTime] = React.useState(time)
  if (time !== lastTime) {
    setLastTime(time)
    if (time && !typing) setDraft(null)
  }

  const first = toMinutes(min) ?? 0
  const last = toMinutes(max) ?? DAY - 1
  const length = last < first ? last + DAY - first : last - first
  const isAllowed = (candidate: string) =>
    (toMinutes(candidate)! - first + DAY) % DAY <= length

  const read = (typed: string) => findNepaliTimes(typed, { clock })
  const gap = Math.max(1, Math.floor(step) || 30)
  const all = React.useMemo(() => {
    return Array.from({ length: Math.floor(length / gap) + 1 }, (_, i) =>
      toValue((first + i * gap) % DAY)
    )
  }, [first, length, gap])

  const isSearching = typing && !!draft?.trim()
  const possible = draft?.trim() ? read(draft) : []
  const allowed = possible.filter(isAllowed)
  const times = isSearching ? allowed : all
  const listed = open && times.length > 0

  const isWrong = draft !== null && !typing && !time
  const isUnclear = isWrong && allowed.length > 1
  // A time that was given, and not typed: that one would not have been taken.
  const isOutside = time !== undefined && !isAllowed(time)
  const between = text.between(write(toValue(first)), write(toValue(last)))
  const problem = isOutside
    ? between
    : !isWrong
      ? ""
      : isUnclear
        ? text.either(write(allowed[0]), write(allowed[1]))
        : possible.length > 0
          ? between
          : text.unknown(write("10:30"))
  const isInvalid = isWrong || (isOutside && !typing && !disabled)
  // Stops a form from submitting text that is not a time, or not one on offer.
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(problem)
  }, [problem])

  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(null)
    setTyping(false)
    close()
  })

  function close() {
    setOpen(false)
    setActive(-1)
  }

  function change(next: string | undefined) {
    if (next === time) return
    setInternal(next)
    onValueChange?.(next)
  }

  function choose(next: string) {
    setDraft(null)
    setTyping(false)
    change(next)
    close()
  }

  function finishTyping() {
    close()
    if (!typing || draft === null) return
    setTyping(false)
    if (!draft.trim() || allowed.length === 1) return setDraft(null)
    // The text stays, to be corrected, but the time before it is gone.
    change(undefined)
  }

  // On a touch screen the list opens without the focus, and so without the
  // keyboard over it. Then there is no blur to close it.
  React.useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      // In a shadow root, the target would be the element around it.
      if (event.composedPath().includes(rootRef.current!)) return
      setOpen(false)
      setActive(-1)
    }
    document.addEventListener("pointerdown", closeOutside)
    return () => document.removeEventListener("pointerdown", closeOutside)
  }, [open])

  /**
   * Where the list opens: at the time or the last one before it, or at nine, when
   * most days begin. Counted from the first time, as it may go past midnight.
   */
  const wanted = toMinutes(time) ?? 9 * 60
  const since = (wanted - first + DAY) % DAY
  const near =
    since <= length
      ? Math.floor(since / gap)
      : time && wanted > last
        ? all.length - 1
        : 0

  function handleType(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.target
    let typed = input.value
    // Not while an input method is composing a Nepali word.
    if (locale === "ne" && /\d/.test(typed) && !(event.nativeEvent as InputEvent).isComposing) {
      const caret = input.selectionStart
      typed = toDevanagariDigits(typed)
      input.value = typed
      input.setSelectionRange(caret, caret)
    }
    setDraft(typed)
    setTyping(true)
    setOpen(true)
    setActive(-1)
    const found = read(typed).filter(isAllowed)
    if (found.length === 1) change(found[0])
    else if (!typed.trim()) change(undefined)
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to an input method while it is composing.
    if (event.nativeEvent.isComposing) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const by = event.key === "ArrowDown" ? 1 : -1
      setOpen(true)
      if (times.length === 0) return
      if (listed && active >= 0) {
        setActive((active + by + times.length) % times.length)
      } else {
        setActive(isSearching ? (by > 0 ? 0 : times.length - 1) : near)
      }
    } else if (event.key === "Escape" && listed) {
      // Close the list, and not a dialog around it.
      event.preventDefault()
      event.stopPropagation()
      close()
    } else if (event.key === "Enter") {
      if (listed && active >= 0) {
        event.preventDefault()
        choose(times[active])
      } else if (isSearching && allowed.length > 1) {
        // Both are in the list. A form must not go without an answer.
        event.preventDefault()
        setOpen(true)
      } else {
        // Enter submits a form without a blur, so check the text first.
        finishTyping()
      }
    }
  }

  return (
    <div
      ref={rootRef}
      data-slot="nepali-time-input"
      lang={locale}
      className={cn("relative w-full", className)}
    >
      <div className="relative">
        <InputGroup>
          <InputGroupInput
            ref={inputRef}
            id={id}
            role="combobox"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-describedby={[ariaDescribedby, messageId].filter(Boolean).join(" ")}
            aria-invalid={isInvalid || ariaInvalid}
            aria-autocomplete="list"
            aria-expanded={listed}
            aria-controls={listed ? listId : undefined}
            aria-activedescendant={
              listed && active >= 0 ? `${listId}-${active}` : undefined
            }
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            className="tabular-nums"
            placeholder={placeholder ?? write("10:30")}
            required={required}
            disabled={disabled}
            value={draft !== null && (typing || !time) ? draft : write(time)}
            onChange={handleType}
            onClick={(event) => {
              if (open) return
              // So that typing starts anew.
              if (!isWrong) event.currentTarget.select()
              setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            onBlur={finishTyping}
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              // The arrow keys open the list from the field.
              tabIndex={-1}
              aria-label={text.open}
              aria-expanded={listed}
              disabled={disabled}
              className="relative after:absolute after:-inset-1.5"
              onMouseDown={(event) => event.preventDefault()}
              onPointerUp={(event) => {
                if (event.pointerType === "mouse") inputRef.current?.focus()
              }}
              onClick={() => (open ? close() : setOpen(true))}
            >
              <ClockIcon aria-hidden />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {listed && (
          <div
            data-slot="nepali-time-list"
            // Keep the focus in the field, also when the scrollbar is used.
            onMouseDown={(event) => event.preventDefault()}
            className="absolute inset-x-0 top-full z-50 mt-1 max-h-64 overflow-y-auto overscroll-contain rounded-md border bg-popover p-1 text-sm text-popover-foreground shadow-md"
          >
            {isSearching && times.length > 1 && (
              <p className="px-2 pt-1 pb-1.5 text-xs text-muted-foreground">
                {text.which}
              </p>
            )}
            <ul id={listId} role="listbox" aria-label={text.list}>
              {times.map((option, i) => (
                <li
                  key={option}
                  ref={
                    i === active
                      ? showItem
                      : active < 0 && !isSearching && i === near
                        ? showItemOnTop
                        : undefined
                  }
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  aria-checked={option === time}
                  onMouseMove={() => {
                    if (i !== active) setActive(i)
                  }}
                  onClick={() => choose(option)}
                  className="flex min-h-9 cursor-default items-center justify-between gap-2 rounded-sm px-2 py-1.5 font-medium tabular-nums aria-selected:bg-accent aria-selected:text-accent-foreground pointer-coarse:min-h-11"
                >
                  {write(option)}
                  {option === time && (
                    <CheckIcon aria-hidden className="size-4 shrink-0" />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <div id={messageId} aria-live="polite" className="text-sm">
        {isInvalid && (
          <p className="mt-2 leading-snug text-destructive">
            {isUnclear ? text.which : problem}
          </p>
        )}
        {isSearching && allowed.length > 1 && (
          <span className="sr-only">{text.either(write(allowed[0]), write(allowed[1]))}</span>
        )}
      </div>
      {isUnclear && (
        <div
          role="group"
          aria-label={text.which}
          data-slot="nepali-time-choice"
          className="mt-2 flex flex-wrap gap-2"
        >
          {allowed.map((option) => (
            <Button
              key={option}
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              className="tabular-nums pointer-coarse:h-11"
              onClick={(event) => {
                choose(option)
                // These buttons go away. A key press would lose its place.
                if (event.detail === 0) inputRef.current?.focus()
              }}
            >
              {write(option)}
            </Button>
          ))}
        </div>
      )}
      {name && (
        <input type="hidden" name={name} value={time ?? ""} disabled={disabled} />
      )}
    </div>
  )
}

const showItem = (item: HTMLLIElement | null) =>
  item?.scrollIntoView?.({ block: "nearest" })

/** Scrolls the list alone. `scrollIntoView` would move the page as well. */
function showItemOnTop(item: HTMLLIElement | null) {
  const list = item?.closest<HTMLElement>("[data-slot=nepali-time-list]")
  if (item && list) list.scrollTop = item.offsetTop - 4
}
