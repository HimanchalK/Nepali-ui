# Nepali UI

[![npm](https://img.shields.io/npm/v/%40himanchal%2Fnepali-ui)](https://www.npmjs.com/package/@himanchal/nepali-ui) [![MIT license](https://img.shields.io/npm/l/%40himanchal%2Fnepali-ui)](LICENSE)

Form fields and components for Nepal, for React with [shadcn/ui](https://ui.shadcn.com), Laravel, Vue and plain HTML: Bikram Sambat (BS) date pickers and an event calendar, a Nepali text input for any keyboard, address and map pickers, rupee and phone inputs, tables that sort क to ज्ञ, receipts and tax invoices, and functions such as Preeti to Unicode and back.

Try every field at [nepali-ui.vercel.app](https://nepali-ui.vercel.app). Switch between ENG and NP at the top to see the components, and their code, in either language.

> **More components are on the way.** The library is still growing. See [What comes next](#what-comes-next).

The calendar is styled after the printed Nepali wall calendar. Saturdays are red, the AD date sits in small print beside each BS date, and the day you pick gets a pen ring.

Everything works in English and Nepali. With shadcn/ui the source of the components is copied into your project and uses your theme colours, and the calendar and the rules under them come from npm. Everywhere else the fields come as HTML tags from [npm](https://www.npmjs.com/package/@himanchal/nepali-ui).

![The Nepali UI home page, with a Nepali membership form beside a morning sky](public/og-image.png)

## Install

| You build with | You install | You get |
| --- | --- | --- |
| React with shadcn/ui | the command below | the source, in your project, to change |
| [Laravel](https://nepali-ui.vercel.app/docs/laravel), [Vue](https://nepali-ui.vercel.app/docs/vue), [HTML or PHP](https://nepali-ui.vercel.app/docs/html), [React without shadcn/ui](https://nepali-ui.vercel.app/docs/react) | `npm install @himanchal/nepali-ui`, or one script | the same fields as HTML tags |
| Any JavaScript, [only the functions](https://nepali-ui.vercel.app/docs/npm) | `npm install @himanchal/nepali-ui` | dates, rupees, phone numbers, Preeti |

For React with shadcn/ui and Tailwind CSS 4:

```bash
npx shadcn@latest add @nepali/nepali-date-picker
```

For a page without a build step, in Laravel, PHP or HTML:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/date-picker.js"></script>

<nui-date-picker name="date" required></nui-date-picker>
```

Only need a date? [`<nui-date-field>`](https://nepali-ui.vercel.app/docs/date-field) does that in 8 KB, and has a React component too.

Each tag has a script of its own. `elements/index.js` loads them all, about 260 KB gzipped, against 98 KB for the date picker.

**Using it already?** From 0.2.2 a new year's calendar and holidays reach you with an update of the npm package, also with shadcn/ui. The [changelog](CHANGELOG.md) names every change.

- **shadcn/ui:** `npm update @himanchal/nepali-ui` for the calendar, holidays and rules. For a fix in a component, add the item again with the same command; it asks before it overwrites a file. Items you added before 0.2.2 need that once.
- **npm:** `npm update @himanchal/nepali-ui`
- **The script:** `@0.2` in the address gets it by itself, within about a week.

The names below are for `shadcn add`. The tags have [a list of their own](https://nepali-ui.vercel.app/docs/html-tags).

| Item | What you get |
| --- | --- |
| `nepali-date-picker` | `NepaliDatePicker`, `NepaliDateRangePicker` and the calendar |
| `nepali-date-input` | `NepaliDateInput`, a text field for typed dates, and everything above |
| `nepali-date-converter` | `NepaliDateConverter`, BS and AD side by side: type either one and the other follows |
| `nepali-fiscal-year-picker` | `NepaliFiscalYearPicker` for a fiscal year, quarter or month, and functions for them |
| `nepali-address-picker` | `NepaliAddressPicker` for province, district, municipality and ward, and the lists behind it |
| `nepali-postal-code-input` | `NepaliPostalCodeInput`, the postal code of 2025 with 5 or 7 digits, which fills in the address and the other way round |
| `nepali-amount-input` | `NepaliAmountInput` for rupees, with lakh and crore commas, and functions for formatting and words |
| `nepali-phone-input` | `NepaliPhoneInput`, and functions to read and format phone numbers |
| `nepali-national-id-input` | `NepaliNationalIdInput`, the 10 digits of a National Identity Number, and functions to read, format and mask it |
| `nepali-text-input` | `NepaliTextInput`, which turns romanized Nepali into Devanagari as you type |
| `nepali-name-input` | `NepaliNameInput`, a name in English and Nepali: type one and the other is written |
| `nepali-preeti-input` | `NepaliPreetiInput`, a text area that offers to turn pasted Preeti text into Unicode, with a preview and undo |
| `nepali-date-filter` | `NepaliDateFilter`, a bar with today, this month, this fiscal year or dates of your own |
| `nepali-leave-request` | `NepaliLeaveRequest` and `countLeaveDays`: the working days that a leave takes, and which days are left out and why |
| `nepali-wheel-picker` | `NepaliWheelPicker`, year, month and day on wheels, for a date of birth on a phone |
| `nepali-time-input` | `NepaliTimeInput`, a time typed or chosen from a list. १९:०० is बेलुकी ७:००, and it asks when ७:०० has no word |
| `nepali-search` | `NepaliSearch`, a dropdown where typing "shrestha" finds श्रेष्ठ in your own list |
| `nepali-code-input` | `NepaliCodeInput`, a code from a text message in either kind of digits, with "send again" |
| `nepali-sms-input` | `NepaliSmsInput`, a text message with the number of parts it is sent as, and `countSms` for the server |
| `nepali-citizenship-input` | `NepaliCitizenshipInput`, the number, district, date and type of a citizenship certificate |
| `nepali-form-steps` | `NepaliStepForm` and `NepaliSteps`, a long form in steps, १, २, ३ |
| `nepali-display` | `NepaliDate`, `NepaliRelativeTime` ("३ दिन अघि") and `NepaliAmount` for tables and text |
| `nepali-avatar` | `NepaliAvatar`, a photo or initials. श्रेष्ठ is श्रे, not श |
| `nepali-photo-input` | `NepaliPhotoInput`, a photo for an application form, cropped and saved as a JPEG within the pixels and KB you set |
| `nepali-map-picker` | `NepaliMapPicker`, a province or district chosen on a map of Nepal |
| `nepali-data-map` | `NepaliDataMap`, provinces or districts shaded by your numbers, with a legend and a table |
| `nepali-land-area` | `NepaliLandAreaInput`, land in ropani, aana, paisa and daam or in bigha, kattha and dhur, with square feet and square metres |
| `nepali-data-table` | `NepaliDataTable`, a table that sorts क to ज्ञ, finds names in either script and shows BS dates |
| `nepali-receipt` | `NepaliReceipt`, a paper bill or tax invoice with a BS date, VAT and the amount in words, and `printReceipt` |
| `nepali-bill-maker` | `NepaliBillMaker`, a form for writing a bill, with a discount, VAT and the buyer’s PAN. Its value goes into `NepaliReceipt` |
| `nepali-exchange-rates` | `NepaliExchangeRates` and `NepaliCurrencyConverter`, with the day’s rates of Nepal Rastra Bank, and `fetchExchangeRates` |
| `nepali-event-calendar` | `NepaliEventCalendar`, a BS month with your own events and holidays on it |
| `nepali-tithi` | `getTithi` and `tithiInfo`: the tithi of any day, on its own or in the calendars |
| `nepali-holidays` | `getHolidays` and `holidayInfo`: public holidays from the Gazette, with who each is for |
| `nepali-festivals` | `getFestivals` and `festivalInfo`: festivals on the days of the official Panchangam |
| `nepali-upcoming-days` | `NepaliUpcomingDays`, the next holidays, festivals and events, with long weekends |
| `nepali-opening-hours` | `NepaliOpeningHours`, the week’s hours of a shop or office, and whether it is open now in Nepal |
| `nepali-timeline` | `NepaliTimeline`, the steps of an application or a history, with BS dates |
| `nepali-activity-graph` | `NepaliActivityGraph`, a square for each day by BS month, for attendance or habits |
| `nepali-countdown` | `NepaliCountdown`, "SEE सुरु हुन १२ दिन बाँकी" |
| `nepali-application-form` | A whole application form that uses the fields above |
| `nepali-phone-sign-in` | `NepaliPhoneSignIn`, a mobile number, then the code sent to it |
| `nepali-delivery-form` | `NepaliDeliveryForm`, who gets a parcel and where, down to the ward and a landmark |
| `nepali-billing` | `NepaliBilling`: write a bill, save it, print it with its number, start the next |
| `nepali-calendar` | `NepaliCalendar` only |
| `nepali-date` | Conversion, formatting and parsing only, no React |
| `nepali-digits` | "२०८३" to "2083" and back, and `parseNepaliNumber` |
| `nepali-preeti` | `preetiToUnicode`: "g]kfn" to नेपाल, and `unicodeToPreeti` for the way back |
| `nepali-slug` | `nepaliSlug`: "मेरो नाम" to "mero-naam" |

Works with the Radix and Base UI versions of shadcn/ui.

## Use

```tsx
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

const [day, setDay] = React.useState<string>() // "2026-12-29", in AD

<NepaliDatePicker onValueChange={(date, text) => setDay(text)} />
<NepaliDatePicker locale="ne" captionLayout="dropdown" />
<NepaliDatePicker disabled={(date) => date > new Date()} />
<NepaliDateRangePicker shortcuts /> // this month, last 30 days, this fiscal year
```

These go in a client component (`"use client"`).

`disabled` takes a function or an object. When the limit is today, use the function:

```tsx
<NepaliDatePicker disabled={(date) => date > new Date()} />  // yes
<NepaliDatePicker disabled={{ after: new Date() }} />        // may stop `next build`
```

The object reads the clock while the page is prerendered. That stops the build in projects with `cacheComponents` on, the default for new Next.js apps. The function reads it in the browser. For a fixed date, the object is fine. The list of years of `captionLayout="dropdown"` goes to 2100 BS. For a date of birth, end it with a fixed date, such as `endMonth={new Date(2027, 11, 31)}`.

In a form, `name` sends the AD date as `2024-04-27`, and `required` works as on a native input. Range and fiscal year pickers send `name-from` and `name-to`.

If your data is in BS, `valueCalendar="bs"` sends `2081-01-15`, and `onValueChange` gives that as text. Every field with a date takes it. On the HTML tags it is `value-calendar="bs"`.

Other props are passed to the calendar, which takes the props of [React DayPicker](https://daypicker.dev). Set `showGregorian={false}` to hide the AD dates.

```tsx
import { NepaliDateConverter } from "@/components/ui/nepali-date-converter"

<NepaliDateConverter defaultValue={new Date(2026, 3, 14)} /> // 1 Baishakh 2083
<NepaliDateConverter locale="ne" timeZone="Asia/Kathmandu" />
```

```tsx
import { NepaliFiscalYearPicker } from "@/components/ui/nepali-fiscal-year-picker"

const [period, setPeriod] = React.useState<FiscalPeriod>() // { from: Date, to: Date }

<NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />
<NepaliFiscalYearPicker smallest="year" locale="ne" />
```

```tsx
import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"
import { formatNepaliAddress, formatShortAddress } from "@/lib/nepali-address"

const [address, setAddress] = React.useState<NepaliAddress>({}) // ids

<NepaliAddressPicker value={address} onValueChange={setAddress} />
<NepaliAddressPicker search /> // "birtamod 5" fills in all four
<NepaliAddressPicker smallest="district" locale="ne" />

formatNepaliAddress(address) // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"
formatShortAddress(address)  // "Pokhara-6, Kaski"
```

```tsx
import { NepaliPostalCodeInput } from "@/components/ui/nepali-postal-code-input"
import { getPostalCode, parsePostalCode } from "@/lib/nepali-postal"

// Shares its value with the address picker. Each fills in the other.
<NepaliPostalCodeInput value={address} onValueChange={setAddress} />

getPostalCode(address)                 // "40504"
getPostalCode(address, { ward: true }) // "4050406"
```

Nepal got new postal codes in 2025, and the old ones are still all over the internet:

| Kind | Example | What it is |
| --- | --- | --- |
| New | `30608` | The municipality, here Kathmandu. The one for most forms |
| New, with ward | `3060816` | The same, and then the ward: ward 16 |
| Old | `44600` | A post office, from 1991. No longer in use |

The field takes both new kinds. For an old code it says which district it was from, and `parsePostalCode` returns `null`.

```tsx
import { NepaliAmountInput } from "@/components/ui/nepali-amount-input"
import { amountInWords, formatAmount } from "@/lib/nepali-amount"

const [amount, setAmount] = React.useState<number>() // in rupees

<NepaliAmountInput value={amount} onValueChange={setAmount} words />
<NepaliAmountInput locale="ne" paisa={false} />

formatAmount(1234567)       // "12,34,567"
amountInWords(150000, "ne") // "एक लाख पचास हजार रुपैयाँ मात्र"
```

```tsx
import { NepaliPhoneInput } from "@/components/ui/nepali-phone-input"

const [phone, setPhone] = React.useState<string>() // "+9779841234567"

<NepaliPhoneInput value={phone} onValueChange={setPhone} />
<NepaliPhoneInput landline />
```

```tsx
import { NepaliTextInput } from "@/components/ui/nepali-text-input"
import { suggestWords, toNepaliText } from "@/lib/nepali-text"

const [text, setText] = React.useState("")

<NepaliTextInput value={text} onValueChange={setText} />
<NepaliTextInput rows={4} />
<NepaliTextInput defaultScript="layout" /> // Romanized Unicode keyboard layout

// A menu in the field explains the ways to type, and a hint shows until the
// first word was written. Turn the hint off, or put both in Nepali:
<NepaliTextInput hint={false} />
<NepaliTextInput locale="ne" />

toNepaliText("mero naam sita ho") // "मेरो नाम सीता हो"
suggestWords("thulo")             // ["ठूलो", "थुलो", "ठुलो"]
```

```tsx
import { NepaliNameInput } from "@/components/ui/nepali-name-input"
import { NepaliSearch } from "@/components/ui/nepali-search"

<NepaliNameInput name="father" /> // sends father-en and father-ne
<NepaliSearch options={["सीता श्रेष्ठ", "राम थापा"]} /> // "shrestha" finds the first
```

```tsx
import { NepaliAmount, NepaliDate } from "@/components/ui/nepali-display"
import { NepaliRelativeTime } from "@/components/ui/nepali-relative-time"

<NepaliDate value="2024-04-27" locale="ne" />    // २०८१ वैशाख १५
<NepaliRelativeTime value={paidAt} locale="ne" /> // ३ दिन अघि
<NepaliAmount value={1234567} compact />         // Rs. 12.35 lakh
```

Tithi, holidays and festivals are add-ons. The calendars and pickers bring none of them, and take what you add through `dayInfo`:

```tsx
import { NepaliCalendar } from "@/components/ui/nepali-calendar"
import { NepaliDayNotes } from "@/components/ui/nepali-day-notes"
import { joinDays } from "@/lib/nepali-day-info"
import { festivalInfo } from "@/lib/nepali-festivals"
import { holidayInfo } from "@/lib/nepali-holidays"
import { tithiInfo } from "@/lib/nepali-tithi"

const dayInfo = joinDays(holidayInfo(), festivalInfo, tithiInfo) // or any one of them

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  dayInfo={dayInfo}
  footer={<NepaliDayNotes date={date} dayInfo={dayInfo} />}
/>
```

Holidays and festivals are there for 2083 BS. A year is added once it is published, never guessed.

Colours come from your theme: `--primary` for the ring and ranges, `--muted` for today. The install adds one more, `--saturday`.

```ts
import { convertADToBS, convertBSToAD, formatBSDate, parseBSDate } from "@/lib/nepali-date"

convertADToBS(new Date(2024, 3, 13))            // { year: 2081, month: 0, day: 1 }
convertBSToAD({ year: 2081, month: 0, day: 1 }) // Date for 13 April 2024
formatBSDate(date, "PPP")                       // "Baishakh 1st, 2081"
parseBSDate("2081-01-15")                       // Date for 27 April 2024
```

- Months count from 0, like `Date.getMonth()`.
- 1975 to 2100 BS is supported. Conversions return `null` outside it. Years from 2084 are projections until the official calendar is published, and `isCalculatedBSYear(year)` is true for them. The calendar and the converter call them “Estimated”.
- A picked date is local midnight. Save the text that `onValueChange(date, text)` also gives, such as `"2024-04-27"`, or `toDateText(date)`. `toISOString()` and JSON give the previous day in Nepal.
- `NepaliDateInput` adds the dashes while you type: `20810115` becomes `2081-01-15`.
- `NepaliDateInput` marks text that is not a valid, enabled date as invalid when it loses focus. Its value becomes `undefined` as soon as a whole date is wrong.
- On a prerendered page without `cacheComponents`, an inline `NepaliCalendar` highlights the day of the build until it hydrates. Load it on the client only, or pass `today`. With `cacheComponents`, it appears once the page has loaded.

## What comes next

More components will be added. Finance tools for Nepal are planned next.

Each new item is added to the same registry, so you install it with the same command. A component you have copied does not change until you add it again. The calendar, holidays and rules update with the npm package, as any other. The [changelog](CHANGELOG.md) says what is new and what was fixed.

Missing something, or found a mistake? [Open an issue](https://github.com/HimanchalK/Nepali-ui/issues).

## Develop

The registry source is in `src/registry/nepali`, listed in `registry.json`. The rest of `src` is the documentation site.

```bash
pnpm dev
pnpm test       # and pnpm test:tz for six time zones
pnpm typecheck
pnpm lint
pnpm exec shadcn registry validate
```

`pnpm build` takes the logic out of the shadcn items and lets them import it from npm (`scripts/registry-from-npm.mjs`). So publish the npm package first, and push after that. `node scripts/rehearse-update.mjs` tries a release on this machine, in new apps and old ones.

To try an item in another project before pushing, with its logic inside:

```bash
pnpm exec shadcn build -o /tmp/r
npx shadcn@latest add /tmp/r/nepali-date-picker.json
```

## Sources and license

What the dates, tax rules and other facts are based on is listed at [nepali-ui.vercel.app/docs/sources](https://nepali-ui.vercel.app/docs/sources).

The address data comes from [local-states-nepal](https://github.com/sagautam5/local-states-nepal) (MIT, Sagar Gautam), with spelling corrections. The map comes from [nepal-geojson](https://github.com/Acesmndr/nepal-geojson) (MIT, Aashish Manandhar), simplified. The Preeti keys were checked against [preeti2unicode](https://www.npmjs.com/package/preeti2unicode) and [nepali-keyboard-layouts](https://www.npmjs.com/package/nepali-keyboard-layouts) (both MIT).

MIT. Made by [Himanchal Khatiwada](https://himanchalk.com.np).
