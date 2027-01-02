import Link from "next/link"

import { DateOfBirthDemo, DatePickerDemo, LimitsDemo, NepaliDemo, RangeDemo, ShortcutsDemo, TimeDemo } from "@/components/docs/demos/date-picker"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/date-picker")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/date-picker"
      install="nepali-date-picker"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />`}>
<DatePickerDemo />
</Example>
<Text>Dates from 2084 BS are worked out ahead, and <Link href="/docs/sources#dates">may move by a day</Link> once the official calendar is out.</Text>
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Range</Heading>
<Example code={`import type { DateRange } from "react-day-picker"
import { NepaliDateRangePicker } from "@/components/ui/nepali-date-picker"

const [range, setRange] = React.useState<DateRange>()

<NepaliDateRangePicker value={range} onValueChange={setRange} />`}>
<RangeDemo />
</Example>
<Heading>Range shortcuts</Heading>
<Text>For reports. <code>shortcuts</code> offers this month, the last 30 days and this fiscal year, all in BS. Days that are <code>disabled</code> are left off, so here “this month” ends today.</Text>
<Example code={`<NepaliDateRangePicker
  shortcuts
  disabled={(date) => date > new Date()}
/>`}>
<ShortcutsDemo />
</Example>
<Text>Or list the ones you want: <code>today</code>, <code>yesterday</code>, <code>last-7-days</code>, <code>last-30-days</code>, <code>this-month</code>, <code>last-month</code>, <code>this-fiscal-year</code>, <code>last-fiscal-year</code>, and your own.</Text>
<CodeBlock code={`const TERM = {
  label: "First term",
  range: () => ({ from: parseBSDate("2083-01-05")!, to: parseBSDate("2083-04-30")! }),
}

<NepaliDateRangePicker shortcuts={["last-month", "last-fiscal-year", TERM]} />`} />
<Heading>Date of birth</Heading>
<Text>Use dropdowns to jump to a month and year. The list of years goes to 2100 BS, so end it with <code>endMonth</code>.</Text>
<Example code={`<Field>
  <FieldLabel htmlFor="date-of-birth">Date of birth</FieldLabel>
  <NepaliDatePicker
    id="date-of-birth"
    captionLayout="dropdown"
    disabled={(date) => date > new Date()}
    endMonth={new Date(2027, 11, 31)}
  />
</Field>`}>
<DateOfBirthDemo />
</Example>
<Text>When the limit is today, give <code>disabled</code> a function, as here, and <code>endMonth</code> a fixed date a little later. The object <code>{"{ after: new Date() }"}</code> or <code>{"endMonth={new Date()}"}</code> reads the clock while the page is prerendered, which stops <code>next build</code> when <code>cacheComponents</code> is on, as in new Next.js projects.</Text>
<Heading>In Nepali</Heading>
<Example fixed code={`<NepaliDatePicker locale="ne" captionLayout="dropdown" />`}>
<NepaliDemo />
</Example>
<Heading>Limits</Heading>
<Text>Any DayPicker matcher works with <code>disabled</code>. This one allows 2083 BS, except Saturdays.</Text>
<Example code={`const start = convertBSToAD({ year: 2083, month: 0, day: 1 })!
const end = convertBSToAD({ year: 2083, month: 11, day: 30 })!

<NepaliDatePicker
  startMonth={start}
  endMonth={end}
  disabled={[{ before: start }, { after: end }, { dayOfWeek: [6] }]}
/>`}>
<LimitsDemo />
</Example>
<Heading>Save the Nepali date</Heading>
<Text>A form and <code>onValueChange</code> give the AD date as text, which a database can sort and count with. If yours keeps dates in BS, ask for that:</Text>
<CodeBlock code={`<NepaliDatePicker name="date" valueCalendar="bs" /> // sends "2083-01-01"`} />
<Text>The <code>Date</code> is the same for both. More in <Link href="/docs/forms#dates-in-bs">forms</Link>.</Text>
<Heading>With a time</Heading>
<Example code={`<NepaliDatePicker />
<Input type="time" defaultValue="10:30" />`}>
<TimeDemo />
</Example>
<Heading>Today in Nepal</Heading>
<Text>“Today” follows the visitor&apos;s clock. Set <code>timeZone</code> to always use Nepal&apos;s.</Text>
<CodeBlock code={`<NepaliDatePicker timeZone="Asia/Kathmandu" />`} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Both pickers take these. All other props, such as <code>disabled</code>, <code>captionLayout</code> or <code>numberOfMonths</code>, go to the calendar. <code>{"disabled={true}"}</code> also disables the button.</Text>
<PropsTable label="NepaliDatePicker, NepaliDateRangePicker props" rows={[
            [
              "value",
              "Date | DateRange",
              "Controls the picker. Pass undefined for no date.",
            ],
            [
              "defaultValue",
              "Date | DateRange",
              "Initial value when not controlled.",
            ],
            [
              "onValueChange",
              "(value?, text?) => void",
              "Called on every change, and with undefined when cleared. The text is the date as \"2024-04-27\", or { from, to }. Save the text.",
            ],
            [
              "locale",
              '"en" | "ne"',
              "Language and digits. Defaults to English.",
            ],
            [
              "dateFormat",
              "string",
              'date-fns tokens for the button text, shown in BS. Defaults to "PPP" ("LLL dd, y" for ranges).',
            ],
            [
              "shortcuts",
              "boolean | (preset | { label, range })[]",
              "NepaliDateRangePicker only: ranges to choose with one click.",
            ],
            ["placeholder", "string", "Button text when there is no date."],
            ["className", "string", "Classes for the button."],
            ["id", "string", "Id of the button, for a label."],
            [
              "name",
              "string",
              'Sends the date in a form, as "2024-04-27". A range sends name-from and name-to.',
            ],
            [
              "valueCalendar",
              '"ad" | "bs"',
              'The calendar of that text, in a form and in onValueChange. "bs" makes it "2081-01-15". Defaults to "ad".',
            ],
            [
              "required",
              "boolean",
              'Stops a form from submitting without a date, and removes the "Clear" button.',
            ],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
