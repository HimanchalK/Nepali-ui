import * as React from "react"
import Link from "next/link"

import { WithNepali } from "@/components/site/with-nepali"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { FIELD_TAGS, SHOWN_TAGS, type Tag } from "@/lib/tags"

export const metadata = docsMetadata("/docs/html-tags")

const rows = (tags: Tag[]) =>
  tags.map(({ name, value, about }): [string, string, React.ReactNode] => [
    name,
    value,
    <WithNepali key={name}>{about}</WithNepali>,
  ])

const ATTRIBUTES: [string, string, string][] = [
  ["name", "text", "The name the form sends it under."],
  ["value", "text", "What the field starts with, in the form of the list above. In a script, what it holds now."],
  ["required, disabled", "–", "As on an input."],
  ["locale", '"en" | "ne"', "Language and digits. English if left out."],
  ["aria-label, aria-describedby, aria-invalid", "text", "Passed on. A <label> works too."],
]

export default function Page() {
  return (
    <DocsPage
      href="/docs/html-tags"
      sections={[
        {
          title: "Fields",
          content: (
            <>
              <Text>To load them, see <Link href="/docs/html">HTML and PHP</Link>, <Link href="/docs/laravel">Laravel</Link>, <Link href="/docs/vue">Vue</Link> or <Link href="/docs/react">React</Link>.</Text>
              <PropsTable label="Fields" headings={["Tag", "The form sends", "What it is"]} rows={rows(FIELD_TAGS)} />
            </>
          ),
        },
        {
          title: "Attributes",
          content: (
            <>
              <Text>Every field takes these, and fires <code>input</code> and <code>change</code> when the user changes it:</Text>
              <PropsTable label="Attributes of every field" headings={["Attribute", "Value", "What it does"]} rows={ATTRIBUTES} />
              <Text>There is no <code>min</code>, <code>max</code> or <code>readonly</code> yet: the date fields can’t limit which dates are picked. Check them on the server, or use the React components, which can.</Text>
            </>
          ),
        },
        {
          title: "Tags that show something",
          content: (
            <>
              <Text>Lists and objects are JSON, or a property of the same name. <a href={`${GITHUB_URL}/blob/main/elements/README.md`}>Their keys and more attributes</a> are on GitHub.</Text>
              <PropsTable label="Tags that show something" headings={["Tag", "Takes", "What it is"]} rows={rows(SHOWN_TAGS)} />
            </>
          ),
        },
        {
          title: "Good to know",
          content: (
            <>
              <Text>The tags have their own look, which the CSS of your page doesn’t change, and no dark theme yet. To change how they look, use the React components.</Text>
              <Text>Text that can’t be read, such as a date outside the supported years, shows as empty but is sent back as it came, so that saving a form doesn’t wipe stored data. Check the values on the server. Keys of your own in a JSON value are dropped.</Text>
              <Text>They need Chrome 112, Firefox 113 or Safari 16.5, or newer, and were tested in Chrome and Firefox. If something is wrong in Safari, please report it.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
