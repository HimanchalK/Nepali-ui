import { NepaliMapPicker } from "@/registry/nepali/ui/nepali-map-picker"

import { addressText, readAddress } from "../address"
import { define } from "../base"
import { Field } from "../field"
import { bad } from "../json"

class MapPicker extends Field {
  protected messages: [string, string] = ["Please choose a district.", "जिल्ला छान्नुहोस्"]

  constructor() {
    super()
    // Preact writes `tabIndex` on a path of a drawing as it is spelled, where only
    // `tabindex` counts, so no key would reach the map.
    const spell = () => {
      for (const path of this.root.querySelectorAll("path")) {
        const index = path.getAttribute("tabIndex")
        if (index !== null && path.getAttribute("tabindex") !== index) path.setAttribute("tabindex", index)
      }
    }
    new MutationObserver(spell).observe(this.root, { subtree: true, childList: true, attributeFilter: ["tabIndex"] })
  }
  protected read(text: string) {
    const address = readAddress(text)
    if (!address) bad(this)
    return address ? addressText(address) : text
  }
  protected complete(value: string) {
    return Boolean(readAddress(value)?.district)
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliMapPicker
        {...this.common}
        value={readAddress(value) ?? {}}
        aria-label={label}
        onValueChange={(address) => this.picked(addressText(address))}
      />
    )
  }
}

define("nui-map-picker", MapPicker)
