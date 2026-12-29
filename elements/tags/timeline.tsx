import { NepaliTimeline } from "@/registry/nepali/ui/nepali-timeline"

import { date, list, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

const clean = (data: unknown) =>
  list(data, "items").map((item, i) => ({
    id: text(item.id) ?? `row-${i}`,
    title: text(item.title),
    date: date(item.date),
    description: text(item.description),
    status: (["current", "upcoming"] as const).find((status) => status === item.status),
  }))

define(
  "nui-timeline",
  shown({
    data: ["items"],
    view: ({ data, locale }) => <NepaliTimeline items={clean(data.items)} locale={locale} />,
  })
)
