import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"

import { define } from "../base"
import { DayField } from "../day-field"

class WheelPicker extends DayField {
  protected view(value: string, label?: string) {
    return <NepaliWheelPicker {...this.day(value, label)} />
  }
}

define("nui-wheel-picker", WheelPicker)
