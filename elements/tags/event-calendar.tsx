import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

import { shown } from "../data"
import { cleanEvents } from "../events"
import { define } from "../field"

define(
  "nui-event-calendar",
  shown({
    data: ["events"],
    view: ({ data, locale }) => <NepaliEventCalendar events={cleanEvents(data.events)} locale={locale} />,
  })
)
