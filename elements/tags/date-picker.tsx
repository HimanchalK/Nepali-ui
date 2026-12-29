import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"

import { dayOf } from "../day"
import { define, Field } from "../field"

class DatePicker extends Field {
  protected read(text: string) {
    return toDateText(dayOf(text)) ?? text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliDatePicker
        value={dayOf(value)}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-label={label}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(_, text) => this.picked(text ?? "")}
      />
    )
  }

  protected problem(value: string) {
    if (!this.required || value) return undefined
    const message = this.locale === "ne" ? "मिति छान्नुहोस्" : "Please pick a date."
    return { flags: { valueMissing: true }, message }
  }
}

define("nui-date-picker", DatePicker)
