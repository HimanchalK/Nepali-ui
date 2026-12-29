import { NepaliUpcomingDays } from "@/registry/nepali/ui/nepali-upcoming-days"

import { shown } from "../shown"
import { cleanEvents } from "../events"
import { define } from "../base"

define(
  "nui-upcoming-days",
  shown({
    data: ["events"],
    view: ({ data, locale }) => <NepaliUpcomingDays events={cleanEvents(data.events)} locale={locale} />,
  })
)
