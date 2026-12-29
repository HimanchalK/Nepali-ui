"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

const TEXT = {
  en: {
    name: "Receiver’s name",
    phone: "Mobile number",
    landmark: "Tole or landmark",
    landmarkHint: "e.g. behind Ganesh Mandir, blue gate",
    note: "Note for the rider (optional)",
    submit: "Save address",
  },
  ne: {
    name: "सामान बुझ्नेको नाम",
    phone: "मोबाइल नम्बर",
    landmark: "टोल वा चिनिने ठाउँ",
    landmarkHint: "जस्तै गणेश मन्दिर पछाडि, निलो गेट",
    note: "डेलिभरी गर्नेलाई सन्देश (ऐच्छिक)",
    submit: "ठेगाना सुरक्षित गर्नुहोस्",
  },
}

/** Nepali can be typed with English letters where the form is in Nepali. */
function Words({
  locale,
  ...props
}: { locale: "en" | "ne" } & Pick<
  React.ComponentProps<"input">,
  "id" | "name" | "placeholder" | "required"
>) {
  return locale === "ne" ? (
    <NepaliTextInput locale="ne" {...props} />
  ) : (
    <Input {...props} />
  )
}

/**
 * Where to bring a parcel: who, which number, the ward, and the landmark that
 * a rider asks for, as few houses have a number. It is a plain form: pass a
 * server action as `action`, or read `new FormData(form)` in `onSubmit`.
 */
export function NepaliDeliveryForm({
  locale = "en",
  ...props
}: Omit<React.ComponentProps<"form">, "children"> & { locale?: "en" | "ne" }) {
  const id = React.useId()
  const text = TEXT[locale]
  return (
    <form lang={locale} {...props}>
      <FieldGroup>
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-name`}>{text.name}</FieldLabel>
            <Words id={`${id}-name`} name="name" locale={locale} required />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-phone`}>{text.phone}</FieldLabel>
            <NepaliPhoneInput
              id={`${id}-phone`}
              name="phone"
              locale={locale}
              required
            />
          </Field>
        </div>
        <NepaliAddressPicker name="address" locale={locale} search required />
        <Field>
          <FieldLabel htmlFor={`${id}-landmark`}>{text.landmark}</FieldLabel>
          <Words
            id={`${id}-landmark`}
            name="landmark"
            placeholder={text.landmarkHint}
            locale={locale}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-note`}>{text.note}</FieldLabel>
          <Words id={`${id}-note`} name="note" locale={locale} />
        </Field>
        <Button type="submit" className="w-fit">
          {text.submit}
        </Button>
      </FieldGroup>
    </form>
  )
}
