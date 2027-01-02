import { DateFilterDemo } from "@/components/docs/demos/date-filter"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/date-filter")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/date-filter"
      install="nepali-date-filter"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import type { DateRange } from "react-day-picker"
import { NepaliDateFilter } from "@/components/ui/nepali-date-filter"

const [range, setRange] = React.useState<DateRange>()

<NepaliDateFilter
  value={range}
  onValueChange={setRange}
  presets={["this-month", "this-fiscal-year", "last-fiscal-year"]}
  locale="ne"
/>
<NepaliDataTable rows={rows.filter((row) => isWithin(row.joined, range))} … />`}>
<DateFilterDemo />
</Example>
<Text>The field at the end always shows the dates, so “this fiscal year” is never a riddle. Open it to choose others. Months and fiscal years are whole ones of the BS calendar.</Text>
            </>
          ),
        },
        {
          title: "Save the choice",
          content: (
            <>
<Example code={`<NepaliDateFilter
  onValueChange={(range, preset) =>
    // Tomorrow, "today" is another day.
    save(preset ? { preset } : { from: range?.from, to: range?.to })
  }
/>`}>
<p>Save the name of the preset, and not its dates.</p>
</Example>
<Text>To get the dates of a preset later, or on a server, use <code>getPresetRange(preset, today)</code> from <code>nepali-date-ranges</code>.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes the props of the <a href="/docs/components/date-picker">date range picker</a>, such as <code>disabled</code> and <code>dateFormat</code>.</Text>
<PropsTable label="NepaliDateFilter props" rows={[
            ["presets", "RangePreset[]", <><code>today</code>, <code>yesterday</code>, <code>last-7-days</code>, <code>last-30-days</code>, <code>this-month</code>, <code>last-month</code>, <code>this-fiscal-year</code> and <code>last-fiscal-year</code>, in your order.</>],
            ["value, defaultValue", "{ from, to }", "The first and last day. Undefined is all."],
            ["onValueChange", "(range?, preset?, text?) => void", "Also gives the preset, if one was pressed, and the dates as text, { from, to }, to send to a server."],
            ["name", "string", <>Sends the dates <code>name-from</code> and <code>name-to</code> in a form.</>],
            ["valueCalendar", '"ad" | "bs"', 'The calendar of these dates: "2024-04-27" in AD, which is the default, or "2081-01-15" in BS.'],
            ["required", "boolean", "Removes “All”."],
            ["locale", '"en" | "ne"', "Language of the bar. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
