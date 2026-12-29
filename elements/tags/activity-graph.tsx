import { NepaliActivityGraph } from "@/registry/nepali/ui/nepali-activity-graph"

import { date, list, number, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

const color = (value: unknown) => (typeof value === "string" ? value : undefined)

define(
  "nui-activity-graph",
  shown({
    data: ["days", "legend"],
    attributes: ["aria-label"],
    view: ({ data, get, locale }) => (
      <NepaliActivityGraph
        days={list(data.days, "days").map((day) => ({
          date: date(day.date)!,
          count: number(day.count) ?? 0,
          color: color(day.color),
          label: text(day.label) || undefined,
        }))}
        legend={
          data.legend == null
            ? undefined
            : list(data.legend, "legend").map((entry) => ({
                color: color(entry.color) ?? "",
                label: text(entry.label) ?? "",
              }))
        }
        aria-label={get("aria-label")}
        locale={locale}
      />
    ),
  })
)
