import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"

import { dayOf } from "../day"
import { define } from "../base"
import { Field } from "../field"

class WheelPicker extends Field {
  protected messages: [string, string] = ["Please pick a date.", "मिति छान्नुहोस्"]

  protected read(text: string) {
    return toDateText(dayOf(text)) ?? text
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliWheelPicker
        {...this.common}
        value={dayOf(value)}
        aria-label={label}
        onValueChange={(_, text) => this.picked(text ?? "")}
      />
    )
  }
}

define("nui-wheel-picker", WheelPicker)
