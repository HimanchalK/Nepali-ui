import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import {
  DatesDemo,
  HolidaysDemo,
  OpeningHoursDemo,
  SpansDemo,
} from "@/components/docs/demos/opening-hours"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/opening-hours")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/opening-hours"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliOpeningHours } from "@/components/ui/nepali-opening-hours"

const day = { from: "10:00", to: "17:00" }
const hours = {
  sunday: day,
  monday: day,
  tuesday: day,
  wednesday: day,
  thursday: day,
  friday: { from: "10:00", to: "15:00" },
  saturday: "closed",
} as const

<NepaliOpeningHours hours={hours} />`}>
<OpeningHoursDemo />
</Example>
<Text>Each row is for the next such day, counted from today. The line on top changes by itself when the hour comes.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-opening-hours" />
            </>
          ),
        },
        {
          title: "Breaks, late nights and all day",
          content: (
            <>
<Example code={`const split = [
  { from: "08:00", to: "12:00" },
  { from: "15:00", to: "19:00" },
]
const late = { from: "17:00", to: "02:00" }

<NepaliOpeningHours
  grouped
  hours={{
    sunday: split,
    monday: split,
    tuesday: split,
    wednesday: split,
    thursday: late,
    friday: late,
    saturday: "all-day",
  }}
/>`}>
<SpansDemo />
</Example>
<Text>Times are on a clock of 24 hours. If <code>to</code> is not after <code>from</code>, it is on the next day. With <code>grouped</code>, days that follow each other share a row while their hours are the same.</Text>
<Text>A day that is left out, or has a time that can&apos;t be read, says “Not known”. It does not say “Closed”.</Text>
            </>
          ),
        },
        {
          title: "Seasons and special days",
          content: (
            <>
<Example code={`<NepaliOpeningHours
  hours={hours}
  seasons={[
    // Every year, from Kartik 16 to Magh 15
    { bs: ["07-16", "10-15"], hours: winter, name: "Winter hours" },
  ]}
  specialDays={[
    { bs: "2083-09-17", hours: "closed", reason: "Office picnic" },
  ]}
/>`}>
<DatesDemo />
</Example>
<Text>Write the days under <code>bs</code> or <code>ad</code>, as one day or as the first and the last. Without a year, they come back every year. A season has a whole week of hours. A special day has the hours of a day, and counts more than a season or a holiday.</Text>
<Text>If one of these dates doesn&apos;t exist, every row says “Not known”, so that a mistake is seen before a visitor stands at a shut door.</Text>
            </>
          ),
        },
        {
          title: "Public holidays",
          content: (
            <>
<Example code={`<NepaliOpeningHours hours={hours} holidays />`}>
<HolidaysDemo />
</Example>
<Text>Many shops stay open on public holidays, so this is off until you turn it on. Then every holiday for the whole country is a closed day. For those of a place or a group, pass the options of <Link href="/docs/components/holidays">holidays</Link>, such as <code>{`{ audience: ["kathmandu-valley"] }`}</code>. If you open on a holiday, add it to <code>specialDays</code>.</Text>
<Text>In a year that the list does not cover, the component never says “Open now”. It shows the hours and says that the holidays are not known. A holiday without a date yet is named below the hours, but can&apos;t close a day.</Text>
            </>
          ),
        },
        {
          title: "The time in Nepal",
          content: (
            <>
<Text>Everything follows the clock of Nepal, wherever the visitor is. If their own clock differs, a line below says so, with the time in Nepal.</Text>
<Text>Whether it is open is worked out in the browser, so a page from a cache is never wrong about it. With seasons, special days or holidays, the hours are left out of the server&apos;s HTML too. Their space is kept free. Only a <code>grouped</code> list can get longer, in a week where some days differ.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliOpeningHours props" rows={[
            ["hours", "WeekHours", 'For each day from sunday to saturday: "closed", "all-day", a span or a list of spans.'],
            ["seasons", "OpeningSeason[]", "Parts of the year with other hours. Where two meet, the later one in the list counts."],
            ["specialDays", "SpecialDay[]", "Days that are closed or have other hours, with a reason to show."],
            ["holidays", "boolean | HolidayOptions", "Closed on public holidays. Off by default."],
            ["grouped", "boolean", "Puts days with the same hours in one row."],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["className", "string", "Classes for the whole component."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={`import { getOpeningDays, getOpeningState } from "@/lib/nepali-opening-hours"

const { status, changesAt } = getOpeningState({ hours, holidays: true })
// status is "open", "closed" or "unknown"
// changesAt is a Date, or null if that is not known

getOpeningState({ hours }, new Date("2026-12-28T10:00:00+05:45")).status // "open"

getOpeningDays({ hours, holidays: true }) // today in Nepal, and the six days after it`} />
<Text>They work without React and take the same options as the component. On a server, use them for an answer that is sent at once, and not for a page that is kept.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
