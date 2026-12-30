"use client"

import * as React from "react"
import { cn } from "cn"
import { CheckIcon, CopyIcon } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  formatShortAddress,
  type NepaliAddress,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-address"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  getOldPostalDistricts,
  getPostalCode,
  parsePostalCode,
  toPostalDigits,
} from "@/registry/nepali/lib/nepali-postal"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

const TEXT = {
  en: {
    example: "e.g. ",
    copy: "Copy postal code",
    copied: "Copied",
    failed: "Could not copy the code.",
    short: "A postal code has 5 digits, or 7 with the ward.",
    unknown: "No place in Nepal has this postal code.",
    old: (district: string) =>
      `This is an old code, from ${district} district. The new ones go by municipality.`,
    or: " or ",
  },
  ne: {
    example: "जस्तै ",
    copy: "हुलाक कोड कपी गर्नुहोस्",
    copied: "कपी भयो",
    failed: "कोड कपी गर्न सकिएन।",
    short: "हुलाक कोड ५ अङ्कको हुन्छ, वडासहित ७ अङ्कको।",
    unknown: "यो हुलाक कोड भएको ठाउँ नेपालमा छैन।",
    old: (district: string) =>
      `यो ${district} जिल्लाको पुरानो कोड हो। नयाँ कोड पालिकाअनुसार हुन्छ।`,
    or: " वा ",
  },
}

export interface NepaliPostalCodeInputProps {
  /** Id of the text field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the code in English digits. */
  name?: string
  /**
   * The address the code belongs to. Give it the same one as an address picker,
   * and each fills in the other.
   */
  value?: NepaliAddress | null
  defaultValue?: NepaliAddress
  /** Called once a whole code is typed, and with {} when it is taken out or wrong. */
  onValueChange?: (value: NepaliAddress) => void
  /** Show the code of the ward, with 7 digits. Many forms abroad take only 5. */
  ward?: boolean
  /** Write the name of the place below the field. */
  showPlace?: boolean
  /** Language of the digits and messages: English or Nepali. */
  locale?: NepaliLocale
  placeholder?: string
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

/**
 * Postal code of a Nepali address. It is worked out from the municipality, and
 * a code that is typed fills in the address. Codes from before 2025 are told
 * apart from mistakes.
 */
export function NepaliPostalCodeInput(props: NepaliPostalCodeInputProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    ward = false,
    showPlace = false,
    locale = "en",
    placeholder,
    required,
    disabled,
    className,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const localize = (digits: string) =>
    locale === "ne" ? toDevanagariDigits(digits) : digits

  const [internal, setInternal] = React.useState(defaultValue)
  const address = ("value" in props ? value : internal) ?? {}
  const code = getPostalCode(address, { ward })
  // Tells one address from another, whichever code is shown.
  const place = getPostalCode(address, { ward: true })

  // Digits as typed, for as long as the address stays the one they left.
  const [draft, setDraft] = React.useState<{ digits: string; place?: string }>()
  const [typing, setTyping] = React.useState(false)
  const typed = draft && draft.place === place ? draft.digits : undefined
  const isWrong = !!typed && !parsePostalCode(typed)

  const oldDistricts = isWrong ? getOldPostalDistricts(typed) : []
  const problem = !isWrong
    ? ""
    : oldDistricts.length > 0
      ? text.old(oldDistricts.map(({ name }) => name[locale]).join(text.or))
      : typing
        ? ""
        : typed.length === 5 || typed.length === 7
          ? text.unknown
          : text.short

  const inputRef = React.useRef<HTMLInputElement>(null)
  useFormReset(inputRef, () => {
    setInternal(defaultValue)
    setDraft(undefined)
    setTyping(false)
  })
  React.useEffect(() => {
    inputRef.current?.setCustomValidity(problem)
  }, [problem])

  function change(next: NepaliAddress) {
    setInternal(next)
    onValueChange?.(next)
  }

  function type(digits: string) {
    setTyping(true)
    const found = parsePostalCode(digits)
    if (!found) return setDraft({ digits, place })
    // Five digits say nothing of the ward, so the one that was chosen stays.
    const next =
      !ward && digits.length === 5 && found.municipality === address.municipality
        ? { ...found, ward: address.ward }
        : found
    const nextPlace = getPostalCode(next, { ward: true })
    setDraft({ digits, place: nextPlace })
    if (nextPlace !== place) change(next)
  }

  function finishTyping() {
    setTyping(false)
    if (typed === undefined) return
    if (isWrong) {
      // The text stays, to be corrected, but the address before it is gone.
      setDraft({ digits: typed })
      if (place) change({})
      return
    }
    setDraft(undefined)
    if (typed === "" && place) change({})
  }

  const [copy, setCopy] = React.useState<"copied" | "failed">()
  React.useEffect(() => {
    if (!copy) return
    const timer = setTimeout(() => setCopy(undefined), 2000)
    return () => clearTimeout(timer)
  }, [copy])

  async function copyCode() {
    try {
      // English digits, which is what a form abroad takes.
      await navigator.clipboard.writeText(shown)
      setCopy("copied")
    } catch {
      setCopy("failed")
    }
  }

  const messageId = React.useId()
  const shown = typed ?? code ?? ""
  const isWhole = shown !== "" && !isWrong
  const message =
    problem ||
    (copy === "failed" && text.failed) ||
    (showPlace && isWhole && formatShortAddress(address, locale))

  return (
    <div lang={locale} data-slot="nepali-postal-code-input" className={cn("w-full", className)}>
      <InputGroup>
        <InputGroupInput
          ref={inputRef}
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          className="tabular-nums"
          placeholder={
            placeholder ??
            text.example + localize(ward ? "3060801" : "30608")
          }
          required={required}
          disabled={disabled}
          aria-describedby={
            [ariaDescribedby, messageId].filter(Boolean).join(" ")
          }
          aria-invalid={!!problem || ariaInvalid}
          value={localize(shown)}
          onChange={(e) => {
            const input = e.target
            const digits = toPostalDigits(input.value).slice(0, 7)
            if (localize(digits) !== input.value) {
              // Writing the text again would move the caret to the end.
              const before = input.value.slice(0, input.selectionStart ?? 7)
              const caret = Math.min(toPostalDigits(before).length, 7)
              input.value = localize(digits)
              input.setSelectionRange(caret, caret)
            }
            type(digits)
          }}
          onBlur={finishTyping}
          // Enter submits a form without a blur, so check the text first.
          onKeyDown={(e) => {
            if (e.key === "Enter") finishTyping()
          }}
        />
        {isWhole && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-sm"
              aria-label={copy === "copied" ? text.copied : text.copy}
              title={text.copy}
              disabled={disabled}
              onClick={copyCode}
            >
              {copy === "copied" ? (
                <CheckIcon aria-hidden />
              ) : (
                <CopyIcon aria-hidden />
              )}
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      <div id={messageId} aria-live="polite" className="text-sm">
        {message && (
          <p
            className={cn(
              "mt-2 leading-snug",
              problem || copy === "failed"
                ? "text-destructive"
                : "text-muted-foreground"
            )}
          >
            {message}
          </p>
        )}
        {copy === "copied" && <span className="sr-only">{text.copied}</span>}
      </div>
      {name && (
        <input
          type="hidden"
          name={name}
          value={isWhole ? shown : ""}
          disabled={disabled}
        />
      )}
    </div>
  )
}
