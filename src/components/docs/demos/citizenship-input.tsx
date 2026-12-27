"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import {
  getCitizenshipDistrict,
  type NepaliCitizenship,
} from "@/registry/nepali/lib/nepali-citizenship"
import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"

/** Shows below the fields what your code gets. */
export function CitizenshipDemo() {
  const { locale } = useLanguage()
  const [certificate, setCertificate] = React.useState<NepaliCitizenship>({})
  const { number, district, issuedOn, type } = certificate
  const place = getCitizenshipDistrict(district)
  const lines = [
    number && `number: "${number}"`,
    place && `district: "${place.value}" // ${place.name.en}`,
    issuedOn && `issuedOn: Date // ${formatBSDate(issuedOn, "yyyy-MM-dd")} BS`,
    type && `type: "${type}"`,
  ].filter(Boolean)
  return (
    <div className="w-full space-y-5">
      <NepaliCitizenshipInput
        value={certificate}
        onValueChange={setCertificate}
        locale={locale}
      />
      <pre
        translate="no"
        className="overflow-x-auto rounded-lg bg-muted px-3.5 py-3 font-mono text-[0.8125rem] leading-relaxed"
      >
        {lines.length ? `{\n${lines.map((line) => `  ${line}`).join("\n")}\n}` : "{}"}
      </pre>
    </div>
  )
}
