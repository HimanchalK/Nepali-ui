import Link from "next/link"

import { UpcomingDaysDemo } from "@/components/docs/demos/day-info"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/upcoming-days")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/upcoming-days"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliUpcomingDays } from "@/components/ui/nepali-upcoming-days"
import { festivalEvents } from "@/lib/nepali-festivals"
import { holidayEvents, holidayStatus } from "@/lib/nepali-holidays"

const holidays = holidayEvents(2083, { locale: "ne" })
const events = [
  ...holidays,
  ...festivalEvents(2083, { locale: "ne", besides: holidays }),
  { id: "picnic", title: "अफिस वनभोज", from: "2027-01-02" },
]

<NepaliUpcomingDays events={events} note={holidayStatus(2083, { locale: "ne" })} />`} en={`import { NepaliUpcomingDays } from "@/components/ui/nepali-upcoming-days"
import { festivalEvents } from "@/lib/nepali-festivals"
import { holidayEvents, holidayStatus } from "@/lib/nepali-holidays"

const holidays = holidayEvents(2083)
const events = [
  ...holidays,
  ...festivalEvents(2083, { besides: holidays }),
  { id: "picnic", title: "Office picnic", from: "2027-01-02" },
]

<NepaliUpcomingDays events={events} note={holidayStatus(2083)} />`}>
<UpcomingDaysDemo />
</Example>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-upcoming-days" />
<Text>The list has no days of its own. Give it <Link href="/docs/components/holidays">holidays</Link>, <Link href="/docs/components/festivals">festivals</Link>, your own events, or all of them. They are the same events as those of the <Link href="/docs/components/event-calendar">event calendar</Link>.</Text>
            </>
          ),
        },
        {
          title: "Long weekends",
          content: (
            <>
<Text>Three or more days off in a row become one row. It takes a holiday on a working day with a weekend beside it: a holiday on a Saturday makes no long weekend. Events with <code>holiday: true</code> count as days off.</Text>
<Text>Saturday and Sunday are the weekend here, as in government offices since April 2026. That began as a way to save fuel and may end. Where only Saturday is off, pass <code>weekend={"{[6]}"}</code>.</Text>
<CodeBlock code={`import { findLongWeekends } from "@/lib/nepali-long-weekends"

findLongWeekends(holidayEvents(2083), { weekend: [6] })
// [{ from, to, days, holidays }]`} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliUpcomingDays props" rows={[
            ["events", "NepaliEvent[]", "Holidays, festivals and events, in any order."],
            ["limit", "number", "How many rows there are at most. 6 by default."],
            ["weekend", "number[]", "Days of the week that are off, 0 for Sunday. [6, 0] by default."],
            ["title", "ReactNode", "The heading. Null for none."],
            ["note", "ReactNode", "Small print below, such as the day the holidays were checked."],
            ["timeZone", "string", 'Whose day it is, such as "Asia/Kathmandu".'],
            ["locale", '"en" | "ne"', "Language of the list. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
