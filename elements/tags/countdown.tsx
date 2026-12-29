import { readDate } from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"

import { shown } from "../data"
import { define } from "../field"

/** Only the words that count, in the page's own font, to go in a sentence. */
define(
  "nui-countdown",
  shown({
    attributes: ["until"],
    inPage: true,
    view: ({ get, locale }) =>
      readDate(get("until")) ? <NepaliCountdown until={get("until")} locale={locale} lang={locale} /> : get("until"),
  })
)
