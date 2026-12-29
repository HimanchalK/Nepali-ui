import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"

import { addressText, readAddress } from "../address"
import { define, Field } from "../field"

class AddressPicker extends Field {
  protected read(text: string) {
    const address = readAddress(text)
    return address ? addressText(address) : text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliAddressPicker
        value={readAddress(value) ?? {}}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-label={label}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(address) => this.picked(addressText(address))}
      />
    )
  }

  protected problem(value: string) {
    if (!this.required) return undefined
    // Every list must have a choice, as in the component.
    const lists = Array.from(this.root.querySelectorAll("select"))
    if (lists.length ? lists.every((list) => list.value) : value) return undefined
    const message = this.locale === "ne" ? "पूरा ठेगाना छान्नुहोस्" : "Please choose the whole address."
    return { flags: { valueMissing: true }, message }
  }
}

define("nui-address-picker", AddressPicker)
