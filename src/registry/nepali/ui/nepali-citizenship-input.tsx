"use client"

import * as React from "react"
import { cn } from "cn"

import { Input } from "@/components/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  CITIZENSHIP_DISTRICTS,
  CITIZENSHIP_TYPES,
  couldBeCitizenshipNumber,
  tidyCitizenshipNumber,
  type CitizenshipType,
  type NepaliCitizenship,
} from "@/registry/nepali/lib/nepali-citizenship"
import {
  parseBSDate,
  toDateText,
  toDevanagariDigits,
  type DateCalendar,
} from "@/registry/nepali/lib/nepali-date"
import { openOnClick } from "@/registry/nepali/lib/open-on-click"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { useToday } from "@/registry/nepali/lib/use-now"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"

export type { CitizenshipType, NepaliCitizenship }

type FieldName = "number" | "district" | "issuedOn" | "type"

export interface NepaliCitizenshipInputProps {
  /** Controls the fields. Pass `{}` or undefined for "nothing filled in". */
  value?: NepaliCitizenship | null
  defaultValue?: NepaliCitizenship
  /**
   * Called on every change, so the value is incomplete at first. Also gives
   * `issuedOn` as text, "2003-04-28". Save or send the text.
   */
  onValueChange?: (value: NepaliCitizenship, issuedOn?: string) => void
  /**
   * Name in a form, which receives `name-number`, `name-district`,
   * `name-issued-on` (as yyyy-MM-dd) and `name-type`.
   */
  name?: string
  /**
   * The calendar of the date of issue as text, in a form and in `onValueChange`:
   * "ad", as "2003-04-28", or "bs", as "2060-01-15". The `Date` is the same for both.
   */
  valueCalendar?: DateCalendar
  /** Heading of the group. */
  legend?: string
  /** Your own messages, such as those of a server, shown under the fields. */
  errors?: Partial<Record<FieldName, string>>
  /** Stops a form from submitting until every field is filled. */
  required?: boolean
  disabled?: boolean
  /** Language of the fields: English or Nepali. */
  locale?: "en" | "ne"
  id?: string
  className?: string
  "aria-describedby"?: string
}

const TEXT = {
  en: {
    legend: "Citizenship certificate",
    number: "Certificate number",
    district: "District of issue",
    issuedOn: "Date of issue (BS)",
    type: "Type of citizenship",
    findDistrict: "Search for a district",
    choose: "Select",
    badNumber: "Use the digits, dashes and slashes on the certificate.",
    badDate: "Enter a date like 2060-01-15.",
    future: "The date of issue can’t be in the future.",
  },
  ne: {
    legend: "नागरिकताको प्रमाणपत्र",
    number: "नागरिकता नम्बर",
    district: "जारी जिल्ला",
    issuedOn: "जारी मिति (वि.सं.)",
    type: "नागरिकताको किसिम",
    findDistrict: "जिल्ला खोज्नुहोस्",
    choose: "छान्नुहोस्",
    badNumber: "प्रमाणपत्रमा भएका अङ्क, - र / मात्र लेख्नुहोस्।",
    badDate: "मिति २०६०-०१-१५ जसरी लेख्नुहोस्।",
    future: "जारी मिति आजभन्दा पछिको हुन सक्दैन।",
  },
}

const byLabel = (locale: "en" | "ne") => {
  const other = locale === "en" ? "ne" : "en"
  return (
    CITIZENSHIP_DISTRICTS.map(({ value, name, former, keywords = [] }) => ({
      value,
      label: name[locale],
      description: former?.[locale],
      keywords: [name[other], ...keywords],
    }))
      // By character, so that the server and the browser always agree.
      .sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0))
  )
}

const DISTRICT_OPTIONS = { en: byLabel("en"), ne: byLabel("ne") }

/**
 * The number, district and date of issue, and type of a citizenship certificate.
 * Takes the number as it is written on the paper, and knows the districts that
 * only older certificates name.
 */
export function NepaliCitizenshipInput(props: NepaliCitizenshipInputProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    name,
    valueCalendar,
    locale = "en",
    legend = TEXT[locale].legend,
    errors = {},
    required,
    disabled,
    id,
    className,
    "aria-describedby": ariaDescribedby,
  } = props
  const text = TEXT[locale]
  const fieldId = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const certificate = ("value" in props ? value : internal) ?? {}
  const number = certificate.number ?? ""

  /** The number as typed, until the field is left. */
  const [draft, setDraft] = React.useState<string | null>(null)
  const isBadNumber = number !== "" && !couldBeCitizenshipNumber(number)

  /** What was wrong with the text of the date field when it was left. */
  const [dateError, setDateError] = React.useState<"badDate" | "future">()
  // Null on a server. A certificate is dated by the clock in Nepal.
  const today = useToday("Asia/Kathmandu") ?? undefined
  const isFuture = (date: Date) => today !== undefined && date > today

  // A reset empties the select behind React's back, so render a new one.
  const [resets, setResets] = React.useState(0)
  const numberRef = React.useRef<HTMLInputElement>(null)
  useFormReset(numberRef, () => {
    setInternal(defaultValue)
    setDraft(null)
    setDateError(undefined)
    setResets((count) => count + 1)
  })
  React.useEffect(() => {
    numberRef.current?.setCustomValidity(isBadNumber ? text.badNumber : "")
  }, [isBadNumber, text])

  function change(part: NepaliCitizenship) {
    const next = { ...certificate, ...part }
    // Leave out what is empty, so that `{}` always means nothing.
    for (const key of Object.keys(next) as FieldName[]) {
      if (!next[key]) delete next[key]
    }
    setInternal(next)
    onValueChange?.(next, toDateText(next.issuedOn, valueCalendar))
  }

  /** Runs after the date field has made up its own mind about the text. */
  function checkDate(event: React.FocusEvent) {
    // The calendar is inside too, as far as React is concerned.
    if (event.target.id !== `${fieldId}-issuedOn`) return
    const typed = (event.target as HTMLInputElement).value.trim()
    const date = parseBSDate(typed)
    setDateError(
      !typed ? undefined : !date ? "badDate" : isFuture(date) ? "future" : undefined
    )
  }

  const { issuedOn } = certificate
  const problems: Partial<Record<FieldName, string>> = {
    number: isBadNumber && draft === null ? text.badNumber : undefined,
    issuedOn:
      issuedOn && isFuture(issuedOn)
        ? text.future
        : dateError && !issuedOn
          ? text[dateError]
          : undefined,
  }

  /** The id, and what ties a field to its message. */
  function field(key: FieldName) {
    const isWrong = Boolean(problems[key] ?? errors[key])
    return {
      id: `${fieldId}-${key}`,
      "aria-invalid": isWrong || undefined,
      "aria-describedby": isWrong ? `${fieldId}-${key}-error` : undefined,
    }
  }
  const row = (key: FieldName, control: React.ReactNode) => (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={`${fieldId}-${key}`}
        className="text-sm leading-none font-medium"
      >
        {text[key]}
      </label>
      {control}
      {(problems[key] ?? errors[key]) && (
        <p
          id={`${fieldId}-${key}-error`}
          role="alert"
          className="text-sm break-words text-destructive"
        >
          {problems[key] ?? errors[key]}
        </p>
      )}
    </div>
  )

  return (
    <fieldset
      id={id}
      disabled={disabled}
      aria-describedby={ariaDescribedby}
      lang={locale}
      data-slot="nepali-citizenship-input"
      className={cn(
        "w-full min-w-0",
        // Room for a finger, in the fields and on the buttons in them.
        "pointer-coarse:[&_[data-slot=input-group]]:h-11 pointer-coarse:[&_[data-slot=input-group]>input]:h-full",
        "pointer-coarse:[&_[data-slot=input-group-addon]_button]:size-11 pointer-coarse:[&_[data-slot=input-group-addon]:has(>button)]:pr-1.5",
        className
      )}
    >
      <legend className="mb-4 font-medium">{legend}</legend>
      <div className="grid items-start gap-4 sm:grid-cols-2 [&_[data-slot=native-select-wrapper]]:w-full">
        {row(
          "number",
          <>
            <Input
              {...field("number")}
              ref={numberRef}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              required={required}
              disabled={disabled}
              value={
                draft ??
                (locale === "ne" ? toDevanagariDigits(number) : number)
              }
              onChange={(event) => {
                setDraft(event.target.value)
                change({ number: tidyCitizenshipNumber(event.target.value) })
              }}
              onBlur={() => setDraft(null)}
              className="pointer-coarse:h-11"
            />
            {name && (
              <input
                type="hidden"
                name={`${name}-number`}
                value={number}
                disabled={disabled}
              />
            )}
          </>
        )}
        {row(
          "district",
          <NepaliSearch
            {...field("district")}
            name={name && `${name}-district`}
            options={DISTRICT_OPTIONS[locale]}
            limit={CITIZENSHIP_DISTRICTS.length}
            placeholder={text.findDistrict}
            value={certificate.district}
            onValueChange={(district) => change({ district })}
            required={required}
            disabled={disabled}
            locale={locale}
          />
        )}
        {row(
          "issuedOn",
          <div onBlur={checkDate}>
            <NepaliDateInput
              {...field("issuedOn")}
              name={name && `${name}-issued-on`}
              valueCalendar={valueCalendar}
              value={issuedOn}
              onValueChange={(date) => {
                setDateError(undefined)
                change({ issuedOn: date })
              }}
              captionLayout="dropdown"
              disabled={disabled || (today && { after: today })}
              endMonth={today}
              required={required}
              locale={locale}
            />
          </div>
        )}
        {row(
          "type",
          <NativeSelect
            {...field("type")}
            key={resets}
            name={name && `${name}-type`}
            value={certificate.type ?? ""}
            onChange={(event) =>
              change({
                type: (event.target.value || undefined) as
                  | CitizenshipType
                  | undefined,
              })
            }
            required={required}
            disabled={disabled}
            className="text-base md:text-sm pointer-coarse:h-11"
            {...openOnClick}
          >
            <NativeSelectOption value="">{text.choose}</NativeSelectOption>
            {CITIZENSHIP_TYPES.map((type) => (
              <NativeSelectOption key={type.value} value={type.value}>
                {type.name[locale]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </div>
    </fieldset>
  )
}
