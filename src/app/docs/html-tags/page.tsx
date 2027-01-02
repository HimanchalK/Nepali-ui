import * as React from "react"
import Link from "next/link"

import { WithNepali } from "@/components/site/with-nepali"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { FIELD_ATTRIBUTES, FIELD_TAGS, SHOWN_TAGS, type Tag } from "@/lib/tags"

export const metadata = docsMetadata("/docs/html-tags")

const rows = (tags: Tag[]) =>
  tags.map(({ name, value, about }): [string, string, React.ReactNode] => [
    name,
    value,
    <WithNepali key={name}>{about}</WithNepali>,
  ])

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
              <PropsTable label="Attributes of every field" headings={["Attribute", "Value", "What it does"]} rows={FIELD_ATTRIBUTES} />
              <Text>A date is in AD. With <code>{'value-calendar="bs"'}</code> its tag reads and sends BS, such as <code>2083-01-01</code>. Nothing tells the two apart, so an AD date given to such a tag is read as BS. <code>{"<nui-date>"}</code> takes it too.</Text>
              <Text>Only the <Link href="/docs/date-field">light date field</Link> takes <code>min</code> and <code>max</code>. The other date fields can’t limit which dates are picked, so check them on the server. There is no <code>readonly</code> yet.</Text>
              <Text>jQuery’s <code>serialize()</code> skips custom tags. <code>new FormData(form)</code> has their values.</Text>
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
              <Text>The tags have their own look, which the CSS of your page doesn’t change, and no dark theme yet. The <Link href="/docs/date-field#looks">light date field</Link> follows your page. To change how the others look, use the React components.</Text>
              <Text>Text that can’t be read, such as a date outside the supported years, shows as empty but is sent back as it came, so that saving a form doesn’t wipe stored data. Check the values on the server. Keys of your own in a JSON value are dropped.</Text>
              <Text>They need Chrome 112, Firefox 113 or Safari 16.5, or newer, and were tested in Chrome, Firefox and Safari’s engine. If something is wrong in Safari itself, please report it.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
