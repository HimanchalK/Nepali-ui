import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/date")

// Each line with a result is run in package.test.ts.
const use = `import { addBSMonths, getBSAge, lastDayOfBSMonth, toAD, toBS } from "@himanchal/nepali-ui/date"

toBS("2026-04-28")                   // "2083-01-15"
toAD("2083-01-15")                   // "2026-04-28"
addBSMonths("2083-01-15", 1)         // "2083-02-15"
lastDayOfBSMonth("2083-01-15")       // "2083-01-31"
getBSAge("2058-03-12", "2083-09-18") // { years: 25, months: 6, days: 6 }`

const month = `import { getBSMonthWeeks } from "@himanchal/nepali-ui/date"

export function Month({ day }: { day: string }) {
  return (
    <table>
      <tbody>
        {getBSMonthWeeks(day)?.map((week, index) => (
          <tr key={index}>
            {week.map((cell, weekday) => (
              <td key={weekday}>{cell?.inMonth && Number(cell.bs.slice(8))}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}`

const before = `import NepaliDate from "nepali-date-converter"

const due = new NepaliDate("2083-01-15")
due.setMonth(due.getMonth() + 1)
due.format("YYYY-MM-DD") // "2083-02-15"`

const after = `import { addBSMonths } from "@himanchal/nepali-ui/date"

addBSMonths("2083-01-15", 1) // "2083-02-15"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/date"
      sections={[
        {
          title: "Install",
          content: (
            <>
              <InstallCommand />
              <Text>One file of 1.8 KB, gzipped, which loads nothing else.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <CodeBlock code={use} />
              <Text>A date is text, so it goes into a form, a database or JSON as it is, and two of them compare with <code>{"<"}</code>. Months count from 1. What is no date, or outside 1975 to 2100 BS, gives <code>null</code>.</Text>
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
              <PropsTable
                label="Functions"
                headings={["Function", "Gives", "To know"]}
                rows={[
                  ["toBS(ad)", "text", "Also takes text with a time, read on Nepal’s clock if it has a zone, and a Date."],
                  ["toAD(bs)", "text", "Like all others here, also reads २०८३/१/५."],
                  ["addBSDays(bs, count)", "text", "Below zero for earlier. With 0 it only tidies: २०८३/१/५ gives 2083-01-05."],
                  ["addBSMonths(bs, count), addBSYears(bs, count)", "text", "The 32nd becomes the last day of a shorter month."],
                  ["firstDayOfBSMonth(bs), lastDayOfBSMonth(bs)", "text", "Of the month that the day is in."],
                  ["getBSAge(birth, on)", "{ years, months, days }", "Today in Nepal if the second day is left out. Null before the birth."],
                  ["getBSMonthWeeks(bs)", "weeks of 7 days", "From Sunday. Each day is { bs, ad, inMonth }."],
                ]}
              />
              <Text>To write a date in words, take <code>toBS</code> from <code>@himanchal/nepali-ui</code>, which has formats and date-fns with it. See <Link href="/docs/npm">all functions</Link>.</Text>
            </>
          ),
        },
        {
          title: "Draw your own calendar",
          content: (
            <>
              <Text>One call gives the weeks of a month, for a roster, a year view or a calendar with your own look. Here in React:</Text>
              <CodeBlock code={month} />
              <Text>A day outside 1975 to 2100 BS is <code>null</code>. The <Link href="/docs/components/holidays">holidays</Link> have a function of their own.</Text>
            </>
          ),
        },
        {
          title: "Coming from nepali-date-converter",
          content: (
            <>
              <CodeBlock code={before} />
              <CodeBlock code={after} />
              <Text>Both give the same AD day for every date from 2000 to 2090 BS, compared with version 3.4.2.</Text>
              <PropsTable
                label="Its methods, in version 3"
                headings={["There", "Here", "To know"]}
                rows={[
                  ["new NepaliDate(date), fromAD(date)", "toBS(date)", "On the clock of the machine, as there."],
                  ["toJsDate()", "toAD(bs)", "Gives text. For a Date: new Date(toAD(bs) + \"T00:00\")."],
                  ["getYear(), getMonth(), getDate()", "bs.split(\"-\").map(Number)", "Months count from 1 here, and from 0 there."],
                  ["setDate(), setMonth(), setYear()", "addBSDays, addBSMonths, addBSYears", "They give a new day and change nothing."],
                  ["format(\"YYYY-MM-DD\")", "–", "The date is already that text."],
                  ["format(…) in words", "toBS(ad, \"PPP\", \"ne\")", "From @himanchal/nepali-ui."],
                ]}
              />
              <Text>Two answers differ. A date that doesn’t exist, such as <code>2083-01-32</code>, becomes <code>2083-02-01</code> there and <code>null</code> here. And six months after <code>2083-01-31</code> is <code>2083-08-01</code> there, but the last day of Kartik here, <code>2083-07-30</code>.</Text>
            </>
          ),
        },
        {
          title: "Good to know",
          content: (
            <>
              <Text>The official calendar comes out year by year. From 2084 BS the dates are worked out ahead, and a month may still move by a day. See <Link href="/docs/sources#dates">the sources</Link>.</Text>
              <Text>In React Native it builds with Expo, for Android and iOS, and its engine, Hermes, gives the same dates as Node.js. It has not been tried on a phone yet.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
