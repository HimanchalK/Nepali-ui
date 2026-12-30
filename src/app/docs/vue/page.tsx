import Link from "next/link"

import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { TagNotes } from "@/components/docs/tag-notes"
import { SetupIs } from "@/components/site/setup"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/vue")

const config = `// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } } })`

const main = `// main.js, before your app
import "@himanchal/nepali-ui/elements/date-picker"
import "@himanchal/nepali-ui/elements/address-picker"

// or all of them
import "@himanchal/nepali-ui/elements"`

const form = `<script setup>
import { ref } from "vue"

const date = ref("2026-04-14") // AD, or "" for none
const address = ref("")

function save() {
  // { date: "2026-04-14", address: { province: 4, district: 38, … } }
  console.log({ date: date.value, address: JSON.parse(address.value) })
}
</script>

<template>
  <form @submit.prevent="save">
    <label for="date">Date</label>
    <nui-date-picker id="date" v-model="date" required />

    <label for="address">Address</label>
    <nui-address-picker id="address" v-model="address" locale="ne" required />

    <button>Save</button>
  </form>
</template>`

const range = `<script setup>
import { computed, ref } from "vue"

const text = ref("") // '{"from":"2026-04-14","to":"2026-04-20"}'
const stay = computed(() => (text.value ? JSON.parse(text.value) : null))
</script>

<template>
  <nui-date-range-picker v-model="text" aria-label="Stay" />
  <p v-if="stay">
    <nui-date :value="stay.from" /> to <nui-date :value="stay.to" />
  </p>
</template>`

const events = `<script setup>
const events = [{ id: "1", title: "Exam", from: "2027-04-20" }]
</script>

<template>
  <nui-event-calendar :events="events" />
</template>`

const nuxt = `// nuxt.config.ts
export default defineNuxtConfig({
  vue: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } },
})

// app/plugins/nepali-ui.client.ts
import "@himanchal/nepali-ui/elements"

export default defineNuxtPlugin(() => {})`

export default function Page() {
  return (
    <>
    <SetupIs setup="vue" />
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
              <Text>Import the ones you use before your app starts, so that Vue finds their properties:</Text>
              <CodeBlock code={main} />
            </>
          ),
        },
        {
          title: "Use in a form",
          content: (
            <>
              <CodeBlock lang="html" code={form} />
              <Text>The form isn’t sent while a <code>required</code> field is empty. To act on a choice at once, use <code>@change</code> or <code>watch</code>. <code>{'locale="ne"'}</code> gives Nepali words and digits.</Text>
            </>
          ),
        },
        {
          title: "Several values",
          content: (
            <>
              <Text>A range, an address or a name is one JSON text:</Text>
              <CodeBlock lang="html" code={range} />
            </>
          ),
        },
        {
          title: "Show data",
          content: (
            <>
              <Text>Tags that show something take lists as they are:</Text>
              <CodeBlock lang="html" code={events} />
              <Text>To change one, give a new list: <code>push()</code> into the old one isn’t seen.</Text>
            </>
          ),
        },
        {
          title: "Nuxt",
          content: (
            <>
              <CodeBlock code={nuxt} />
              <Text>The fields appear once the page has loaded, as they are drawn in the browser.</Text>
              <Text>Write <code>.prop</code> after a list or object, as in <code>{':events.prop="events"'}</code>, or it doesn’t arrive on the first load.</Text>
            </>
          ),
        },
        {
          title: "Good to know",
          content: (
            <>
              <Text>Types come with the package: a field is <code>{'HTMLElementTagNameMap["nui-date-picker"]'}</code>. To convert dates or write rupees in your own code, use the <Link href="/docs/npm">functions</Link>.</Text>
              <TagNotes />
            </>
          ),
        },
      ]}
    />
    </>
  )
}
