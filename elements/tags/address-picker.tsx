import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"

import { define, Field } from "../field"

const PARTS = ["province", "district", "municipality", "ward"] as const

/** The ids in the JSON of an address, or null if the text is none. */
function readAddress(text: string): NepaliAddress | null {
  try {
    const data = JSON.parse(text || "{}")
    // What PHP writes for no address: "null" or "[]".
    if (data === null || (Array.isArray(data) && !data.length)) return {}
    if (typeof data !== "object" || Array.isArray(data)) return null
    const address: NepaliAddress = {}
    for (const part of PARTS) {
      // Ids may come back from a form as text.
      const id = Number(data[part])
      if (Number.isInteger(id) && id > 0) address[part] = id
    }
    return address
  } catch {
    return null
  }
}

/** "" for an address with nothing chosen. */
const addressText = (address: NepaliAddress) =>
  Object.keys(address).length ? JSON.stringify(address) : ""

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
