import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/laravel")

const script = `<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/index.js"></script>`

const fields = `<nui-date-picker name="date" value="{{ old('date', $booking->date) }}" required></nui-date-picker>
<nui-address-picker name="address" value="{{ old('address', json_encode($user->address)) }}"></nui-address-picker>`

const rules = `$request->validate([
    'date' => 'required|date_format:Y-m-d',
    'amount' => 'nullable|numeric',
    'address' => 'nullable|json',
]);`

const show = `<nui-date value="{{ $booking->date }}" locale="ne"></nui-date>
<nui-event-calendar events='@json($events)'></nui-event-calendar>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/laravel"
      sections={[
        {
          title: "Load the tags",
          content: (
            <>
              <Text>Put this in the head of your layout:</Text>
              <CodeBlock lang="html" code={script} />
              <Text>With Vite you can install the package instead, and write <code>{'import "@himanchal/nepali-ui/elements"'}</code> in <code>resources/js/app.js</code>.</Text>
              <InstallCommand />
            </>
          ),
        },
        {
          title: "Add fields",
          content: (
            <>
              <Text>Use them in Blade as you use an input. Old input comes back after a failed check.</Text>
              <CodeBlock lang="html" code={fields} />
            </>
          ),
        },
        {
          title: "Validate",
          content: (
            <>
              <Text>Dates arrive as AD text, such as <code>2026-04-14</code>, ready for a <code>date</code> column.</Text>
              <CodeBlock lang="php" code={rules} />
            </>
          ),
        },
        {
          title: "Show saved data",
          content: (
            <>
              <CodeBlock lang="html" code={show} />
              <Text>Each event needs <code>title</code> and <code>from</code>, and can have <code>to</code>, <code>description</code>, <code>holiday</code> and <code>href</code>. Put only what may be seen on the page in the list.</Text>
              <Text>See <Link href="/docs/html-tags">all tags</Link>, or open a <Link href="/docs/components">component</Link> and choose “HTML”.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
