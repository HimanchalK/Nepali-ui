import Link from "next/link"

import { Text } from "@/components/docs/page"

/** What to know before choosing the tags, for the guide of each setup. */
export function TagNotes() {
  return (
    <>
      <Text>
        The tags have their own look, which your CSS doesn’t change, and no dark
        theme yet. They can’t limit which dates are picked, so check that on the
        server. <Link href="/docs/html-tags#attributes">All attributes</Link>
      </Text>
      <Text>
        See <Link href="/docs/html-tags">all tags</Link>, or open a{" "}
        <Link href="/docs/components">component</Link> and choose “HTML”.
      </Text>
    </>
  )
}
