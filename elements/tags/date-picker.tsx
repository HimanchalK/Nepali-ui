import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"

import { dayOf } from "../day"
import { define } from "../base"
import { Field } from "../field"

class DatePicker extends Field {
  protected messages: [string, string] = ["Please pick a date.", "मिति छान्नुहोस्"]

  protected read(text: string) {
    return toDateText(dayOf(text)) ?? text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliDatePicker
        {...this.common}
        value={dayOf(value)}
        aria-label={label}
        onValueChange={(_, text) => this.picked(text ?? "")}
      />
    )
  }
}

define("nui-date-picker", DatePicker)
