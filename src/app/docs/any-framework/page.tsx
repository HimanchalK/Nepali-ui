import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/any-framework")

const functions = `import { formatAmount, toAD, toBS } from "nepali-ui"

toBS("2026-04-14")              // "2083-01-01"
toBS("2026-04-14", "PPP", "ne") // "२०८३ वैशाख १"
toAD("2083-01-01")              // "2026-04-14"
formatAmount(150000)            // "1,50,000"`

const html = `<script type="module" src="https://cdn.jsdelivr.net/npm/nepali-ui@0.2/elements/index.js"></script>

<form method="post">
  <label for="date">Date</label>
  <nui-date-picker id="date" name="date" required></nui-date-picker>
  <button>Save</button>
</form>`

const laravel = `<nui-date-picker name="date" value="{{ old('date', $booking->date) }}" required></nui-date-picker>
<nui-address-picker name="address" value="{{ old('address', json_encode($user->address)) }}"></nui-address-picker>

<nui-date value="{{ $booking->date }}" locale="ne"></nui-date>
<nui-event-calendar events='@json($events)'></nui-event-calendar>`

const rules = `$request->validate([
    'date' => 'required|date_format:Y-m-d',
    'amount' => 'nullable|numeric',
    'address' => 'nullable|json',
]);`

const viteConfig = `// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } } })

// main.js, before your app
import "nepali-ui/elements"`

const vue = `<nui-date-picker v-model="date" name="date" />
<nui-event-calendar :events="events" />`

export default function Page() {
  return (
    <DocsPage
      href="/docs/any-framework"
      sections={[
        {
          title: "What do you use?",
          content: (
            <>
              <ul className="list-disc space-y-2 pl-5">
                <li>React with shadcn/ui: copy the <Link href="/docs/components">components</Link> into your project. You can change all of them.</li>
                <li>Vue, Laravel, plain HTML or another framework: use the HTML tags below.</li>
                <li>Only the functions, in the browser or on a Node.js server: install the package.</li>
              </ul>
              <CodeBlock lang="bash" code="npm install nepali-ui" />
              <Text>The tags and the functions are in the same package. The tags also work without npm, from a script address.</Text>
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
              <CodeBlock code={functions} />
              <Text>Text goes in and text comes out, so no time zone can move a day. What is no date gives <code>null</code>. The <Link href="/docs/date-functions">date functions</Link> and <Link href="/docs/text-functions">text functions</Link> are all in the package: import them from <code>nepali-ui</code> where these pages say <code>@/lib/…</code>.</Text>
            </>
          ),
        },
        {
          title: "HTML",
          content: (
            <>
              <CodeBlock lang="html" code={html} />
              <Text>The form sends the date as AD text, such as <code>2026-04-14</code>. A tag acts as an input does: <code>value</code>, <code>required</code>, <code>disabled</code>, labels, reset, and the <code>input</code> and <code>change</code> events. Add <code>{'locale="ne"'}</code> for Nepali.</Text>
              <Text>To load less, take one tag at a time, such as <code>elements/date-picker.js</code>. Tags on the same page share what they have in common.</Text>
              <PropsTable
                label="The tags"
                rows={[
                  ["nui-date-picker", '"2026-04-14"', "The AD day, shown and picked in BS."],
                  ["nui-amount-input", '"1234567.5"', "Rupees, with lakh and crore commas while you type."],
                  ["nui-phone-input", '"+9779841234567"', "A mobile number. Half a number can’t be sent."],
                  ["nui-address-picker", '\'{"province":1, …}\'', "Province, district, municipality and ward, as one JSON text."],
                  ["nui-date", '"2026-04-14"', "Not a field. Writes a saved AD date in BS."],
                  ["nui-event-calendar", "events", "Not a field. A month with your events, given as JSON or as a property."],
                ]}
              />
              <Text>Text that can’t be read, such as a date outside the supported years, shows as empty but is sent back as it came. Saving a form then doesn’t wipe what was stored, so check the values on the server.</Text>
            </>
          ),
        },
        {
          title: "Laravel",
          content: (
            <>
              <Text>Put the script in your layout, or import <code>nepali-ui/elements</code> in <code>resources/js/app.js</code>. Then use the tags in Blade. Old input comes back after a failed check:</Text>
              <CodeBlock lang="html" code={laravel} />
              <CodeBlock lang="php" code={rules} />
              <Text>Each event needs <code>title</code> and <code>from</code>, and can have <code>to</code>, <code>description</code>, <code>holiday</code> and <code>href</code>. Prepare the list in the controller, with only what may be seen on the page.</Text>
            </>
          ),
        },
        {
          title: "Vue",
          content: (
            <>
              <CodeBlock code={viteConfig} />
              <CodeBlock lang="html" code={vue} />
              <Text>Import the tags before your app starts, so that Vue finds their properties.</Text>
            </>
          ),
        },
        {
          title: "Good to know",
          content: (
            <>
              <Text>The tags bring their own look, and the CSS of your page doesn’t change it. They have no dark theme yet. If you want to change how they look, use the React components.</Text>
              <Text>They need Chrome 112, Firefox 113 or Safari 16.5, or newer. They were tested in Chrome and Firefox, in Laravel and in Vue. If something is wrong in Safari or another framework, please report it.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
