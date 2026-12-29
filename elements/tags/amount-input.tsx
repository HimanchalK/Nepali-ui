import { parseAmount } from "@/registry/nepali/lib/nepali-amount"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"

import { define } from "../base"
import { Field } from "../field"

class AmountInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter an amount.", "रकम लेख्नुहोस्"]

  protected read(text: string) {
    return String(parseAmount(text) ?? text)
  }

  protected readable(value: string) {
    return parseAmount(value) !== null
  }

  protected view(value: string) {
    return (
      <NepaliAmountInput
        {...this.common}
        value={parseAmount(value)}
        onValueChange={(amount) => this.picked(String(amount ?? ""))}
      />
    )
  }
}

define("nui-amount-input", AmountInput)
