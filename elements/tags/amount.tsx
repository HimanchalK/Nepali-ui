import { NepaliAmount } from "@/registry/nepali/ui/nepali-display"

import { number, written } from "../data"
import { define } from "../base"

define(
  "nui-amount",
  written({
    attributes: ["value"],
    view: ({ get, locale }) => (
      <NepaliAmount value={number(get("value"))} locale={locale} lang={locale} fallback={get("value")} />
    ),
  })
)
