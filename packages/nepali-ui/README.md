# @himanchal/nepali-ui

A Nepali date picker (Bikram Sambat, BS), a BS to AD converter and form fields for Nepal, for Laravel, Vue, React, plain HTML and Node.js: rupees, phone numbers, addresses, Nepali text and Preeti to Unicode. No framework needed. [Try every field](https://nepali-ui.vercel.app/docs/components).

```bash
npm install @himanchal/nepali-ui
```

```js
import { toAD, toBS } from "@himanchal/nepali-ui"

toBS("2026-04-14")              // "2083-01-01"
toBS("2026-04-14", "PPP", "ne") // "२०८३ वैशाख १"
toAD("2083-01-01")              // "2026-04-14"
```

Text goes in and text comes out, so no time zone can move a day. What is no date gives `null`. Dates from 1975 to 2100 BS are supported; `isCalculatedBSYear(year)` is true for years whose official calendar is not published yet.

`toBS` also takes text with a time from a database. A moment with a zone, such as `2026-04-13T18:15:00Z` or `2026-04-13 18:15:00+00`, is read on Nepal's clock. A `Date` is read on the clock of the machine: on a server outside Nepal, give it `date.toISOString()` if it holds a moment.

## Also in the box

```js
import { amountInWords, formatAmount, formatNepaliAddress, getHolidays, nepaliSlug, parsePhone, preetiToUnicode, sortNepali } from "@himanchal/nepali-ui"

formatAmount(150000)          // "1,50,000"
amountInWords(1500)           // "One thousand five hundred rupees only"
parsePhone("९८४१२३४५६७")      // "+9779841234567"
preetiToUnicode("g]kfn")      // "नेपाल"
nepaliSlug("मेरो नाम")         // "mero-naam"
sortNepali(["ज्ञान", "कमल"])   // ["कमल", "ज्ञान"]
```

And fiscal years, tithi, festivals, leave days, opening hours, land area, exchange rates, postal codes, citizenship and national ID numbers, search and SMS length. All of them are explained at [nepali-ui.vercel.app](https://nepali-ui.vercel.app/docs/text-functions). The documentation imports them from `@/lib/...`; here everything comes from `@himanchal/nepali-ui`.

A bundler keeps only what you use: converting dates adds about 7 KB (gzipped), `convertADToBS` alone half a KB.

## Fields as HTML tags

Dates, rupees, phone numbers, addresses, names, receipts, tables and more, for Vue, Laravel, plain HTML and others. They act as inputs do: `value`, `required`, `change`, labels, sent with the form.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/index.js"></script>

<nui-date-picker name="date" value="2026-04-14" required></nui-date-picker>
```

Or `import "@himanchal/nepali-ui/elements"`, or one tag, such as `import "@himanchal/nepali-ui/elements/date-picker"`. Step by step for [Laravel](https://nepali-ui.vercel.app/docs/laravel), [Vue](https://nepali-ui.vercel.app/docs/vue), [HTML and PHP](https://nepali-ui.vercel.app/docs/html) and [React without shadcn/ui](https://nepali-ui.vercel.app/docs/react), and [all tags](https://nepali-ui.vercel.app/docs/html-tags).

## Good to know

- [Common questions](https://nepali-ui.vercel.app/docs/questions), such as how to save a BS date in a database.
- Works in browsers, Node.js and on servers, with `import` and `require`. Types are included.
- `convertADToBS` and `convertBSToAD` count months from 0, like `Date`. `toBS` and `toAD` don't: `"2083-01-01"` is 1 Baishakh.
- Using React and shadcn/ui? The [components](https://nepali-ui.vercel.app/docs) bring these functions with them.
- `nepaliui` and `@nepali-ui/core` are other projects.

MIT. Built by [Himanchal Khatiwada](https://himanchalk.com.np).
