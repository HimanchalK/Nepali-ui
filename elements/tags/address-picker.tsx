import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"

import { addressText, readAddress } from "../address"
import { define } from "../base"
import { Field } from "../field"

class AddressPicker extends Field {
  protected messages: [string, string] = ["Please choose the whole address.", "पूरा ठेगाना छान्नुहोस्"]

  protected read(text: string) {
    const address = readAddress(text)
    return address ? addressText(address) : text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliAddressPicker
        {...this.common}
        value={readAddress(value) ?? {}}
        aria-label={label}
        onValueChange={(address) => this.picked(addressText(address))}
      />
    )
  }

  protected complete(value: string) {
    // Every list must have a choice, as in the component.
    const lists = Array.from(this.root.querySelectorAll("select"))
    return lists.length ? lists.every((list) => list.value) : Boolean(value)
  }
}

define("nui-address-picker", AddressPicker)
