import { readDate } from "@/registry/nepali/lib/nepali-relative-time"
import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"

import { written } from "../data"
import { define } from "../base"

/** Only the words that count, in the page's own font, to go in a sentence. */
define(
  "nui-countdown",
  written({
    attributes: ["until"],
    view: ({ get, locale }) =>
      readDate(get("until")) ? <NepaliCountdown until={get("until")} locale={locale} lang={locale} /> : get("until"),
  })
)
