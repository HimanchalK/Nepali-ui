import { NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"

import { define, Field } from "../field"
import { bad } from "../json"
import { rangeText, readRange } from "../range"

class DateRangePicker extends Field {
  protected messages: [string, string] = ["Please pick the dates.", "मिति छान्नुहोस्"]

  protected read(text: string) {
    const range = readRange(text)
    if (!range) bad(this)
    return range ? rangeText(range) : text
  }
  protected complete(value: string) {
    const range = readRange(value)
    return Boolean(range?.from && range.to)
  }
  protected view(value: string, label?: string) {
    const range = readRange(value)
    return (
      <NepaliDateRangePicker
        {...this.common}
        value={range?.from ? { from: range.from, to: range.to } : undefined}
        aria-label={label}
        onValueChange={(next) => this.picked(rangeText(next))}
      />
    )
  }
}

define("nui-date-range-picker", DateRangePicker)
