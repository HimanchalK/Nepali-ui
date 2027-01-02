import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { TagNotes } from "@/components/docs/tag-notes"
import { SetupIs } from "@/components/site/setup"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/react")

const react = `"use client"

import * as React from "react"
import "@himanchal/nepali-ui/elements/date-picker"

export function Example() {
  const [day, setDay] = React.useState("") // "2026-04-14", in AD
  return (
    <nui-date-picker
      value={day}
      onChange={(event) => setDay(event.currentTarget.value)}
    />
  )
}`

const reactTypes = `// nepali-ui.d.ts
import type { DetailedHTMLProps, InputHTMLAttributes } from "react"

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "nui-date-picker": DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement>
    }
  }
}`

export default function Page() {
  return (
    <>
    <SetupIs setup="plain" />
    <DocsPage
      href="/docs/react"
      sections={[
        {
          title: "Set up",
          content: (
            <>
              <InstallCommand />
              <Text>You need React 19. If you use Tailwind CSS 4 and want to change the components, <Link href="/docs#install">add shadcn/ui</Link> instead: you then get their source.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <Text>Only need a date? The <Link href="/docs/date-field">light date field</Link> has a React component with types, also for React 18, and is about 8 KB. The other fields are tags:</Text>
              <CodeBlock code={react} />
              <Text><code>value</code> is also what a field starts with. <code>defaultValue</code> does nothing on a tag.</Text>
            </>
          ),
        },
        {
          title: "TypeScript",
          content: (
            <>
              <Text>Name the tags you use:</Text>
              <CodeBlock code={reactTypes} />
            </>
          ),
        },
        {
          title: "Good to know",
          content: <TagNotes />,
        },
      ]}
    />
    </>
  )
}
