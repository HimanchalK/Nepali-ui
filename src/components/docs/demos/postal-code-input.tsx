"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliPostalCodeInput } from "@/registry/nepali/ui/nepali-postal-code-input"

export function PostalCodeDemo() {
  const { locale, say } = useLanguage()
  const [address, setAddress] = React.useState<NepaliAddress>({
    province: 3,
    district: 27,
    municipality: 307,
  })
  return (
    <div className="w-full max-w-lg space-y-4">
      <NepaliAddressPicker locale={locale} value={address} onValueChange={setAddress} />
      <Field>
        <FieldLabel htmlFor="postal-code">{say("Postal code")}</FieldLabel>
        <NepaliPostalCodeInput
          id="postal-code"
          locale={locale}
          value={address}
          onValueChange={setAddress}
        />
      </Field>
    </div>
  )
}

export function PostalCodeOnlyDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="postal-code-only">{say("Postal code")}</FieldLabel>
      <NepaliPostalCodeInput id="postal-code-only" ward showPlace locale={locale} />
    </Field>
  )
}
