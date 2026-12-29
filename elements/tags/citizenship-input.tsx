import type { NepaliCitizenship } from "@/registry/nepali/lib/nepali-citizenship"
import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"

import { dayOf } from "../day"
import { define } from "../base"
import { Field } from "../field"
import { bad, readObject, toJSON } from "../json"

const PARTS = ["number", "district", "type"] as const

/** A certificate from its JSON, or null if the text is none. */
function readCertificate(text: string): NepaliCitizenship | null {
  const data = readObject(text)
  if (!data) return null
  const certificate: Record<string, unknown> = {}
  for (const part of PARTS) {
    if (!data[part]) continue
    if (typeof data[part] !== "string") return null
    certificate[part] = data[part]
  }
  if (data.issuedOn) {
    certificate.issuedOn = typeof data.issuedOn === "string" ? dayOf(data.issuedOn) : undefined
    if (!certificate.issuedOn) return null
  }
  return certificate as NepaliCitizenship
}

const certificateText = ({ number, district, issuedOn, type }: NepaliCitizenship) =>
  toJSON({ number, district, issuedOn: toDateText(issuedOn), type })

class CitizenshipInput extends Field {
  protected typed = true
  protected labels = "fieldset"
  protected messages: [string, string] = ["Please fill in the whole certificate.", "प्रमाणपत्रको सबै विवरण भर्नुहोस्"]

  protected read(text: string) {
    const certificate = readCertificate(text)
    if (!certificate) bad(this)
    return certificate ? certificateText(certificate) : text
  }
  protected readable(value: string) {
    return Boolean(readCertificate(value))
  }
  protected complete(value: string) {
    const { number, district, issuedOn, type } = readCertificate(value) ?? {}
    return Boolean(number && district && issuedOn && type)
  }
  protected view(value: string) {
    return (
      <NepaliCitizenshipInput
        {...this.common}
        value={readCertificate(value) ?? {}}
        onValueChange={(certificate) => this.picked(certificateText(certificate))}
      />
    )
  }
}

define("nui-citizenship-input", CitizenshipInput)
