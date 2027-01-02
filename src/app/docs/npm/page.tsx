import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/npm")

const functions = `import { formatAmount, toAD, toBS } from "@himanchal/nepali-ui"

toBS("2026-04-14")              // "2083-01-01"
toBS("2026-04-14", "PPP", "ne") // "२०८३ वैशाख १"
toAD("2083-01-01")              // "2026-04-14"
formatAmount(150000)            // "1,50,000"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/npm"
      sections={[
        {
          title: "Install",
          content: (
            <>
              <InstallCommand />
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <CodeBlock code={functions} />
              <Text>Text goes in and text comes out, so no time zone can move a day. What is no date gives <code>null</code>.</Text>
              <Text>All <Link href="/docs/date-functions">date functions</Link> and <Link href="/docs/text-functions">text functions</Link> are in the package. Where a page says <code>@/lib/…</code>, import from <code>@himanchal/nepali-ui</code>.</Text>
              <Text>Only need dates? <Link href="/docs/date">A file of 1.8 KB</Link> converts them, adds months and years, and gives an age or a month to draw.</Text>
            </>
          ),
        },
        {
          title: "The data, for any language",
          content: (
            <>
              <Text>For PHP, Python, Dart or anything else that reads JSON, the calendar, the public holidays and the festivals are files in the package:</Text>
              <PropsTable
                label="Data files"
                headings={["File", "Years", "What is in it"]}
                rows={[
                  ["data/calendar.json", "1975 to 2100 BS", "The length of every BS month, and the AD date of the first day. That is all a converter needs. After lastPublishedYear the months are estimated."],
                  ["data/holidays.json", "By BS year", "Public holidays, whom each is for, and what has no date yet."],
                  ["data/festivals.json", "By BS year", "Festivals."],
                  ["data/cases.json", "–", "Dates in BS and AD, and texts that are no date, to test your converter with."],
                ]}
              />
              <CodeBlock lang="bash" code="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/data/calendar.json" />
              <Text>Dates are BS, as <code>2083-01-18</code>, with months from 1. Keep a copy in your project, and take a new one when a year is published.</Text>
            </>
          ),
        },
        {
          title: "With the shadcn components",
          content: (
            <>
              <Text>A component installs the package by itself, and its files in <code>lib</code> import from it. Add the package yourself where there are no components, such as an API in a project of its own.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
