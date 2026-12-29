import { parseAmount } from "@/registry/nepali/lib/nepali-amount"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"

import { define, Field } from "../field"

class AmountInput extends Field {
  protected typed = true

  protected read(text: string) {
    return String(parseAmount(text) ?? text)
  }

  protected view(value: string) {
    return (
      <NepaliAmountInput
        value={parseAmount(value)}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(amount) => this.picked(String(amount ?? ""))}
      />
    )
  }

  protected onTyping() {
    // A given text that was no amount gives way to what is typed over it.
    if (this.value && parseAmount(this.value) === null) this.picked("")
  }

  protected problem(value: string) {
    if (!this.required || value) return undefined
    const message = this.locale === "ne" ? "रकम लेख्नुहोस्" : "Please enter an amount."
    return { flags: { valueMissing: true }, message }
  }
}

define("nui-amount-input", AmountInput)
