import { NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"

import { define } from "../base"
import { RangeField, rangeText, readRange } from "../range"

class DateRangePicker extends RangeField {
  protected view(value: string, label?: string) {
    const range = readRange(value, this.calendar)
    return (
      <NepaliDateRangePicker
        {...this.common}
        value={range?.from ? { from: range.from, to: range.to } : undefined}
        aria-label={label}
        onValueChange={(next) => this.picked(rangeText(next, this.calendar))}
      />
    )
  }
}

define("nui-date-range-picker", DateRangePicker)
