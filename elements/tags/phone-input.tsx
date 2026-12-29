import { parsePhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

import { define, Field } from "../field"

const readPhone = (text: string) => parsePhone(text, { landline: true })

class PhoneInput extends Field {
  protected typed = true

  protected read(text: string) {
    return readPhone(text) ?? text
  }

  protected view(value: string) {
    return (
      <NepaliPhoneInput
        value={value || undefined}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(phone) => this.picked(phone ?? "")}
      />
    )
  }

  protected onTyping() {
    if (this.value && !readPhone(this.value)) this.picked("")
  }

  protected problem(value: string) {
    if (value) return undefined
    const ne = this.locale === "ne"
    // Half a number is not sent, so it must not pass as no number.
    if (this.text.trim() && !parsePhone(this.text)) {
      const message = ne ? "मान्य मोबाइल नम्बर लेख्नुहोस्" : "Enter a valid Nepali mobile number."
      return { flags: { customError: true }, message }
    }
    if (!this.required) return undefined
    const message = ne ? "फोन नम्बर लेख्नुहोस्" : "Please enter a phone number."
    return { flags: { valueMissing: true }, message }
  }
}

define("nui-phone-input", PhoneInput)
