# Changelog

New dates, holidays and fixes of the rules come with `npm update @himanchal/nepali-ui`. With shadcn/ui the components are copied into your project, so a fix in one of those reaches you only when you add the item again:

```bash
npx shadcn@latest add @nepali/nepali-date-picker
```

The CLI asks before it overwrites a file. If you have changed yours, commit it first and compare the two.

## 0.2.4, 3 January 2027

### New

- **Dates alone**, from `@himanchal/nepali-ui/date`: one file of 1.8 KB that loads nothing else, not even date-fns. It converts, adds days, months and years in BS, finds the first and last day of a month, and gives an age, or the weeks of a month to draw a calendar from. It also works in React Native. Dates are text, `2083-01-15`. [How to use it](https://nepali-ui.vercel.app/docs/date), also when you come from nepali-date-converter.

### Fixed

- **The HTML tags in your own tests.** In jsdom and happy-dom, which Jest and Vitest use, most tags stopped with an error as soon as they were on a page. Now all of them show there, take a value and say what is wrong. [What only a browser can test](https://nepali-ui.vercel.app/docs/html#in-your-own-tests)
- **`nepali-wheel-picker`** no longer needs `ResizeObserver`, which jsdom lacks.

## 0.2.3, 2 January 2027

### New

- **A light date field.** `<nui-date-field>` is one file of about 8 KB, typed or picked, for HTML, Laravel and Vue, and `NepaliDateField` from `@himanchal/nepali-ui/react` is the same for React 18 and 19, with types. It sends AD or BS, takes `min` and `max` (also `"today"`), follows the font, colours and dark mode of the page, and can be restyled with CSS. The other date fields stay as they are. [How to use it](https://nepali-ui.vercel.app/docs/date-field)

## 0.2.2, 2 January 2027

### With shadcn/ui: add your items once more

- The calendar, holidays and rules that an item brought as a copy now come from npm. In their place each item has files of one line, with the same names, so your imports keep working. A new year then arrives with `npm update @himanchal/nepali-ui`, and none of your files change.
- What you added before 0.2.2 still has its own copy. It works as before, but new dates don't reach it. Add the item once more and let the CLI overwrite the files in `lib`. If you have changed one of those, keep yours.

### New

- **Every field with a date** can give the Nepali date: `valueCalendar="bs"` in React, `value-calendar="bs"` on the HTML tags. A form and the text of `onValueChange` then have `2083-01-01`. A tag also reads its `value` in BS, and so does `<nui-date>`. AD stays the default. With shadcn/ui, add the item again to get it.
- **`toDateText`** and **`toRangeText`** take `"bs"` as a second argument.
- **npm**: every logic file is there by its own name, such as `@himanchal/nepali-ui/lib/nepali-date`.
- **npm**: the calendar, public holidays and festivals as JSON, and dates to test a converter with, for any language: `data/calendar.json`, `holidays.json`, `festivals.json` and `cases.json`.
- **`nepali-calendar`**, and so every picker with a calendar, and **`nepali-date-converter`** say “Estimated” (अनुमानित) for a year whose official calendar is not published yet. The HTML tags too.

### Fixed

- **`nepali-date-input`**, and so **`nepali-date-converter`** and **`nepali-citizenship-input`**: a whole date that is wrong or disabled, such as `2083-03-33`, clears the old date at once. Before, the old one stayed until you left the field, and the converter still showed its answer. Half a date changes nothing yet.

## 0.2.1, 30 December 2026

### New

- **`nepali-calendar`**, and so every picker with a calendar: a “Today” (आज) button below the days. It picks today, or goes to it where a range is picked. `showToday={false}` hides it. Let the CLI overwrite `nepali-picker-parts` when it asks, as “Clear” now stands beside it.
- **`nepali-fiscal-year-picker`**: “This year” (यो वर्ष) and “Last year” (गत वर्ष) in one press, and the title opens a list of years.

### Fixed

- **`nepali-date-input`**: spaces between the numbers work while you type, so `2083 1 15` is Baishakh 15. Before, it became Falgun 5 without a word. A pasted `2083-01-155` is wrong now, instead of being cut to the 15th.
- **`nepali-amount-input`**: “Rs. 500” typed over a selected 1,200 gives 500, not 1,200,500. A refused letter keeps the selection, there and in `nepali-date-input`, `nepali-land-area-input` and `nepali-national-id-input`. A pasted 12,345.678 is rounded to the paisa, “Rs. 5,000 only” is read, and `1,200.00` goes into a field without paisa.
- **`nepali-code-input`**: a whole code that is pasted takes the place of the digits already there.
- **`nepali-phone-sign-in`**: the code stays when the connection fails, and only empties when it is wrong. “Change number” no longer waits for the old answer.
- **Pickers and date fields** no longer crash on a `Date` that is none, such as `new Date("")`; it counts as no date. A date before BS 1975 shows as AD.
- **Shortcuts** in `nepali-date-picker` and `nepali-date-filter` stay within `startMonth` and `endMonth`.
- **`nepali-calendar`** with a list of years goes to 2100 BS. Before, it ended at this year. For a date of birth, end the list yourself with a fixed date, such as `endMonth={new Date(2027, 11, 31)}`.
- **`nepali-countdown`** counts to midnight of its `timeZone`, wherever the reader is.
- **`nepali-event-calendar`** and `placeEvents` show an event whose `to` is empty.
- **`nepali-timeline`** repeats no date heading after a step without a date.
- **`nepali-data-table`** finds an amount as it is shown, 1,234.50. At the first and last page, there and in the event calendar, the arrows keep the focus.
- **`nepali-time-input`** opens its list at the time in the field, or the last one before it, and says when a given time is outside `min` and `max`. The form is then not sent until the time is changed.
- **`nepali-wheel-picker`** follows a disabled `<fieldset>`.
- **`nepali-fiscal-year-picker`** takes `aria-label`, `aria-labelledby` and `aria-describedby`.
- **`nepali-form-steps`**: a double click on “Next” is one step. Before, the second click could submit the form.
- **`nepali-photo-input`**: the form waits while a photo opens. Before, it was sent without the photo. It follows a disabled `<fieldset>` too.
- **`nepali-phone`**: numbers of the areas 010 and 011 are split at the right place.
- **`nepali-text`**: a search finds काठमाडौँ and काठमाडौं with the same letters.
- **`nepali-name-input`** keeps your correction of a Nepali word when the same word is there twice.
- **`nepali-postal-code-input`**: a wrong code gives `{}`, so the address before it is not sent. The text stays, to be corrected.
- **`nepali-map-picker`** keeps the focus when a button goes away, and follows a disabled `<fieldset>`.
- **`nepali-bill-maker`** works by keyboard inside a shadow root, as in its tag, and a refused letter keeps the selection.
- **Screen readers** read our Nepali words as Nepali: with `locale="ne"`, a component says that it is in Nepali.
- **`nepali-date-input`**, also in `nepali-date-converter`: a tap on a field with a date selects it, so typing gives a new date. Before, typing did nothing until the old date was deleted.
- **`nepali-preeti-input`**: the button converts the whole text when nothing is selected, and leaves lines of English.
- **Tags**: an address or range that was encoded as JSON twice, as Laravel’s array cast does with text, is read.
- **Tags in Safari’s engine** (WebKit): a required field that is a button, a wheel, a map or a photo no longer vanishes while its message shows.
- **Tags with data** take JSON text as a property too, as Vue and Nuxt give it.
- **Tags and Enter**: `preventDefault()` of the page counts, and a form without a submit button is sent only if it has a single field, as in HTML.
- **Tags** keep their own look on a page with CSS for `*`, and for the tag itself, such as a font size or color; half-typed text goes when a script clears the field, and the label of a land area goes to its first number.

## 0.2.0, 30 December 2026

### Fixed

- **Fields in a form with an `action`** now show the `defaultValue` that the action returns. Before, they showed the one before it, and looked empty after the first submit. Add these again if you use them in such a form: `nepali-date-picker`, `nepali-date-input`, `nepali-fiscal-year-picker`, `nepali-address-picker`, `nepali-postal-code-input`, `nepali-amount-input`, `nepali-phone-input`, `nepali-text-input`, `nepali-name-input`, `nepali-search`, `nepali-map-picker`, `nepali-wheel-picker`, `nepali-date-filter`, `nepali-code-input`, `nepali-application-form`.
- **`nepali-date-input`** forgets text that was no date once it is given a new date.
- **`nepali-date`** no longer reads the AD years 0 to 99 as 1900 to 1999. They are outside the supported years, so the result is `null`.
- **`nepali-fiscal-year-picker`** with a label tells a screen reader which year is chosen.
- **`nepali-relative-time`** reads a time that ends in `+00` or `UTC`, as PostgreSQL writes it, on Nepal's clock. On a server in another zone it was a day behind before 5:45. The 30th of February with a time is no date any more.

### For any framework

The npm package `@himanchal/nepali-ui` has the functions for any JavaScript project, and fields as HTML tags for Vue, Laravel and plain HTML: `<nui-date-picker name="date">`. See [Laravel](https://nepali-ui.vercel.app/docs/laravel), [Vue](https://nepali-ui.vercel.app/docs/vue), [HTML and PHP](https://nepali-ui.vercel.app/docs/html) or [the functions](https://nepali-ui.vercel.app/docs/npm).

### Dates as text

A `Date` in JSON turns into UTC, so a day picked in Nepal could be saved as the day before. Every callback that gives a `Date` now also gives the AD day as text. Your code keeps working; save the text:

```tsx
<NepaliDatePicker onValueChange={(date, text) => save(text)} /> // "2026-12-29"
```

- `nepali-date-picker`, `nepali-date-input`, `nepali-date-converter`, `nepali-wheel-picker`, `nepali-fiscal-year-picker`, `nepali-event-calendar`, `nepali-activity-graph`: the second argument. Ranges give `{ from, to }`.
- `nepali-citizenship-input`: `issuedOn` as the second argument.
- `nepali-date-filter`, `nepali-leave-request`: the third argument.
- `toDateText` and `toRangeText` in `nepali-date` do the same for any `Date`.
- A handler of your own with a second parameter gets the text there. Wrap it: `onValueChange={(date) => save(date)}`.
- Let the CLI overwrite `nepali-date` when it asks: the components need its new functions.
- Tests of your own that check the exact arguments of these callbacks need the new one.

### New

- `nepali-date-converter`: BS and AD side by side
- `nepali-time-input`: a time with Nepali words for the part of the day
- `nepali-opening-hours`: opening hours, and whether it is open now in Nepal
- `nepali-leave-request`: leave in BS that counts the working days
- `nepali-national-id-input` and `nepali-citizenship-input`
- `nepali-photo-input`: a photo within the pixels and KB a form asks for
- `nepali-land-area`: ropani and bigha, with square feet and square metres
- `nepali-exchange-rates`: rates of Nepal Rastra Bank and a converter
- `nepali-bill-maker`: a form for a bill, which feeds the receipt
- `nepali-data-map`: provinces or districts shaded by a number
- `nepali-preeti-input`: offers to turn pasted Preeti text into Unicode
- `nepali-sms-input`: counts the parts of a text message
- `isCalculatedBSYear` in `nepali-date`: whether a year is worked out ahead, because its calendar is not published yet
- Blocks: `nepali-phone-sign-in`, `nepali-delivery-form` and `nepali-billing`, each a whole form with everything wired together
- Install commands use the short name `@nepali`

## 0.1.0, 27 December 2026

The first release, with 33 components and functions. See the [release notes](https://github.com/HimanchalK/Nepali-ui/releases/tag/v0.1.0).
