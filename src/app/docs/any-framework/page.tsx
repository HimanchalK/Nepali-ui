import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"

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

const react = `"use client"

import * as React from "react"
import "nepali-ui/elements/date-picker"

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

const php = `<?php
$date = (string) filter_input(INPUT_POST, 'date');
$day = DateTime::createFromFormat('!Y-m-d', $date);
$valid = $day && $day->format('Y-m-d') === $date;
?>
<script type="module" src="https://cdn.jsdelivr.net/npm/nepali-ui@0.2/elements/index.js"></script>

<form method="post">
  <label for="date">Date</label>
  <nui-date-picker id="date" name="date" value="<?= htmlspecialchars($date) ?>" required></nui-date-picker>
  <button>Save</button>
</form>

<?php if ($valid): ?>
  Saved: <nui-date value="<?= htmlspecialchars($date) ?>" locale="ne"></nui-date>
<?php endif ?>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/any-framework"
      sections={[
        {
          title: "What do you use?",
          content: (
            <>
              <ul className="list-disc space-y-2 pl-5 [&_a]:rounded-sm [&_a]:underline [&_a]:decoration-foreground/40 [&_a]:underline-offset-4 [&_a]:outline-none [&_a]:hover:decoration-current [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring">
                <li>React with shadcn/ui: copy the <Link href="/docs/components">components</Link> into your project. You can change all of them.</li>
                <li>React without shadcn/ui: use the <a href="#react-without-shadcn-ui">HTML tags in React</a>.</li>
                <li><a href="#vue">Vue</a>, <a href="#laravel">Laravel</a>, <a href="#plain-php">plain PHP</a>, <a href="#html">HTML</a> or another framework: use the HTML tags.</li>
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
              <Text>These are fields. The second column is what the form sends:</Text>
              <PropsTable
                label="Fields"
                rows={[
                  ["nui-date-picker", "2026-04-14", "The AD day, picked in BS."],
                  ["nui-date-input", "2026-04-14", "The same, typed."],
                  ["nui-wheel-picker", "2026-04-14", "The same on wheels, for a date of birth."],
                  ["nui-date-range-picker", "{\"from\":\"2026-04-14\", \"to\":\"2026-04-20\"}", "From one day to another."],
                  ["nui-date-filter", "{\"from\":\"2026-04-14\", \"to\":\"2026-05-14\"}", "This month, this fiscal year, or dates of your own."],
                  ["nui-fiscal-year-picker", "{\"from\":\"2026-07-17\", \"to\":\"2027-07-16\"}", "A fiscal year, by its first and last day."],
                  ["nui-time-input", "19:30", "A time, with Nepali words for the part of the day."],
                  ["nui-amount-input", "1234567.5", "Rupees, with lakh and crore commas while you type."],
                  ["nui-phone-input", "+9779841234567", "A mobile number. Half a number can’t be sent."],
                  ["nui-address-picker", "{\"province\":1, \"district\":4, \"municipality\":36, \"ward\":5}", "Down to the ward."],
                  ["nui-map-picker", "{\"province\":1, \"district\":4}", "A district, picked on the map."],
                  ["nui-postal-code-input", "30608", "Five digits, or seven with the ward."],
                  ["nui-text-input", "नेपाल", "Romanized typing becomes Nepali."],
                  ["nui-preeti-input", "नेपाल", "Offers to turn pasted Preeti into Unicode."],
                  ["nui-name-input", "{\"en\":\"Sita\", \"ne\":\"सीता\"}", "A name in both."],
                  ["nui-national-id-input", "the 10 digits", "The National Identity Number."],
                  ["nui-citizenship-input", "{\"number\":\"…\", \"district\":\"…\", \"issuedOn\":\"2020-01-15\", \"type\":\"…\"}", "The certificate."],
                  ["nui-land-area-input", "5476", "Square feet, written in ropani or bigha."],
                  ["nui-search", "the value of an option", "Finds श्रेष्ठ for “shrestha” in your options."],
                  ["nui-code-input", "123456", "A code from a text message. length=\"4\" for a shorter one."],
                  ["nui-sms-input", "text", "A text message, with its number of parts."],
                  ["nui-photo-input", "a file", "Needs width and height in pixels. max-kb limits the size."],
                  ["nui-bill-maker", "{\"items\":[…], \"discount\":…, \"customer\":…}", "A bill. vat-percent=\"13\" adds VAT."],
                ]}
              />
              <Text>These show something. The second column is the attribute that takes the data. Lists and objects are JSON, or a property of the same name, with the keys of the React component. <a href={`${GITHUB_URL}/blob/main/elements/README.md`}>All of them, with examples</a>:</Text>
              <PropsTable
                label="Tags that show something"
                rows={[
                  ["nui-date", "value", "A saved AD date in BS."],
                  ["nui-amount", "value", "Rs. 12,34,567.50"],
                  ["nui-relative-time", "value", "“3 days ago”, kept up to date."],
                  ["nui-countdown", "until", "The time left until a date."],
                  ["nui-receipt", "bill", "A receipt or tax invoice. Its print() prints the bill alone."],
                  ["nui-event-calendar", "events", "A month with your events."],
                  ["nui-upcoming-days", "events", "The next of them, as a list."],
                  ["nui-timeline", "items", "Steps with their dates."],
                  ["nui-data-table", "columns, rows", "Sorts क to ज्ञ. Add search and page-size."],
                  ["nui-data-map", "values", "Districts shaded by a number."],
                  ["nui-activity-graph", "days", "A square for each day."],
                  ["nui-opening-hours", "hours", "Opening hours, and whether it is open now."],
                  ["nui-exchange-rates", "rates", "A table and a converter for rates you bring."],
                  ["nui-date-converter", "–", "BS and AD side by side."],
                  ["nui-avatar", "name, src", "A photo or initials."],
                ]}
              />
              <Text>Text that can’t be read, such as a date outside the supported years, shows as empty but is sent back as it came. Saving a form then doesn’t wipe what was stored, so check the values on the server. Keys of your own in a JSON value are dropped.</Text>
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
          title: "Plain PHP",
          content: (
            <>
              <CodeBlock lang="php" code={php} />
              <Text>The date arrives as AD text, ready for a <code>DATE</code> column. The functions are JavaScript, so PHP itself can’t convert a date to BS, for an email or a PDF. On a page, <code>{"<nui-date>"}</code> shows it in BS.</Text>
            </>
          ),
        },
        {
          title: "React without shadcn/ui",
          content: (
            <>
              <CodeBlock code={react} />
              <Text>This needs React 19. In TypeScript, name the tags you use:</Text>
              <CodeBlock code={reactTypes} />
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
