"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliSmsInput } from "@/registry/nepali/ui/nepali-sms-input"

export function SmsDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="sms">{say("Text message")}</FieldLabel>
      <NepaliSmsInput
        id="sms"
        locale={locale}
        defaultValue="“Dashain sale”: 20% off all shoes until Saturday. Visit us at New Road."
      />
    </Field>
  )
}
