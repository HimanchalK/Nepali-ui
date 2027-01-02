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

### Dates alone, in 1.8 KB

`@himanchal/nepali-ui/date` is one file that loads nothing else, with the same conversion:

```js
import { addBSMonths, getBSAge, lastDayOfBSMonth, toBS } from "@himanchal/nepali-ui/date"

addBSMonths("2083-01-15", 1)         // "2083-02-15"
lastDayOfBSMonth("2083-01-15")       // "2083-01-31"
getBSAge("2058-03-12", "2083-09-18") // { years: 25, months: 6, days: 6 }
```

Also `toAD`, `addBSDays`, `addBSYears`, `firstDayOfBSMonth`, and `getBSMonthWeeks` for a calendar of your own. [All of them](https://nepali-ui.vercel.app/docs/date), also when you come from nepali-date-converter.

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

And fiscal years, tithi, festivals, leave days, opening hours, land area, exchange rates, postal codes, citizenship and national ID numbers, search and SMS length. All of them are explained at [nepali-ui.vercel.app](https://nepali-ui.vercel.app/docs/text-functions). The documentation imports them from `@/lib/...`; here everything comes from `@himanchal/nepali-ui`. What the main entry leaves out is under `@himanchal/nepali-ui/lib/...`, by the same file names.

A bundler keeps only what you use: converting dates adds about 7 KB (gzipped), `convertADToBS` alone half a KB.

## Fields as HTML tags

Dates, rupees, phone numbers, addresses, names, receipts, tables and more, for Vue, Laravel, plain HTML and others. They act as inputs do: `value`, `required`, `change`, labels, sent with the form.

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/date-picker.js"></script>

<nui-date-picker name="date" value="2026-04-14" required></nui-date-picker>
```

A date is in AD. With `value-calendar="bs"` the tag reads and sends BS, `2083-01-01`.

For a date alone there is a light field of 8 KB, typed or picked, which follows the look of your page: `<nui-date-field>` from `elements/date-field.js`, or in React 18 and 19:

```tsx
import { NepaliDateField } from "@himanchal/nepali-ui/react"

<NepaliDateField name="born" max="today" onValueChange={setBorn} />
```

[How to use it](https://nepali-ui.vercel.app/docs/date-field), also when you come from the jQuery-style picker.

Each tag has a script of its own, and `elements/index.js` loads them all. With a bundler, `import "@himanchal/nepali-ui/elements/date-picker"`, or `import "@himanchal/nepali-ui/elements"` for all. Step by step for [Laravel](https://nepali-ui.vercel.app/docs/laravel), [Vue](https://nepali-ui.vercel.app/docs/vue), [HTML and PHP](https://nepali-ui.vercel.app/docs/html) and [React without shadcn/ui](https://nepali-ui.vercel.app/docs/react), and [all tags](https://nepali-ui.vercel.app/docs/html-tags).

## The data, for any language

The calendar, public holidays and festivals are also there as JSON, for Python, PHP, Flutter or anything else that reads it:

| File | What is in it |
| --- | --- |
| `data/calendar.json` | The length of every BS month from 1975 to 2100, and `firstDay`, the AD date of 1 Baishakh 1975. That is all a converter needs. After `lastPublishedYear` the months are estimated. |
| `data/holidays.json` | Public holidays by BS year, whom each is for, and what has no date yet |
| `data/festivals.json` | Festivals by BS year |
| `data/cases.json` | Dates in BS and AD, and texts that are no date, to test your converter with |

```
https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/data/calendar.json
```

Dates are BS, as `2083-01-18`, with months from 1. A year that is missing from the holidays is not published yet, which is not the same as a year without holidays.

## New years

The government publishes the calendar and the holidays of a BS year shortly before it starts. They come as a patch: run `npm update @himanchal/nepali-ui`, or let a tool such as Dependabot do it. A page with the script from `@0.2` gets them by itself, within about a week.

## Good to know

- [Common questions](https://nepali-ui.vercel.app/docs/questions), such as how to save a BS date in a database.
- Works in browsers, Node.js and on servers, with `import` and `require`. Types are included.
- `convertADToBS` and `convertBSToAD` count months from 0, like `Date`. `toBS` and `toAD` don't: `"2083-01-01"` is 1 Baishakh.
- Using React and shadcn/ui? The [components](https://nepali-ui.vercel.app/docs) bring these functions with them.
- `nepaliui` and `@nepali-ui/core` are other projects.

MIT. Built by [Himanchal Khatiwada](https://himanchalk.com.np).
