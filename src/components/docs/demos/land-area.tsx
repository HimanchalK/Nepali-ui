"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliLandAreaInput } from "@/registry/nepali/ui/nepali-land-area-input"

export function LandAreaDemo() {
  const { locale, say } = useLanguage()
  // 2 ropani, 4 aana, 1 paisa and 3 daam.
  const [area, setArea] = React.useState<number | undefined>(12470.734375)
  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="land-area">{say("Land area")}</FieldLabel>
      <NepaliLandAreaInput
        id="land-area"
        locale={locale}
        value={area}
        onValueChange={setArea}
      />
    </Field>
  )
}
