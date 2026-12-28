"use client"

import * as React from "react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  countSms,
  findSmsUnicode,
  toPlainSms,
} from "@/registry/nepali/lib/nepali-sms"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliSmsInputProps
  extends Omit<
    React.ComponentProps<"textarea">,
    "value" | "defaultValue" | "onChange"
  > {
  /** Controls the text. */
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Language of the count and hints: English or Nepali. */
  locale?: "en" | "ne"
}

const TEXT = {
  en: {
    parts: (count: number) => (count === 1 ? "1 part" : `${count} parts`),
    left: (count: number) =>
      count === 1 ? "1 character left" : `${count} characters left`,
    nepali: "Each part holds less than half as much, because of the Nepali characters.",
    unicode: "Each part holds less than half as much, because of:",
    strict: (count: number) => `Some providers count ${count} parts, because of:`,
    replace: "Use plain characters",
    tab: "tab",
    space: "special space",
    hidden: "hidden character",
  },
  ne: {
    parts: (count: number) => `${toDevanagariDigits(count)} भाग`,
    left: (count: number) => `${toDevanagariDigits(count)} अक्षर बाँकी`,
    nepali: "नेपाली अक्षरका कारण हरेक भागमा आधाभन्दा कम अक्षर अट्छन्।",
    unicode: "यी चिन्हका कारण हरेक भागमा आधाभन्दा कम अक्षर अट्छन्:",
    strict: (count: number) =>
      `यी चिन्हका कारण कतिपय सेवाले ${toDevanagariDigits(count)} भाग गन्छन्:`,
    replace: "सादा चिन्ह राख्नुहोस्",
    tab: "ट्याब",
    space: "विशेष खाली ठाउँ",
    hidden: "नदेखिने चिन्ह",
  },
}

/** More than this says nothing new. */
const MAX_SHOWN = 10

/** A name for what can't be seen. */
function nameOf(char: string, text: (typeof TEXT)["en"]) {
  if (char === "\t") return text.tab
  if (/^\p{Z}+$/u.test(char)) return text.space
  // It may cling to a letter, which is not the one to blame.
  return /^[\x20-\x7e]?[\p{Cc}\p{Cf}]+$/u.test(char) ? text.hidden : char
}

/** Writes over the whole text, as if typed. */
function rewrite(field: HTMLTextAreaElement, text: string) {
  field.focus()
  field.select()
  // Deprecated, but nothing else keeps the undo history.
  if (document.execCommand?.("insertText", false, text)) return
  field.setRangeText(text, 0, field.value.length, "end")
  field.dispatchEvent(new Event("input", { bubbles: true }))
}

/**
 * A text message, with the number of parts it is sent as, the room that is
 * left, and the characters that make it take more parts than it has to.
 */
export function NepaliSmsInput(props: NepaliSmsInputProps) {
  const {
    ref,
    value,
    defaultValue = "",
    onValueChange,
    locale = "en",
    className,
    "aria-describedby": ariaDescribedby,
    ...fieldProps
  } = props
  const text = TEXT[locale]
  const hintId = React.useId()
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)
  React.useImperativeHandle(ref, () => fieldRef.current!)
  const [internal, setInternal] = React.useState(defaultValue)
  const message = "value" in props ? (value ?? "") : internal
  useFormReset(fieldRef, () => setInternal(defaultValue))

  const { isUnicode, parts, left, strictParts } = countSms(message)
  const isNepali = /[\u0900-\u097f]/.test(message)
  const causes = isNepali
    ? []
    : isUnicode
      ? findSmsUnicode(message)
      : strictParts > parts
        ? (message.match(/[^\x00-\x7f]/g) ?? [])
        : []
  const names = [...new Set(causes.map((char) => nameOf(char, text)))]
  const reason = isNepali
    ? text.nepali
    : isUnicode
      ? text.unicode
      : names.length > 0 && text.strict(strictParts)

  const plain = toPlainSms(message)
  const { disabled, readOnly, maxLength = Infinity } = fieldProps
  const canReplace =
    isUnicode &&
    plain !== message &&
    plain.length <= maxLength &&
    !disabled &&
    !readOnly

  return (
    <div data-slot="sms-input" className={cn("w-full", className)}>
      <InputGroup>
        <InputGroupTextarea
          rows={4}
          {...fieldProps}
          ref={fieldRef}
          aria-describedby={cn(hintId, ariaDescribedby)}
          value={message}
          onChange={(event) => {
            setInternal(event.currentTarget.value)
            onValueChange?.(event.currentTarget.value)
          }}
        />
        <InputGroupAddon
          id={hintId}
          align="block-end"
          lang={locale}
          className="flex-wrap justify-between gap-x-4 gap-y-0 tabular-nums"
        >
          {/* Read out when it changes, unlike the room that is left. */}
          <span role="status" data-slot="sms-parts" className="text-foreground">
            {text.parts(parts)}
          </span>{" "}
          <span data-slot="sms-left" className="font-normal">
            {text.left(left)}
          </span>
        </InputGroupAddon>
      </InputGroup>
      <div lang={locale} className="text-sm text-muted-foreground">
        <p role="status" data-slot="sms-reason" className="not-empty:mt-2">
          {reason}
          {names.slice(0, MAX_SHOWN).map((name) => (
            <React.Fragment key={name}>
              {" "}
              <span className="inline-block rounded-sm bg-muted px-1.5 font-medium text-foreground">
                {name}
              </span>
            </React.Fragment>
          ))}
          {names.length > MAX_SHOWN && " …"}
        </p>
        {canReplace && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2 text-foreground pointer-coarse:h-11"
            onClick={() => rewrite(fieldRef.current!, plain)}
          >
            {text.replace}
          </Button>
        )}
      </div>
    </div>
  )
}
