import { NepaliAmount } from "@/registry/nepali/ui/nepali-display"

import { number, shown } from "../data"
import { define } from "../field"

define(
  "nui-amount",
  shown({
    attributes: ["value"],
    inPage: true,
    view: ({ get, locale }) => (
      <NepaliAmount value={number(get("value"))} locale={locale} lang={locale} fallback={get("value")} />
    ),
  })
)
