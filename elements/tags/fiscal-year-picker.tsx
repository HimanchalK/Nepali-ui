import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"

import { define, Field } from "../field"
import { bad } from "../json"
import { rangeText, readRange } from "../range"

class FiscalYearPicker extends Field {
  protected labels = "button"
  protected messages: [string, string] = ["Please pick a fiscal year.", "आर्थिक वर्ष छान्नुहोस्"]

  protected read(text: string) {
    const range = readRange(text)
    if (!range) bad(this)
    return range ? rangeText(range) : text
  }
  protected complete(value: string) {
    const range = readRange(value)
    return Boolean(range?.from && range.to)
  }
  protected view(value: string) {
    const { from, to } = readRange(value) ?? {}
    return (
      <NepaliFiscalYearPicker
        {...this.common}
        value={from && to ? { from, to } : undefined}
        onValueChange={(period) => this.picked(rangeText(period))}
      />
    )
  }
}

define("nui-fiscal-year-picker", FiscalYearPicker)
