import { NepaliDataMap } from "@/registry/nepali/ui/nepali-data-map"

import { isObject, number } from "../data"
import { shown } from "../shown"
import { define } from "../base"

function valuesOf(data: unknown) {
  if (data == null) return {}
  if (!isObject(data)) throw new Error("`values` is not an object of places and numbers")
  return Object.fromEntries(Object.entries(data).map(([place, value]) => [place, number(value)]))
}

define(
  "nui-data-map",
  shown({
    data: ["values"],
    attributes: ["caption", "level"],
    view: ({ data, get, locale }) => (
      <NepaliDataMap
        values={valuesOf(data.values)}
        level={get("level") === "province" ? "province" : "district"}
        caption={get("caption")}
        locale={locale}
      />
    ),
  })
)
