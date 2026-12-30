import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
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
            </>
          ),
        },
        {
          title: "With the shadcn components",
          content: (
            <>
              <Text>You don’t need the package as well: each component brings the functions it uses, in <code>lib</code>. Add the package where there are no components, such as an API in a project of its own.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
