import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

import { shown } from "../shown"
import { cleanEvents } from "../events"
import { define } from "../base"

define(
  "nui-event-calendar",
  shown({
    data: ["events"],
    view: ({ data, locale }) => <NepaliEventCalendar events={cleanEvents(data.events)} locale={locale} />,
  })
)
