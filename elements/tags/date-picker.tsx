import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"

import { define } from "../base"
import { DayField } from "../day-field"

class DatePicker extends DayField {
  protected view(value: string, label?: string) {
    return <NepaliDatePicker {...this.day(value, label)} />
  }
}

define("nui-date-picker", DatePicker)
