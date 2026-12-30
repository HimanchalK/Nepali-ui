import { parseNationalId } from "@/registry/nepali/lib/nepali-national-id"
import { NepaliNationalIdInput } from "@/registry/nepali/ui/nepali-national-id-input"

import { define } from "../base"
import { Field } from "../field"

class NationalIdInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter the ID number.", "परिचय पत्र नम्बर लेख्नुहोस्।"]

  protected read(text: string) {
    return parseNationalId(text) ?? text
  }
  protected readable(value: string) {
    return Boolean(parseNationalId(value))
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliNationalIdInput
        {...this.common}
        value={parseNationalId(value) ?? undefined}
        aria-label={label}
        onValueChange={(id) => this.picked(id ?? "")}
      />
    )
  }
}

define("nui-national-id-input", NationalIdInput)
