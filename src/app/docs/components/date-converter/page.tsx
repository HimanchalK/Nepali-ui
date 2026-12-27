import { ConverterDemo } from "@/components/docs/demos/date-converter"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import { convertBSToAD, getDaysInBSMonth } from "@/registry/nepali/lib/nepali-date"
import { format } from "date-fns"
import Link from "next/link"

export const metadata = docsMetadata("/docs/components/date-converter")

/** 1 Baishakh of ten years, worked out by the library. */
const NEW_YEARS = Array.from({ length: 10 }, (_, i) => {
  const year = 2078 + i
  const days = Array.from({ length: 12 }, (_, month) => getDaysInBSMonth(year, month)!)
  return {
    year,
    starts: format(convertBSToAD({ year, month: 0, day: 1 })!, "EEEE, d MMMM yyyy"),
    days: days.reduce((sum, count) => sum + count, 0),
  }
})

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/date-converter"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Text>Use it here, or add it to your own React project. It knows every day from 1975 to 2100 BS, which is April 1918 to April 2044. The digits of a BS date are enough: <code>20830101</code> becomes <code>2083-01-01</code>.</Text>
<Example code={`import { NepaliDateConverter } from "@/components/ui/nepali-date-converter"

const [date, setDate] = React.useState<Date>()

<NepaliDateConverter
  value={date}
  onValueChange={setDate}
  timeZone="Asia/Kathmandu"
/>`}>
<ConverterDemo />
</Example>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-date-converter" />
            </>
          ),
        },
        {
          title: "Without the component",
          content: (
            <>
<Text>The same conversion as plain functions, for a server or a script. Months count from 0 there, as in any JavaScript <code>Date</code>. They come with the component, or alone as <code>nepali-date</code>. More are under <Link href="/docs/date-functions">date functions</Link>.</Text>
<CodeBlock code={`import { convertADToBS, formatBSDate, parseBSDate } from "@/lib/nepali-date"

parseBSDate("2083-01-01")                       // Date for 14 April 2026
convertADToBS(new Date(2026, 3, 14))            // { year: 2083, month: 0, day: 1 }
formatBSDate(new Date(2026, 3, 14), "PPP", "ne") // "२०८३ वैशाख १"`} />
            </>
          ),
        },
        {
          title: "Nepali New Year in AD",
          content: (
            <>
<Text>A BS year is ahead of AD by 56 years and about eight and a half months, but no formula gives the exact day. Its months have 29 to 32 days, set each year by the official calendar, so a converter has to read them from a table. Ours is compared with the Nepal Gazette for 2080 to 2083, and with Hamro Patro and four packages for other years. The <Link href="/docs/sources#dates">sources</Link> say where they differ.</Text>
<PropsTable
  label="1 Baishakh in AD, by year"
  headings={["BS year", "Days", "1 Baishakh falls on"]}
  rows={NEW_YEARS.map(({ year, starts, days }) => [String(year), String(days), starts])}
/>
<Text>From 2084 BS the dates are worked out ahead, and checked again once the official calendar of each year is published.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliDateConverter props" rows={[
            ["value", "Date", "Controls the converter. Pass undefined for no date."],
            ["defaultValue", "Date", "The date it starts with when not controlled. Without one it starts empty."],
            ["onValueChange", "(date: Date | undefined) => void", "Called on every change, and with undefined while there is no date it can convert."],
            ["timeZone", "string", 'The clock of the “Today” button, such as "Asia/Kathmandu". Without it, that of the visitor.'],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["className", "string", "Classes for the whole converter."],
          ]} />
<Text>The AD side is the browser&apos;s own date field, so the order of day and month there follows the visitor&apos;s settings. The line below always names the month.</Text>
<Text>It is a tool, not a field of a form: it has no <code>name</code>, and sends nothing. In a form, use the <Link href="/docs/components/date-input">date input</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
