import { NepaliRelativeTime } from "@/registry/nepali/ui/nepali-relative-time"

import { shown } from "../data"
import { define } from "../field"

define(
  "nui-relative-time",
  shown({
    attributes: ["value"],
    inPage: true,
    view: ({ get, locale }) => (
      <NepaliRelativeTime value={get("value")} locale={locale} lang={locale} fallback={get("value")} />
    ),
  })
)
