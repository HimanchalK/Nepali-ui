export interface Question {
  question: string
  /** With `code` and [links](/docs) as in Markdown. Whole when read alone. */
  answer: string
  code?: { lang: "bash" | "html" | "tsx"; text: string }
}

/** What people ask a search engine or an assistant. For the page, its structured data and llms-full.txt. */
export const QUESTIONS: Question[] = [
  {
    question: "Which Nepali date picker works with React?",
    answer:
      "Nepali UI has a Bikram Sambat (BS) date picker for React. With shadcn/ui, one command copies its source into your project. Without shadcn/ui, the same picker is [an HTML tag from npm](/docs/react) for React 19. Both pick single dates and ranges, in English or Nepali. See the [date picker](/docs/components/date-picker).",
    code: { lang: "bash", text: "npx shadcn@latest add @nepali/nepali-date-picker" },
  },
  {
    question: "How do I add a Nepali date picker to Laravel?",
    answer:
      "Load one script and write `<nui-date-picker>` in your Blade form. It is sent like any input, as an AD date such as `2026-04-14`, so Laravel’s `date_format:Y-m-d` rule and a `DATE` column work as usual. If your table has Nepali dates, `value-calendar=\"bs\"` sends `2083-01-01`. The [Laravel guide](/docs/laravel) has old input and errors.",
    code: {
      lang: "html",
      text: `<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/date-picker.js"></script>

<nui-date-picker name="date" value="{{ old('date') }}" required></nui-date-picker>`,
    },
  },
  {
    question: "Is there a Nepali date picker for Vue or Nuxt?",
    answer:
      "Yes. Install `@himanchal/nepali-ui` and use `<nui-date-picker>` with `v-model`. The [Vue guide](/docs/vue) shows the one line of settings that Vue needs, and the plugin for Nuxt.",
    code: { lang: "html", text: `<nui-date-picker v-model="date" required />` },
  },
  {
    question: "Is there a Nepali date picker for plain HTML or PHP?",
    answer:
      "Yes. `<nui-date-picker>` is an HTML tag that needs one script, no jQuery and no build step. PHP reads the date from `$_POST` like any input. See [HTML and PHP](/docs/html).",
  },
  {
    question: "How do I convert BS to AD in JavaScript?",
    answer:
      "Use `toAD` and `toBS` from the npm package `@himanchal/nepali-ui`. They take text and give text, so no time zone can move the day, and give `null` for a date that does not exist. To convert a date by hand, use the [date converter](/docs/components/date-converter).",
    code: {
      lang: "tsx",
      text: `import { toAD, toBS } from "@himanchal/nepali-ui"

toAD("2083-01-01") // "2026-04-14"
toBS("2026-04-14") // "2083-01-01"
toBS("2026-04-14", "PPP", "ne") // "२०८३ वैशाख १"`,
    },
  },
  {
    question: "Should I save Nepali dates in BS or AD?",
    answer:
      "Save the AD date, as `YYYY-MM-DD` in a `DATE` column, and show it in BS. Databases can then sort and compare it, and count the days between two dates. BS months have 29 to 32 days, which a `DATE` column refuses. All fields here send AD. If your data is in BS already, they can send that: `valueCalendar=\"bs\"` in React, `value-calendar=\"bs\"` on the HTML tags. The [forms guide](/docs/forms#dates-in-bs) has more.",
  },
  {
    question: "Which years does the calendar cover?",
    answer:
      "1975 to 2100 BS, which is April 1918 to April 2044. Dates from 2084 BS are worked out ahead, and may move by a day once the official calendar is out. Until then the calendar and the converter call them “Estimated”. A new year comes with [an update](/docs/versions). The [sources](/docs/sources#dates) say how each year was checked.",
  },
  {
    question: "How do I convert Preeti to Unicode in code?",
    answer:
      "Use `preetiToUnicode`, and `unicodeToPreeti` for the way back. The text must be in Preeti as a whole, as nothing marks where English starts. You can also paste text into the [Preeti to Unicode converter](/docs/text-functions).",
    code: {
      lang: "tsx",
      text: `import { preetiToUnicode, unicodeToPreeti } from "@himanchal/nepali-ui"

preetiToUnicode("g]kfn ;/sf/") // "नेपाल सरकार"
unicodeToPreeti("नेपाल सरकार") // "g]kfn ;/sf/"`,
    },
  },
  {
    question: "How do I write rupees with lakh and crore commas?",
    answer:
      "Use `formatAmount` for the commas and `amountInWords` for a bill or cheque. For a form, the [rupee input](/docs/components/amount-input) puts the commas in while someone types.",
    code: {
      lang: "tsx",
      text: `import { amountInWords, formatAmount } from "@himanchal/nepali-ui"

formatAmount(12345678) // "1,23,45,678"
amountInWords(1500) // "One thousand five hundred rupees only"`,
    },
  },
  {
    question: "Is there an address field with all districts and municipalities of Nepal?",
    answer:
      "Yes. The [address picker](/docs/components/address-picker) has the 7 provinces, 77 districts, 753 local levels and their wards, step by step or found by name, in English and Nepali.",
  },
  {
    question: "Is Nepali UI free for commercial work?",
    answer:
      "Yes. It is free and open source under the MIT license, for commercial work too. The code is on [GitHub](https://github.com/HimanchalK/Nepali-ui).",
  },
  {
    question: "When is another package the better choice?",
    answer:
      "For converting dates in PHP, as the functions here are JavaScript: look for a BS date package on Packagist, and use the fields here for the form. And for fields in React Native, as those here are for the web. [The dates alone](/docs/date) work there too.",
  },
]

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g

/** Without the marks, for structured data. */
export const plainAnswer = (answer: string) => answer.replace(LINK, "$1").replace(/`/g, "")

/** An answer in pieces: text, code and links. */
export const answerParts = (answer: string) =>
  answer.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part) => {
    if (part.startsWith("`")) return { code: part.slice(1, -1) }
    const [, text, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part) ?? []
    return href ? { text, href } : { text: part }
  })
