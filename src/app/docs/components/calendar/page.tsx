import Link from "next/link"

import { CalendarDemo } from "@/components/docs/demos/calendar"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/calendar")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/calendar"
      install="nepali-calendar"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCalendar } from "@/components/ui/nepali-calendar"

const [date, setDate] = React.useState<Date>()

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  captionLayout="dropdown"
/>`}>
<CalendarDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Takes the props of <a href="https://daypicker.dev">React DayPicker</a>, such as <code>mode</code>, <code>selected</code>, <code>onSelect</code> and <code>classNames</code>, and these:</Text>
<PropsTable label="NepaliCalendar props" rows={[
            [
              "locale",
              '"en" | "ne"',
              "Language and digits. Defaults to English.",
            ],
            [
              "showGregorian",
              "boolean",
              "Shows AD dates in small print. Defaults to true. The pickers take it too.",
            ],
            [
              "showToday",
              "boolean",
              <>The “Today” button below the days. With <code>{'mode="single"'}</code> it picks today, unless that day is disabled. In a range it only goes there. Defaults to true. The pickers take it too.</>,
            ],
            [
              "action",
              "ReactNode",
              "Something of your own beside that button.",
            ],
            [
              "dayInfo",
              "(date, locale) => NepaliDayInfo",
              <>Puts a tithi, holidays or festivals on the days. Needs a <code>mode</code>. The pickers take it too.</>,
            ],
          ]}
        />
            </>
          ),
        },
        {
          title: "Tithi, holidays and festivals",
          content: (
            <>
<Text>The calendar has none of its own, and installs without them. Each is an add-on that you pass to <code>dayInfo</code>: <Link href="/docs/components/tithi">tithi</Link>, <Link href="/docs/components/holidays">holidays</Link> and <Link href="/docs/components/festivals">festivals</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
