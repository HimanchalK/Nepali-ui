import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"

import { dayOf } from "../day"
import { define } from "../base"
import { Field } from "../field"

class DateInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter a date.", "मिति लेख्नुहोस्"]

  protected read(text: string) {
    return toDateText(dayOf(text)) ?? text
  }
  protected readable(value: string) {
    return Boolean(dayOf(value))
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliDateInput
        {...this.common}
        value={dayOf(value)}
        aria-label={label}
        onValueChange={(_, text) => this.picked(text ?? "")}
      />
    )
  }
}

define("nui-date-input", DateInput)
