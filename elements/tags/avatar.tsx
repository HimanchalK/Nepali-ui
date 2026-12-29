import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"

import { shown, webLink } from "../data"
import { define } from "../field"

define(
  "nui-avatar",
  shown({
    attributes: ["name", "src"],
    view: ({ get }) => <NepaliAvatar name={get("name")} src={webLink(get("src") || null)} />,
  })
)
