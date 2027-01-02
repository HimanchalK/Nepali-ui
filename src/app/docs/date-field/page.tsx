import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DateFieldDemo } from "@/components/docs/demos/date-field"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import { loadScripts, VUE_CONFIG } from "@/lib/tag-code"

export const metadata = docsMetadata("/docs/date-field")

const html = `<label for="born">Date of birth</label>
<nui-date-field id="born" name="born" max="today" required></nui-date-field>`

const blade = `<label for="born">Date of birth</label>
<nui-date-field id="born" name="born" value="{{ old('born', $user->born) }}" max="today" required
  aria-invalid="{{ $errors->has('born') ? 'true' : 'false' }}"></nui-date-field>
@error('born') <p>{{ $message }}</p> @enderror`

const react = `"use client"

import * as React from "react"
import { NepaliDateField } from "@himanchal/nepali-ui/react"

export function Example() {
  const [born, setBorn] = React.useState("") // "2026-04-14", in AD
  return (
    <>
      <label htmlFor="born">Date of birth</label>
      <NepaliDateField id="born" name="born" value={born} onValueChange={setBorn} max="today" required />
    </>
  )
}`

const vue = `<script setup>
import { ref } from "vue"
import "@himanchal/nepali-ui/elements/date-field"

const born = ref("") // "2026-04-14", in AD
</script>

<template>
  <label for="born">Date of birth</label>
  <nui-date-field id="born" v-model="born" max="today" required></nui-date-field>
</template>`

const css = `nui-date-field {
  display: block;
  width: 100%;
  --nui-primary: seagreen;
  --nui-radius: 0;
}
nui-date-field::part(input) { padding: 0.75rem 1rem; }
nui-date-field::part(day selected) { border-radius: 50%; }

/* Keeps its place while the script loads. */
nui-date-field:not(:defined) { display: block; height: 2.5rem; }`

const before = `<input type="text" id="joined" name="joined" value="2083-01-05">
<script>
  document.getElementById("joined").NepaliDatePicker({ miniEnglishDates: true })
</script>`

const after = `<nui-date-field id="joined" name="joined" value="2083-01-05" value-calendar="bs" locale="ne"></nui-date-field>`

const ajax = `// Before: $("#form").serialize()
$.post("/save", new URLSearchParams(new FormData(document.getElementById("form"))).toString())`

export default function Page() {
  return (
    <DocsPage
      href="/docs/date-field"
      sections={[
        {
          title: "Preview",
          content: (
            <>
              <Text>One file of about 8 KB, gzipped, with no React or Tailwind in it. Type a BS date or pick it. The form sends AD, or BS if you ask for it.</Text>
              <div className="flex min-h-40 justify-center rounded-lg border p-6">
                <DateFieldDemo />
              </div>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <div data-for="none html" className="space-y-4">
                <CodeBlock lang="html" code={`${loadScripts("nui-date-field")}\n\n${html}`} />
              </div>
              <div data-for="laravel" className="space-y-4">
                <CodeBlock lang="html" code={`${loadScripts("nui-date-field")}\n\n${blade}`} />
              </div>
              <div data-for="vue" className="space-y-4">
                <InstallCommand />
                <CodeBlock code={VUE_CONFIG} />
                <CodeBlock lang="html" code={vue} />
              </div>
              <div data-for="react plain" className="space-y-4">
                <InstallCommand />
                <CodeBlock code={react} />
                <Text>For React 18 and 19, with types. Without <code>value</code> it keeps its own, from <code>defaultValue</code>. A <code>ref</code> gives the tag, with <code>focus()</code>.</Text>
              </div>
            </>
          ),
        },
        {
          title: "Attributes",
          content: (
            <>
              <PropsTable
                label="Attributes"
                headings={["Attribute", "Value", "What it does"]}
                rows={[
                  ["value", "text", "The day: 2026-04-14. In a script, the day it holds now, or \"\"."],
                  ["value-calendar", '"ad" | "bs"', "What value, min and max are written in, and what the form sends. AD if left out."],
                  ["min, max", 'text | "today"', "The first and last day that can be typed or picked."],
                  ["locale", '"en" | "ne"', "Language and digits. English if left out."],
                  ["name, required, disabled, placeholder", "–", "As on an input."],
                  ["aria-label, aria-describedby, aria-invalid", "text", "Passed on. A <label> works too."],
                ]}
              />
              <Text><span data-for="react plain">In React it is <code>valueCalendar</code>, and <code>onValueChange</code> gives the new day as text. </span>In a script, listen to <code>input</code> or <code>change</code>. “Today” is the day on the visitor’s device, so check the limits on the server too.</Text>
            </>
          ),
        },
        {
          title: "Looks",
          content: (
            <>
              <Text>It takes the font, text colour and dark mode (<code>color-scheme</code>) of your page, and the colours and corners of Bootstrap 5.3 if the page has it. Change the rest with CSS:</Text>
              <CodeBlock lang="html" code={css} />
              <PropsTable
                label="For your CSS"
                headings={["Name", "Kind", "What it is"]}
                rows={[
                  ["--nui-primary, --nui-primary-text", "colours", "The chosen day and the focus ring."],
                  ["--nui-border, --nui-radius", "colour, length", "Lines and corners."],
                  ["--nui-background, --nui-popup, --nui-popup-text", "colours", "Behind the field, and the calendar."],
                  ["--nui-muted, --nui-holiday", "colours", "Small text, and Saturdays."],
                  ["field, input, button, calendar, nav, now, clear", "::part()", "The pieces."],
                  ["day, selected, today, holiday, outside", "::part()", "A day, and what it is. Join them with a space."],
                ]}
              />
            </>
          ),
        },
        {
          title: "Coming from the jQuery-style picker",
          content: (
            <>
              <Text>Many sites use <code>nepali.datepicker</code>, which writes the BS date into an input. Replace the input and its script with the tag. With <code>{'value-calendar="bs"'}</code> your server gets the same text, <code>2083-01-05</code>:</Text>
              <CodeBlock lang="html" code={before} />
              <CodeBlock lang="html" code={after} />
              <PropsTable
                label="Its options, in version 5"
                headings={["Option", "Here", "To know"]}
                rows={[
                  ["minDate, maxDate", "min, max", "In BS with value-calendar=\"bs\"."],
                  ["disableDaysBefore, disableDaysAfter", "min, max", "“today”, or the date itself. A number of days is not understood."],
                  ["language", "locale", "“ne” or “en”. Here English is the start."],
                  ["miniEnglishDates", "–", "Always shown."],
                  ["onSelect", "the change event", "event.target.value has the day."],
                  ["unicodeDate", "locale=\"ne\"", "Shows Nepali digits. The form always gets 0 to 9."],
                  ["container", "–", "Not needed in a modal."],
                  ["dateFormat", "–", "Always 2083-01-05. Change it on the server if you need another."],
                  ["range", "–", <Link key="range" href="/docs/components/date-range-picker">The range picker</Link>],
                  ["multiple, disableDates, inline", "–", "Not there. Tell us if you need one."],
                ]}
              />
              <Text>jQuery’s <code>serialize()</code> skips every custom tag, so a form sent with it would lose the date. Use <code>FormData</code>, which has it:</Text>
              <CodeBlock code={ajax} />
            </>
          ),
        },
        {
          title: "Good to know",
          content: (
            <>
              <Text>A date that can’t be read stays as it is and is sent back, so that saving a form doesn’t wipe stored data. A <em>typed</em> one that is wrong is not sent: the field says so. Check dates on the server too.</Text>
              <Text>It needs Chrome 111, Firefox 113 or Safari 16.4, or newer.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
