import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"

import { define } from "../base"
import { RangeField, rangeText, readRange } from "../range"

class DateFilter extends RangeField {
  protected view(value: string, label?: string) {
    const range = readRange(value)
    return (
      <NepaliDateFilter
        {...this.common}
        value={range?.from ? { from: range.from, to: range.to } : undefined}
        aria-label={label}
        onValueChange={(next) => this.picked(rangeText(next))}
      />
    )
  }
}

define("nui-date-filter", DateFilter)
