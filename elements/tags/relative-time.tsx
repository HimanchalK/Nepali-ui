import { NepaliRelativeTime } from "@/registry/nepali/ui/nepali-relative-time"

import { written } from "../data"
import { define } from "../base"

define(
  "nui-relative-time",
  written({
    attributes: ["value"],
    view: ({ get, locale }) => (
      <NepaliRelativeTime value={get("value")} locale={locale} lang={locale} fallback={get("value")} />
    ),
  })
)
