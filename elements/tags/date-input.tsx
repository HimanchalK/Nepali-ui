import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"

import { dayOf } from "../day"
import { define } from "../base"
import { DayField } from "../day-field"

class DateInput extends DayField {
  protected typed = true
  protected messages: [string, string] = ["Please enter a date.", "मिति लेख्नुहोस्"]

  protected readable(value: string) {
    return Boolean(dayOf(value, this.calendar))
  }
  protected view(value: string, label?: string) {
    return <NepaliDateInput {...this.day(value, label)} />
  }
}

define("nui-date-input", DateInput)
