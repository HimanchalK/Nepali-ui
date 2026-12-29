import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"

import { webLink } from "../data"
import { shown } from "../shown"
import { define } from "../base"

define(
  "nui-avatar",
  shown({
    attributes: ["name", "src"],
    view: ({ get }) => <NepaliAvatar name={get("name")} src={webLink(get("src") || null)} />,
  })
)
