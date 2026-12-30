import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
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
    <DocsPage
      href="/docs/react"
      sections={[
        {
          title: "Set up",
          content: (
            <>
              <InstallCommand />
              <Text>You need React 19. If you use Tailwind CSS and want to change the components, <Link href="/docs#install">add shadcn/ui</Link> instead: you then get their source.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <CodeBlock code={react} />
              <Text>See <Link href="/docs/html-tags">all tags</Link>, or open a <Link href="/docs/components">component</Link> and choose “HTML”.</Text>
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
      ]}
    />
  )
}
