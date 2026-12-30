"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  groupNationalId,
  NATIONAL_ID_LENGTH,
  parseNationalId,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-national-id"
import { putBack } from "@/registry/nepali/lib/put-back"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

const TEXT = {
  en: {
    example: "e.g. ",
    short: "A National Identity Number has 10 digits.",
  },
  ne: {
    example: "जस्तै ",
    short: "परिचय पत्र नम्बर १० अङ्कको हुन्छ।",
  },
}

export interface NepaliNationalIdInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the ten digits and not the text as typed. */
  name?: string
  /** Controls the input: "1234567890", or undefined for "no number". */
  value?: string | null
  defaultValue?: string
  /** Called with undefined while the number is empty or not whole. */
  onValueChange?: (value: string | undefined) => void
  /** Language of the digits and messages: English or Nepali. */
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

/**
 * National Identity Number (NIN) of Nepal. Takes digits in either script and
 * puts in the dashes. Marked invalid on blur if it does not have ten digits.
 */
export function NepaliNationalIdInput(props: NepaliNationalIdInputProps) {
  const {
    id,
    name,
    value: givenValue,
    defaultValue,
    onValueChange,
    locale = "en",
    placeholder = TEXT[locale].example + groupNationalId("1234567890", locale),
    required,
    disabled,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledby,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const [internal, setInternal] = React.useState(defaultValue)
  const value =
    parseNationalId("value" in props ? givenValue : internal) ?? undefined
  // Digits as typed. Out of date once the value is no longer theirs.
  const [draft, setDraft] = React.useState<string | null>(null)
  const [typing, setTyping] = React.useState(false)

  const read = (digits: string) => parseNationalId(digits) ?? undefined
  const digits = draft !== null && read(draft) === value ? draft : (value ?? "")
  const text = groupNationalId(digits, locale)
  const invalid =
    digits !== "" &&
    value === undefined &&
    // More typing can't complete a number that is too long.
    (!typing || digits.length > NATIONAL_ID_LENGTH)

  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(null)
    setTyping(false)
  })
  const message = invalid ? TEXT[locale].short : ""
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(message)
  }, [message])

  function handleChange(
    input: HTMLInputElement,
    { inputType = "", data }: Partial<InputEvent>
  ) {
    const toDigits = (part: string) =>
      fromDevanagariDigits(part).replace(/\D/g, "")
    if (inputType === "insertText" && data && !toDigits(data)) {
      putBack(input, text)
      return
    }
    let typed = input.value
    let caret = input.selectionStart ?? typed.length
    // Only a dash was deleted, and it would come straight back. Take the digit
    // beside it instead.
    if (
      text[caret] === "-" &&
      typed === text.slice(0, caret) + text.slice(caret + 1)
    ) {
      if (inputType.endsWith("Backward")) caret--
      typed = typed.slice(0, caret) + typed.slice(caret + 1)
    }

    let next = toDigits(typed)
    // One digit too many is a slip, and is not taken. A pasted number that is
    // too long stays: cut to ten digits, it would look right and be wrong.
    if (next.length > NATIONAL_ID_LENGTH && next.length === digits.length + 1)
      next = digits

    // Dashes move while typing. Keep the caret before the same digits.
    const nextText = groupNationalId(next, locale)
    const after = toDigits(typed.slice(caret)).length
    let at = nextText.length
    for (let left = after; left > 0 && at > 0; at--) {
      if (nextText[at - 1] !== "-") left--
    }
    input.value = nextText
    input.setSelectionRange(at, at)

    setDraft(next)
    setTyping(true)
    const nextValue = read(next)
    if (nextValue !== value) {
      setInternal(nextValue)
      onValueChange?.(nextValue)
    }
  }

  return (
    <>
      <Input
        ref={inputRef}
        id={id}
        lang={locale}
        type="text"
        inputMode="numeric"
        // Browsers have no name for this number, and would offer another one.
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className={cn("tabular-nums pointer-coarse:h-11", className)}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        aria-invalid={invalid || ariaInvalid}
        value={text}
        onChange={(event) =>
          handleChange(event.currentTarget, event.nativeEvent as InputEvent)
        }
        onBlur={() => setTyping(false)}
        // Enter submits a form without a blur, so check the number first.
        onKeyDown={(event) => {
          if (event.key === "Enter") setTyping(false)
        }}
      />
      {name && (
        <input
          type="hidden"
          name={name}
          value={value ?? ""}
          disabled={disabled}
        />
      )}
    </>
  )
}
