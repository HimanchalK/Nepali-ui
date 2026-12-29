import { DatePickerDemo } from "@/components/docs/demos/date-picker"
import { DocsPage, Example, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { ThemeCode, ThemeSwatches } from "@/components/site/theme-picker"
import { DOCS_PAGES, docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import Link from "next/link"

export const metadata = docsMetadata("/docs")

const PICKS = ["date-picker", "text-input", "address-picker", "application-form"]

export default function Page() {
  return (
    <DocsPage
      href="/docs"
      sections={[
        {
          title: "Who can use it",
          content: (
            <>
<Text>Developers who build React apps for people in Nepal: school and job applications, shops, offices, clinics. The fields take what those forms ask for, such as dates in Bikram Sambat, names in Nepali, addresses down to the ward, and rupees with lakh and crore.</Text>
<Text>They are made for <a href="https://ui.shadcn.com">shadcn/ui</a>, a tool that copies components into your project instead of adding a package. You need React and Tailwind CSS. For anything else there are <Link href="/docs/any-framework">HTML tags and an npm package</Link>.</Text>
<Text>Not a developer? You can <Link href="/docs/components/date-converter">convert a date</Link> or <Link href="/docs/text-functions">turn Preeti into Unicode</Link> right here.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<Text>No shadcn/ui yet? Run <code>npx shadcn@latest init</code> first. A new Vite project needs Tailwind CSS and the <code>@/</code> import path before that: follow the <a href="https://ui.shadcn.com/docs/installation/vite">Vite guide of shadcn/ui</a>. Then add a field:</Text>
<InstallCommand item="nepali-date-picker" />
<Text>This copies the source into your project, so you can change any of it. It also adds the shadcn components it uses, and one colour, <code>--saturday</code>. If the CLI offers to overwrite a component you have changed, answer no.</Text>
<Text>What you copied does not change by itself. The <a href={`${GITHUB_URL}/blob/main/CHANGELOG.md`}>changelog</a> says what is new and what was fixed. To get a fix, add the item again.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
<Example code={`"use client"

import * as React from "react"
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  const [day, setDay] = React.useState<string>() // "2026-12-29", in AD
  return <NepaliDatePicker onValueChange={(date, text) => setDay(text)} />
}`}>
<DatePickerDemo />
</Example>
<Text>You get the day twice: as an ordinary <code>Date</code> at local midnight, and as text. Save or send the text. In JSON a <code>Date</code> turns into UTC, which in Nepal is the day before. Your forms, validation and API don&apos;t need to know about Bikram Sambat (BS). Dates from 1975 to 2100 BS (April 1918 to April 2044) are supported.</Text>
            </>
          ),
        },
        {
          title: "What you can install",
          content: (
            <>
<Text>Each field is its own item, named <code>nepali-</code> and what it is, such as <code>nepali-phone-input</code>. Its page has the command.</Text>
<div className="grid gap-5 pt-2 sm:grid-cols-2">
  {DOCS_PAGES.filter(({ scene }) => scene && PICKS.includes(scene)).map((page) => (
    <SceneCard key={page.href} href={page.href} title={page.title} description={page.description} scene={page.scene!}>
      <StillScene name={page.scene!} />
    </SceneCard>
  ))}
</div>
<p><Link href="/docs/components" className="rounded-sm font-medium underline underline-offset-4 decoration-foreground/40 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring">See all components</Link></p>
            </>
          ),
        },
        {
          title: "Language",
          content: (
            <>
<Text>Every field has a <code>locale</code> prop. <code>{'"en"'}</code> is the default. <code>{'"ne"'}</code> gives Nepali words and digits. The value your code gets is the same in both.</Text>
<Text>ENG and NP at the top of the page change the examples and their code. The site itself stays in English.</Text>
<CodeBlock code={`<NepaliDatePicker locale="ne" />`} />
            </>
          ),
        },
        {
          title: "Theme",
          content: (
            <>
<Text>The fields use your shadcn colours: <code>--primary</code> for the pen ring and ranges, <code>--muted</code> for today, and <code>--saturday</code> for the weekly holiday.</Text>
<Text>Try one here. It changes this whole site, and the code below is ready for your <code>globals.css</code>.</Text>
<ThemeSwatches name="docs-theme" />
<ThemeCode />
            </>
          ),
        },
      ]}
    />
  )
}
