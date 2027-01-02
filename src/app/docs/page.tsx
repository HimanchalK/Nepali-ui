import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { SetupChoices } from "@/components/site/setup-choices"
import { ThemeCode, ThemeSwatches } from "@/components/site/theme-picker"
import { docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"

export const metadata = docsMetadata("/docs")

export default function Page() {
  return (
    <DocsPage
      href="/docs"
      sections={[
        {
          title: "Choose your setup",
          only: "none laravel vue html plain",
          content: (
            <>
<Text>What do you build with? The code on every page then fits.</Text>
<SetupChoices />
<Text>Not a developer? <Link href="/docs/components/date-converter">Convert a date</Link> or <Link href="/docs/text-functions">turn Preeti into Unicode</Link> right here.</Text>
            </>
          ),
        },
        {
          title: "Install",
          only: "react",
          content: (
            <>
<Text>This is for React with <a href="https://ui.shadcn.com">shadcn/ui</a> and Tailwind CSS 4. Version 3 lacks classes that the calendar needs. No shadcn/ui yet? Run <code>npx shadcn@latest init</code> first. In a new Vite project, follow <a href="https://ui.shadcn.com/docs/installation/vite">its Vite guide</a>. To go without shadcn/ui, <Link href="/docs/react">use the npm package</Link>.</Text>
<InstallCommand item="nepali-date-picker" />
<Text>The source is now in your project, with the shadcn components it uses and one colour, <code>--saturday</code>. If the CLI offers to overwrite one of those that you have changed, such as your button, answer no.</Text>
<Text>The calendar, holidays and rules come from npm: <code>npm update @himanchal/nepali-ui</code> brings the next year. The components are your copy, which doesn&apos;t change by itself. To get a fix for one, commit your work, add the item again, let the CLI overwrite our files, and put your own changes back. The <a href={`${GITHUB_URL}/blob/main/CHANGELOG.md`}>changelog</a> says when.</Text>
            </>
          ),
        },
        {
          title: "Use",
          only: "react",
          content: (
            <>
<CodeBlock code={`"use client"

import * as React from "react"
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  const [day, setDay] = React.useState<string>() // "2026-12-29", in AD
  return <NepaliDatePicker onValueChange={(date, text) => setDay(text)} />
}`} />
<Text>Save the text, not the <code>Date</code>: in JSON a <code>Date</code> turns into UTC, which in Nepal is the day before. More about this in <Link href="/docs/forms#sending-dates-to-a-server">forms</Link>.</Text>
<Text>Dates from 1975 to 2100 BS (April 1918 to April 2044) are supported. Those from 2084 are worked out ahead, and <Link href="/docs/sources#dates">may move by a day</Link> once the official calendar is out.</Text>
            </>
          ),
        },
        {
          title: "Language",
          only: "react",
          content: (
            <>
<CodeBlock code={`<NepaliDatePicker locale="ne" />`} />
<Text>Gives Nepali words and digits. Your code gets the same value. ENG and NP at the top of the page switch every example here.</Text>
            </>
          ),
        },
        {
          title: "Theme",
          only: "react",
          content: (
            <>
<Text>The fields use the shadcn colours of your project. Try one on this site, and copy it into your <code>globals.css</code>.</Text>
<ThemeSwatches name="docs-theme" />
<ThemeCode />
            </>
          ),
        },
      ]}
    />
  )
}
