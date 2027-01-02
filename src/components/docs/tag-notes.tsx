import Link from "next/link"

import { Text } from "@/components/docs/page"

/** What to know before choosing the tags, for the guide of each setup. */
export function TagNotes() {
  return (
    <>
      <Text>
        The <Link href="/docs/date-field">light date field</Link> follows the look of
        your page and takes a first and last date. The other tags have their own
        look, which your CSS doesn’t change, and no dark theme yet. <Link href="/docs/html-tags#attributes">All attributes</Link>
      </Text>
      <Text>
        See <Link href="/docs/html-tags">all tags</Link>, or open a{" "}
        <Link href="/docs/components">component</Link> for its code.
      </Text>
    </>
  )
}
