"use client"

// <nui-date-field> for React 18 and 19. React 18 gives a tag no properties and no
// events, so both are set here by hand, in the same way for both versions.
import * as React from "react"

import "./date-field.js"
import type { NuiDateField } from "./index"

export type { NuiDateField }

export interface NepaliDateFieldProps {
  /** The day as text: "2026-04-14", or "2083-01-01" with `valueCalendar="bs"`. "" for none. */
  value?: string | null
  /** What an uncontrolled field starts with, and returns to on reset. */
  defaultValue?: string
  /** The new day as text, or "" when there is none, or it can't be read. */
  onValueChange?: (value: string) => void
  /** What `value`, `min` and `max` are written in, and what a form sends. AD by default. */
  valueCalendar?: "ad" | "bs"
  /** The first and last day that can be chosen, or "today". */
  min?: string
  max?: string
  locale?: "en" | "ne"
  name?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  id?: string
  className?: string
  style?: React.CSSProperties
  onFocus?: React.FocusEventHandler<NuiDateField>
  onBlur?: React.FocusEventHandler<NuiDateField>
  "aria-label"?: string
  "aria-labelledby"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean | "true" | "false"
}

// On a server there is nothing to lay out, and React 18 would warn.
const useLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

/** A light date field for the Nepali calendar: typed or picked, in BS. */
export const NepaliDateField = React.forwardRef<NuiDateField, NepaliDateFieldProps>(
  function NepaliDateField(props, ref) {
    const { id, className, style, onFocus, onBlur, onValueChange } = props
    const isControlled = "value" in props
    const value = props.value ?? ""
    const field = React.useRef<NuiDateField>(null)
    React.useImperativeHandle(ref, () => field.current!, [])
    // Drawn again after each choice, so that a parent that does not take it gets
    // its own value back, as on an input.
    const [, redraw] = React.useReducer((count: number) => count + 1, 0)

    /** The value given, where the field writes it in another way: "2083/1/1". */
    const tidied = React.useRef<string | null>(null)

    useLayoutEffect(() => {
      const el = field.current!
      const given: Record<string, string | boolean | undefined> = {
        "value-calendar": props.valueCalendar,
        min: props.min,
        max: props.max,
        locale: props.locale,
        name: props.name,
        placeholder: props.placeholder,
        required: props.required,
        disabled: props.disabled,
        "aria-label": props["aria-label"],
        "aria-labelledby": props["aria-labelledby"],
        "aria-describedby": props["aria-describedby"],
        "aria-invalid": props["aria-invalid"] === undefined ? undefined : String(props["aria-invalid"]),
        // Also what a reset of the form returns to.
        value: isControlled ? value : props.defaultValue,
      }
      for (const [name, text] of Object.entries(given)) {
        if (text === undefined || text === false) el.removeAttribute(name)
        else if (el.getAttribute(name) !== String(text === true ? "" : text)) el.setAttribute(name, text === true ? "" : String(text))
      }
      // Writing it again would clear half a date that is being typed.
      if (isControlled && value !== el.value && value !== tidied.current) {
        el.value = value
        if (el.value !== value) tidied.current = value
      }
    })

    const latest = React.useRef(onValueChange)
    useLayoutEffect(() => {
      latest.current = onValueChange
    })
    React.useEffect(() => {
      const el = field.current!
      const changed = () => {
        tidied.current = null
        latest.current?.(el.value)
        redraw()
      }
      el.addEventListener("input", changed)
      return () => el.removeEventListener("input", changed)
    }, [])

    return React.createElement("nui-date-field", {
      ref: field,
      id,
      // React 18 writes `className` on a tag as it is.
      class: className,
      style,
      onFocus,
      onBlur,
    })
  }
)
