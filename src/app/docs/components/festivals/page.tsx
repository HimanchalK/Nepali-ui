import Link from "next/link"

import { DayInfoDemo } from "@/components/docs/demos/day-info"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/festivals")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/festivals"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCalendar } from "@/components/ui/nepali-calendar"
import { NepaliDayNotes } from "@/components/ui/nepali-day-notes"
import { festivalInfo } from "@/lib/nepali-festivals"

const [date, setDate] = React.useState<Date>()

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  dayInfo={festivalInfo}
  footer={<NepaliDayNotes date={date} dayInfo={festivalInfo} />}
/>`}>
<DayInfoDemo show="festivals" />
</Example>
<Text>A dot marks the day of a festival. Choose the day for its name.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-festivals" />
<Text>It has the festivals of 2083. Those of 2084 are added once its almanac is published, and until then <code>getFestivals(2084).isPublished</code> is false.</Text>
            </>
          ),
        },
        {
          title: "With tithi and holidays",
          content: (
            <>
<Example code={`import { joinDays } from "@/lib/nepali-day-info"
import { festivalInfo } from "@/lib/nepali-festivals"
import { holidayInfo } from "@/lib/nepali-holidays"
import { tithiInfo } from "@/lib/nepali-tithi"

const dayInfo = joinDays(holidayInfo(), festivalInfo, tithiInfo)

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  dayInfo={dayInfo}
  footer={<NepaliDayNotes date={date} dayInfo={dayInfo} />}
/>`}>
<DayInfoDemo show="all" />
</Example>
<Text>Each one is its own item, so you only add what you need. A festival with the same name as a holiday that is shown, such as Chhath, is not said twice.</Text>
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<PropsTable label="Functions" rows={[
            ["festivalInfo", "dayInfo", "Pass it to the calendars and pickers as it is."],
            ["festivalEvents", "(years, options?) => events", <>For the <Link href="/docs/components/event-calendar">event calendar</Link> and <Link href="/docs/components/upcoming-days">upcoming days</Link>. With <code>besides: holidays</code> it leaves out what those name already.</>],
            ["getFestivals", "(year) => { isPublished, festivals }", "The list itself, with a Date, the names, and the holiday a festival falls in."],
          ]}
        />
<Text>The dot takes the colour <code>--festival</code> of your theme, if you set one.</Text>
            </>
          ),
        },
        {
          title: "How the days are known",
          content: (
            <>
<Text>They are copied by hand from the official Panchangam, not worked out from the tithi. The rules differ by festival, and the committee decides in doubtful years. Hours for rituals and wedding dates are left out on purpose. See <Link href="/docs/sources#festivals">the sources</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
