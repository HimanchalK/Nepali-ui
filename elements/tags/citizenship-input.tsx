import type { NepaliCitizenship } from "@/registry/nepali/lib/nepali-citizenship"
import { toDateText, type DateCalendar } from "@/registry/nepali/lib/nepali-date"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"

import { dayOf } from "../day"
import { define } from "../base"
import { Field } from "../field"
import { bad, readObject, toJSON } from "../json"

const PARTS = ["number", "district", "type"] as const

/** A certificate from its JSON, or null if the text is none. */
function readCertificate(text: string, calendar: DateCalendar): NepaliCitizenship | null {
  const data = readObject(text)
  if (!data) return null
  const certificate: Record<string, unknown> = {}
  for (const part of PARTS) {
    if (!data[part]) continue
    if (typeof data[part] !== "string") return null
    certificate[part] = data[part]
  }
  if (data.issuedOn) {
    certificate.issuedOn = typeof data.issuedOn === "string" ? dayOf(data.issuedOn, calendar) : undefined
    if (!certificate.issuedOn) return null
  }
  return certificate as NepaliCitizenship
}

const certificateText = ({ number, district, issuedOn, type }: NepaliCitizenship, calendar: DateCalendar) =>
  toJSON({ number, district, issuedOn: toDateText(issuedOn, calendar), type })

class CitizenshipInput extends Field {
  protected typed = true
  protected labels = "fieldset"
  protected messages: [string, string] = ["Please fill in the whole certificate.", "प्रमाणपत्रको सबै विवरण भर्नुहोस्"]

  protected read(text: string) {
    const certificate = readCertificate(text, this.calendar)
    if (!certificate) bad(this)
    return certificate ? certificateText(certificate, this.calendar) : text
  }
  protected readable(value: string) {
    return Boolean(readCertificate(value, this.calendar))
  }
  protected complete(value: string) {
    const { number, district, issuedOn, type } = readCertificate(value, this.calendar) ?? {}
    return Boolean(number && district && issuedOn && type)
  }
  protected view(value: string) {
    return (
      <NepaliCitizenshipInput
        {...this.common}
        value={readCertificate(value, this.calendar) ?? {}}
        onValueChange={(certificate) => this.picked(certificateText(certificate, this.calendar))}
      />
    )
  }
}

define("nui-citizenship-input", CitizenshipInput)
