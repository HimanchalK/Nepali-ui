import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"

import { define } from "../base"
import { Field } from "../field"

class CodeInput extends Field {
  static observedAttributes = [...Field.observedAttributes, "length"]
  protected typed = true
  protected messages: [string, string] = ["Please enter the code.", "कोड लेख्नुहोस्"]

  protected read(text: string) {
    const digits = fromDevanagariDigits(text.trim())
    return /^\d+$/.test(digits) ? digits : text
  }
  protected readable(value: string) {
    return /^\d+$/.test(value)
  }
  protected onTyping() {
    super.onTyping()
    // Preact leaves in the box what the component refused, such as a letter.
    const input = this.root.querySelector("input")
    if (input && this.readable(this.value || "0") && input.value !== this.value) input.value = this.value
  }
  protected view(value: string, label?: string) {
    const length = Number(this.getAttribute("length"))
    return (
      <NepaliCodeInput
        {...this.common}
        length={Number.isInteger(length) && length > 0 && length <= 12 ? length : undefined}
        value={this.readable(value) ? value : ""}
        aria-label={label}
        onValueChange={(code) => this.picked(code)}
      />
    )
  }
}

define("nui-code-input", CodeInput)
