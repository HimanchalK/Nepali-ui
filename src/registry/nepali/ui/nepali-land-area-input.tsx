"use client"

import * as React from "react"
import { cn } from "cn"

import { InputGroup, InputGroupInput } from "@/components/ui/input-group"
import {
  cleanAmount,
  groupDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-amount"
import {
  LAND_SYSTEMS,
  LAND_UNITS,
  formatSquareFeet,
  formatSquareMetres,
  joinLandArea,
  splitLandArea,
  type LandParts,
  type LandSystem,
  type LandUnit,
} from "@/registry/nepali/lib/nepali-land-area"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import { putBack } from "@/registry/nepali/lib/put-back"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliLandAreaInputProps {
  /** Id of the first field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the square feet, such as "12321". */
  name?: string
  /** Controls the input, in square feet. Pass undefined for "no area". */
  value?: number | null
  defaultValue?: number
  onValueChange?: (value: number | undefined) => void
  /** Controls the units: "hills" for ropani, "terai" for bigha. */
  system?: LandSystem
  defaultSystem?: LandSystem
  onSystemChange?: (system: LandSystem) => void
  /** Language of the digits and words: English or Nepali. */
  locale?: NepaliLocale
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: { group: "Land area", systems: "Units", hills: "Hills", terai: "Terai" },
  ne: { group: "जग्गाको क्षेत्रफल", systems: "नाप्ने इकाई", hills: "पहाड", terai: "तराई" },
}

const SYSTEMS: LandSystem[] = ["hills", "terai"]

/** Of whole units: 9,999,999 ropani are about 5,000 square kilometres. */
const MAX_DIGITS = 7

/** What is in the fields while one of them is being typed in. */
interface Draft {
  /** The area it stands for. Once that changes, the draft is out of date. */
  area: number | undefined
  parts: LandParts
  texts: Partial<Record<LandUnit, string>>
  /** Square feet that the two decimals of the smallest unit don't show. */
  rest: number
}

const toScript = (digits: string, locale: NepaliLocale) =>
  locale === "ne" ? toDevanagariDigits(digits) : digits

/** "1 ropani = 16 aana = 64 paisa = 256 daam" */
function describeUnits(system: LandSystem, locale: NepaliLocale) {
  const [largest] = LAND_SYSTEMS[system]
  return LAND_SYSTEMS[system]
    .map((unit) => {
      const count = LAND_UNITS[largest].squareFeet / LAND_UNITS[unit].squareFeet
      return `${groupDigits(String(count), locale)} ${LAND_UNITS[unit][locale]}`
    })
    .join(" = ")
}

/**
 * An area of land in the units it is written in: ropani, aana, paisa and daam,
 * or bigha, kattha and dhur. It is one number of square feet, so changing the
 * units changes only how it is shown.
 */
export function NepaliLandAreaInput(props: NepaliLandAreaInputProps) {
  const {
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    system: controlledSystem,
    defaultSystem = "hills",
    onSystemChange,
    locale = "en",
    required,
    disabled,
    className,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const hintId = React.useId()
  const [internal, setInternal] = React.useState(defaultValue)
  const [internalSystem, setInternalSystem] = React.useState(defaultSystem)
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const firstRef = React.useRef<HTMLInputElement>(null)
  useFormReset(firstRef, () => {
    setInternal(defaultValue)
    setInternalSystem(defaultSystem)
    setDraft(null)
  })

  const system = controlledSystem ?? internalSystem
  const units = LAND_SYSTEMS[system]
  const smallest = units.at(-1)!
  const given = "value" in props ? value : internal
  const area =
    given != null && Number.isFinite(given) && given >= 0 ? given : undefined

  function getFields(): Draft {
    if (draft && draft.area === area && smallest in draft.parts) return draft
    const parts = splitLandArea(area ?? 0, system)
    return {
      area,
      parts,
      // Nothing is an empty field with a grey 0, which is easier to type in.
      texts: Object.fromEntries(
        units.map((unit) => [unit, parts[unit] ? String(parts[unit]) : ""])
      ),
      rest: (area ?? 0) - joinLandArea(parts),
    }
  }
  const fields = getFields()

  function handleChange(unit: LandUnit, input: HTMLInputElement) {
    const typed = input.value
    const digits = cleanAmount(typed)
    const isAmount =
      digits !== null &&
      digits.split(".")[0].length <= MAX_DIGITS &&
      (unit === smallest || !digits.includes("."))
    if (!isAmount) {
      putBack(input, toScript(fields.texts[unit]!, locale))
      return
    }

    // The digits may change script. Keep the caret where it was.
    const after = typed.length - (input.selectionStart ?? typed.length)
    input.value = toScript(digits, locale)
    const at = Math.max(0, digits.length - after)
    input.setSelectionRange(at, at)

    const parts = { ...fields.parts, [unit]: Number(digits) }
    const texts = { ...fields.texts, [unit]: digits }
    const rest = unit === smallest ? 0 : fields.rest
    const next = Object.values(texts).some(Boolean)
      ? Math.max(0, Number((joinLandArea(parts) + rest).toFixed(8)))
      : undefined
    setDraft({ area: next, parts, texts, rest })
    if (next !== area) {
      setInternal(next)
      onValueChange?.(next)
    }
  }

  function changeSystem(next: LandSystem) {
    if (next === system) return
    setDraft(null)
    setInternalSystem(next)
    onSystemChange?.(next)
  }

  return (
    <div
      lang={locale}
      data-slot="land-area-input"
      className={cn("flex w-full flex-col gap-2.5", className)}
    >
      <div
        role="group"
        aria-label={text.systems}
        data-slot="land-area-systems"
        className="relative grid w-fit grid-cols-2 rounded-lg bg-muted p-1"
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-background shadow-xs transition-transform duration-200 ease-out motion-reduce:transition-none",
            system === "terai" && "translate-x-full"
          )}
        />
        {SYSTEMS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === system}
            disabled={disabled}
            onClick={() => changeSystem(option)}
            className={cn(
              "relative h-8 rounded-md px-4 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 pointer-coarse:h-11",
              option === system
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {text[option]}
          </button>
        ))}
      </div>
      <InputGroup
        aria-label={ariaLabel ?? text.group}
        className="h-auto items-stretch overflow-hidden"
      >
        {units.map((unit, i) => (
          <label
            key={i}
            className="min-w-0 flex-1 cursor-text border-input pt-2 transition-colors not-first:border-l focus-within:bg-accent/60"
          >
            <span className="block px-2.5 text-xs leading-normal text-muted-foreground first-letter:uppercase sm:px-3">
              {LAND_UNITS[unit][locale]}
            </span>
            <InputGroupInput
              ref={i === 0 ? firstRef : undefined}
              id={i === 0 ? id : undefined}
              inputMode={unit === smallest ? "decimal" : "numeric"}
              autoComplete="off"
              className="h-9 px-2.5 pt-0 pb-1.5 text-lg font-medium tabular-nums sm:px-3 md:text-lg"
              placeholder={toScript("0", locale)}
              // Any one of the fields is enough.
              required={required && i === 0 && area === undefined}
              disabled={disabled}
              aria-invalid={ariaInvalid}
              aria-describedby={cn(hintId, ariaDescribedby)}
              value={toScript(fields.texts[unit]!, locale)}
              onChange={(event) => handleChange(unit, event.currentTarget)}
              // Shows the area anew, with 20 aana as 1 ropani and 4 aana.
              onBlur={() => setDraft(null)}
            />
          </label>
        ))}
      </InputGroup>
      <div className="space-y-0.5 text-sm">
        <p
          role="status"
          data-slot="land-area-result"
          className={cn(
            "flex flex-wrap gap-x-4 font-medium tabular-nums",
            area === undefined && "text-muted-foreground"
          )}
        >
          <span>{formatSquareFeet(area ?? 0, locale)}</span>{" "}
          <span>{formatSquareMetres(area ?? 0, locale)}</span>
        </p>
        <p id={hintId} data-slot="land-area-hint" className="text-muted-foreground">
          {describeUnits(system, locale)}
        </p>
      </div>
      {name && (
        <input type="hidden" name={name} value={area ?? ""} disabled={disabled} />
      )}
    </div>
  )
}
