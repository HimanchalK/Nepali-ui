import { NepaliLandAreaInput } from "@/registry/nepali/ui/nepali-land-area-input"

import { define } from "../base"
import { Field } from "../field"

/** Square feet, or undefined for text that is no area. */
function readArea(text: string) {
  const area = text.trim() ? Number(text) : NaN
  return Number.isFinite(area) && area >= 0 ? area : undefined
}

class LandAreaInput extends Field {
  protected typed = true
  protected labels = ""
  protected messages: [string, string] = ["Please enter the area.", "क्षेत्रफल लेख्नुहोस्"]

  protected read(text: string) {
    return String(readArea(text) ?? text)
  }
  protected readable(value: string) {
    return readArea(value) !== undefined
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliLandAreaInput
        {...this.common}
        value={readArea(value)}
        aria-label={label}
        onValueChange={(area) => this.picked(String(area ?? ""))}
      />
    )
  }
}

define("nui-land-area-input", LandAreaInput)
