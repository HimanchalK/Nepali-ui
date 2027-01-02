import { toDateText } from "@/registry/nepali/lib/nepali-date"

import { dayOf } from "./day"
import { Field } from "./field"

/** A field whose value is a day. */
export abstract class DayField extends Field {
  protected messages: [string, string] = ["Please pick a date.", "मिति छान्नुहोस्"]

  protected read(text: string) {
    return toDateText(dayOf(text, this.calendar), this.calendar) ?? text
  }
  /** The props of its component. */
  protected day(value: string, label?: string) {
    return {
      ...this.common,
      value: dayOf(value, this.calendar),
      valueCalendar: this.calendar,
      "aria-label": label,
      onValueChange: (_: Date | undefined, text = "") => this.picked(text),
    }
  }
}
