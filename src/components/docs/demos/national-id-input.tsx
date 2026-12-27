"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { maskNationalId } from "@/registry/nepali/lib/nepali-national-id"
import { NepaliNationalIdInput } from "@/registry/nepali/ui/nepali-national-id-input"

export function NationalIdDemo() {
  const { locale, say, t } = useLanguage()
  const [nin, setNin] = React.useState<string>()
  const masked = maskNationalId(nin, locale)
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="nin">{say("National Identity Number")}</FieldLabel>
      <NepaliNationalIdInput id="nin" locale={locale} value={nin} onValueChange={setNin} />
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        {nin ? t(`Once saved, show it as ${masked}.`, `सेभ गरेपछि यसरी देखाउनुहोस्: ${masked}`) : t("No complete number yet.", "नम्बर पूरा भएको छैन।")}
      </p>
    </Field>
  )
}
