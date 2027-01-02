import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"

import { define } from "../base"
import { RangeField, rangeText, readRange } from "../range"

class FiscalYearPicker extends RangeField {
  protected labels = "button"
  protected messages: [string, string] = ["Please pick a fiscal year.", "आर्थिक वर्ष छान्नुहोस्"]

  protected view(value: string) {
    const { from, to } = readRange(value, this.calendar) ?? {}
    return (
      <NepaliFiscalYearPicker
        {...this.common}
        value={from && to ? { from, to } : undefined}
        onValueChange={(period) => this.picked(rangeText(period, this.calendar))}
      />
    )
  }
}

define("nui-fiscal-year-picker", FiscalYearPicker)
