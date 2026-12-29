import { parsePhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

import { define } from "../base"
import { Field } from "../field"

const readPhone = (text: string) => parsePhone(text, { landline: true })

class PhoneInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter a phone number.", "फोन नम्बर लेख्नुहोस्"]

  protected read(text: string) {
    return readPhone(text) ?? text
  }

  protected readable(value: string) {
    return Boolean(readPhone(value))
  }

  protected problem(value: string) {
    // Half a number is not sent, so it must not pass as no number, also before
    // the component says so on leaving the field.
    if (!value && this.text.trim() && !parsePhone(this.text)) {
      const message = this.locale === "ne" ? "मान्य मोबाइल नम्बर लेख्नुहोस्" : "Enter a valid Nepali mobile number."
      return { flags: { customError: true }, message }
    }
    return super.problem(value)
  }

  protected view(value: string) {
    return (
      <NepaliPhoneInput
        {...this.common}
        value={value || undefined}
        onValueChange={(phone) => this.picked(phone ?? "")}
      />
    )
  }
}

define("nui-phone-input", PhoneInput)
