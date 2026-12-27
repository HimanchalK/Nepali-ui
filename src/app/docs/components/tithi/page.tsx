import Link from "next/link"

import { DayInfoDemo, PatroDemo } from "@/components/docs/demos/day-info"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/tithi")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/tithi"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCalendar } from "@/components/ui/nepali-calendar"
import { NepaliDayNotes } from "@/components/ui/nepali-day-notes"
import { tithiInfo } from "@/lib/nepali-tithi"

const [date, setDate] = React.useState<Date>()

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  dayInfo={tithiInfo}
  footer={<NepaliDayNotes date={date} dayInfo={tithiInfo} />}
/>`}>
<DayInfoDemo show="tithi" />
</Example>
<Text>Choose a day for its full name and when it ends. The date pickers take <code>dayInfo</code> too.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-tithi" />
<Text>It works without tables of days, for any year. Add <code>nepali-calendar</code> or <code>nepali-event-calendar</code> if you don’t have one yet.</Text>
            </>
          ),
        },
        {
          title: "In the event calendar",
          content: (
            <>
<Example code={`import { NepaliEventCalendar } from "@/components/ui/nepali-event-calendar"
import { festivalEvents } from "@/lib/nepali-festivals"
import { holidayEvents } from "@/lib/nepali-holidays"
import { tithiInfo } from "@/lib/nepali-tithi"

const holidays = holidayEvents(2083, { locale: "ne" })
const events = [
  ...holidays,
  // Leaves out the names that the holidays have already.
  ...festivalEvents(2083, { locale: "ne", besides: holidays }),
]

<NepaliEventCalendar events={events} dayInfo={tithiInfo} />`} en={`import { NepaliEventCalendar } from "@/components/ui/nepali-event-calendar"
import { festivalEvents } from "@/lib/nepali-festivals"
import { holidayEvents } from "@/lib/nepali-holidays"
import { tithiInfo } from "@/lib/nepali-tithi"

const holidays = holidayEvents(2083)
const events = [
  ...holidays,
  // Leaves out the names that the holidays have already.
  ...festivalEvents(2083, { besides: holidays }),
]

<NepaliEventCalendar events={events} dayInfo={tithiInfo} />`}>
<PatroDemo />
</Example>
            </>
          ),
        },
        {
          title: "The function",
          content: (
            <>
<Text><code>getTithi(date)</code> gives the tithi at sunrise in Kathmandu, which is the one a day is named after. <code>formatTithi(tithi, &quot;ne&quot;)</code> writes “कार्तिक कृष्ण चतुर्दशी”.</Text>
<PropsTable label="What getTithi returns" rows={[
            ["number", "number", "1 to 30. 15 is Purnima and 30 is Aunsi."],
            ["paksha", '"shukla" | "krishna"', "The bright or the dark half of the month."],
            ["month", "number", "The lunar month, 0 for Baishakh. It is not the month of the BS date."],
            ["isAdhik", "boolean", "True in an extra month, as in Jestha 2083."],
            ["endsAt", "Date", "When the next one begins, to within a few minutes."],
            ["isRepeated", "boolean", "The day before or after has the same tithi."],
            ["skipped", "number | undefined", "A tithi that begins and ends between two sunrises, so that no day has its name."],
            ["isClose", "boolean", "It changes within five minutes of sunrise, so a printed patro may differ."],
          ]}
        />
            </>
          ),
        },
        {
          title: "How sure it is",
          content: (
            <>
<Text>The tithi is the same as in the official Panchangam on all 730 days of 2082 and 2083. Calendars in Nepal have to follow the Surya Siddhanta, so this does too. Apps that use modern astronomy differ on about one day in twelve. See <Link href="/docs/sources#tithi">the sources</Link>.</Text>
<Text>Festivals don’t always go by the tithi at sunrise. Laxmi Puja goes by the evening and Shivaratri by midnight. Take their days from <Link href="/docs/components/festivals">the festivals</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
