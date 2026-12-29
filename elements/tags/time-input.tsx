import { formatNepaliTime } from "@/registry/nepali/lib/nepali-time"
import { NepaliTimeInput } from "@/registry/nepali/ui/nepali-time-input"

import { define } from "../base"
import { Field } from "../field"

/** "19:30" for "19:30:00", or "" for text that is no time. */
const readTime = (text: string) => formatNepaliTime(text, "en", { clock: 24 })

class TimeInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter a time.", "समय लेख्नुहोस्"]

  constructor() {
    super()
    // The list closes on a press outside the component. From the document, a press
    // in a shadow root looks like one on the tag, which is outside.
    this.root.addEventListener("pointerdown", (event) => event.stopPropagation())
  }
  protected read(text: string) {
    return readTime(text) || text
  }
  protected readable(value: string) {
    return Boolean(readTime(value))
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliTimeInput
        {...this.common}
        value={readTime(value) || undefined}
        aria-label={label}
        onValueChange={(time) => this.picked(time ?? "")}
      />
    )
  }
}

define("nui-time-input", TimeInput)
