"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { DRAWN_PERSON } from "@/lib/drawn-photo"
import { useLanguage } from "@/lib/language"
import { NepaliPhotoInput } from "@/registry/nepali/ui/nepali-photo-input"

const PERSON = new File([DRAWN_PERSON], "person.svg", { type: "image/svg+xml" })

export function PhotoInputDemo() {
  const { locale, say } = useLanguage()
  const [photo, setPhoto] = React.useState<File | undefined>(PERSON)
  return (
    // The drawing opens in the browser. Its room is kept until then.
    <Field className="min-h-[37rem] max-w-xl justify-start sm:min-h-[18.5rem]">
      <FieldLabel htmlFor="photo">{say("Photo")}</FieldLabel>
      <NepaliPhotoInput
        id="photo"
        width={300}
        height={400}
        minKB={20}
        maxKB={50}
        locale={locale}
        value={photo}
        onValueChange={setPhoto}
      />
    </Field>
  )
}

export function SignatureDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-xl">
      <FieldLabel htmlFor="signature">{say("Signature")}</FieldLabel>
      <NepaliPhotoInput
        id="signature"
        width={300}
        height={100}
        maxKB={20}
        locale={locale}
      />
    </Field>
  )
}
