import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/vue")

const config = `// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } } })`

const main = `// main.js, before your app
import "@himanchal/nepali-ui/elements"`

const vue = `<nui-date-picker v-model="date" name="date" />
<nui-event-calendar :events="events" />`

export default function Page() {
  return (
    <DocsPage
      href="/docs/vue"
      sections={[
        {
          title: "Set up",
          content: (
            <>
              <InstallCommand />
              <Text>Tell Vue that these tags are not Vue components:</Text>
              <CodeBlock code={config} />
              <Text>Import them before your app starts, so that Vue finds their properties:</Text>
              <CodeBlock code={main} />
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <CodeBlock lang="html" code={vue} />
              <Text>See <Link href="/docs/html-tags">all tags</Link>, or open a <Link href="/docs/components">component</Link> and choose “HTML”.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
