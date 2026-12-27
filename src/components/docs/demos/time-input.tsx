"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliTimeInput } from "@/registry/nepali/ui/nepali-time-input"

export function TimeDemo() {
  const { locale, say } = useLanguage()
  const [time, setTime] = React.useState<string | undefined>("19:30")
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="time">{say("Time")}</FieldLabel>
      <NepaliTimeInput
        id="time"
        locale={locale}
        value={time}
        onValueChange={setTime}
      />
    </Field>
  )
}

export function OfficeHoursDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="office-time">{say("Time")}</FieldLabel>
      <NepaliTimeInput
        id="office-time"
        locale={locale}
        min="10:00"
        max="17:00"
        step={15}
      />
    </Field>
  )
}

export function Clock24Demo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="time-24">{say("Time")}</FieldLabel>
      <NepaliTimeInput
        id="time-24"
        locale={locale}
        clock={24}
        defaultValue="19:30"
      />
    </Field>
  )
}
