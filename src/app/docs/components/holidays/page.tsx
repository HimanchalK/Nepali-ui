import Link from "next/link"

import { DayInfoDemo } from "@/components/docs/demos/day-info"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/holidays")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/holidays"
      install="nepali-holidays"
      installNote={
<Text>It has the holidays of 2083, checked on 27 December 2026. Those of 2084 are not published yet: the calendar says so, and <code>getHolidays(2084).isPublished</code> is false. Add the item again to get a newer list.</Text>
      }
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCalendar } from "@/components/ui/nepali-calendar"
import { NepaliDayNotes } from "@/components/ui/nepali-day-notes"
import { holidayInfo } from "@/lib/nepali-holidays"

// Once, outside of the component.
const dayInfo = holidayInfo()

const [date, setDate] = React.useState<Date>()

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  dayInfo={dayInfo}
  footer={<NepaliDayNotes date={date} dayInfo={dayInfo} />}
/>`}>
<DayInfoDemo show="holidays" />
</Example>
<Text>For the next holidays from today, see <Link href="/docs/components/upcoming-days">upcoming days</Link>. The Sundays that government offices have off since April 2026 are not in the Gazette’s list, so they are not marked here.</Text>
            </>
          ),
        },
        {
          title: "Who a holiday is for",
          content: (
            <>
<Text>Some holidays are only for some people. They are left out unless you ask for them, and say who they are for wherever they are shown.</Text>
<CodeBlock code={`holidayInfo() // only what is for everyone
holidayInfo({ audience: ["kathmandu-valley", "hills", "women"] })
holidayInfo({ audience: "all" })`} />
<PropsTable label="Audiences" headings={["Name", "Holidays", "Who"]} rows={[
            ["kathmandu-valley", "Gai Jatra, Indra Jatra…", "Offices in the Kathmandu Valley."],
            ["hills, terai", "Holi", "56 hill and mountain districts, and 21 Terai districts a day later."],
            ["women", "Teej", "Women employees."],
            ["jitiya", "Jitiya", "Women employees who keep it."],
            ["schools", "Basanta Panchami", "Schools and colleges."],
            ["disability", "Day of Persons with Disabilities", "Employees with disabilities."],
            ["newar, gaura, dura, kirat, muslim, sikh", "Festivals of their own", "Those communities, across the country."],
            ["siruwa-districts", "Siruwa Pawani", "Jhapa, Morang, Sunsari, Siraha and Saptari."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Corrections",
          content: (
            <>
<Text>The government adds holidays during the year, sometimes the evening before. Pass what changed, without waiting for a new version:</Text>
<CodeBlock code={`holidayInfo({
  changes: [
    // Announced: only the day is new.
    { id: "eid-al-fitr", from: "2083-11-26" },
    // Not a holiday at your office.
    { id: "christmas", removed: true },
    // One of your own.
    { id: "office-day", name: { en: "Office day", ne: "अफिस दिवस" }, from: "2083-10-05" },
  ],
})`} />
<Text>The date of Eid above is only an example. It has not been announced.</Text>
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<PropsTable label="Holiday functions" rows={[
            ["holidayInfo", "(options?) => dayInfo", "For the calendars and pickers."],
            ["holidayEvents", "(years, options?) => events", <>For the <Link href="/docs/components/event-calendar">event calendar</Link> and <Link href="/docs/components/upcoming-days">upcoming days</Link>. Takes <code>locale</code> too.</>],
            ["getHolidays", "(year, options?) => HolidayList", "The list itself, with isPublished, checked, holidays, and undated for those without a day."],
            ["holidayStatus", "(year, options?) => string", "A line for below a list: when it was checked, and what has no date yet."],
            ["joinDays", "(...sources) => dayInfo", <>Puts holidays, <Link href="/docs/components/festivals">festivals</Link> and <Link href="/docs/components/tithi">tithi</Link> in one calendar.</>],
          ]}
        />
<Text>Holidays that provinces declare for themselves are not in the list. See <Link href="/docs/sources#public-holidays">the sources</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
