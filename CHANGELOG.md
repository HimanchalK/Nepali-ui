# Changelog

You copy these components into your project, so a fix reaches you only when you add the item again:

```bash
npx shadcn@latest add @nepali/nepali-date-picker
```

The CLI asks before it overwrites a file. If you have changed yours, commit it first and compare the two.

## 0.2.1, 30 December 2026

### New

- **`nepali-calendar`**, and so every picker with a calendar: a “Today” (आज) button below the days. It picks today, or goes to it where a range is picked. `showToday={false}` hides it. Let the CLI overwrite `nepali-picker-parts` when it asks, as “Clear” now stands beside it.
- **`nepali-fiscal-year-picker`**: “This year” (यो वर्ष) and “Last year” (गत वर्ष) in one press, and the title opens a list of years.

### Fixed

- **`nepali-date-input`**, also in `nepali-date-converter`: a tap on a field with a date selects it, so typing gives a new date. Before, typing did nothing until the old date was deleted.
- **`nepali-preeti-input`**: the button converts the whole text when nothing is selected, and leaves lines of English.
- **Tags**: an address or range that was encoded as JSON twice, as Laravel’s array cast does with text, is read.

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
