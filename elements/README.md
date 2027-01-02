# Nepali UI as HTML tags

Some of the library's components as tags, for Laravel Blade, Vue or a plain HTML page. One
module for each tag, with Preact and the CSS inside. The page needs no React and no Tailwind.
They are in the npm package `@himanchal/nepali-ui`, under `@himanchal/nepali-ui/elements`.

## Use

Load the script **before** your app, so that a framework sees the tags' properties.

```html
<script type="module" src="/nui/index.js"></script>

<label for="date">Date</label>
<nui-date-picker id="date" name="date" value="2026-04-14" required></nui-date-picker>
```

| Tag | `value` (text) |
|---|---|
| `nui-date-field` (`min`, `max`, `placeholder`) | `"2026-04-14"` (AD), typed or picked; light, see below |
| `nui-date-picker` | `"2026-04-14"` (AD) |
| `nui-amount-input` | `"1234567.5"` |
| `nui-phone-input` | `"+9779841234567"` (mobile numbers; a saved landline is shown and kept) |
| `nui-address-picker` | `'{"province":1,"district":4,"municipality":36,"ward":5}'` |
| `nui-date-input` | `"2026-04-14"` (AD), typed in BS |
| `nui-time-input` | `"19:30"` |
| `nui-date-range-picker`, `nui-date-filter` | `'{"from":"2026-04-14","to":"2026-04-20"}'` |
| `nui-text-input`, `nui-preeti-input`, `nui-sms-input` | the text (the last two are boxes of several lines) |
| `nui-national-id-input` | `"1234567890"` |
| `nui-postal-code-input` | `"30608"`, or `"3060816"` with the ward |
| `nui-name-input` | `'{"en":"Ram","ne":"राम"}'` |
| `nui-fiscal-year-picker` | `'{"from":"2025-07-17","to":"2026-07-16"}'` |
| `nui-land-area-input` | `"5476"` (square feet) |
| `nui-wheel-picker` | `"2026-04-14"` (AD) |
| `nui-code-input` (`length`, 6 if not given) | `"123456"` |
| `nui-citizenship-input` | `'{"number":"12-01-70-12345","district":"27","issuedOn":"2020-04-14","type":"descent"}'` |
| `nui-search` (`options`) | the chosen option's `value` |
| `nui-photo-input` (`width`, `height`, `min-kb`, `max-kb`) | sends a file, see below |
| `nui-bill-maker` (`vat-percent`) | `'{"items":[{"name":"Tea","rate":50,"quantity":2}],"discount":"5%","customer":{"name":"Sita"}}'` |
| `nui-map-picker` | `'{"province":3,"district":27}'` |

Dates are in AD. With `value-calendar="bs"`, a tag with a date reads and sends BS, `"2083-01-01"`.
Nothing tells the two apart, so an AD date given to such a tag is read as BS.

`value` is `""` for none. Several values are one JSON text with the component's own keys, so
that it is one form field, one column, and `old()` puts it back with no more code.

- **Search.** `options` is a list of names, or of `{value, label, description?, keywords?,
  disabled?}`, as JSON in the attribute or as `element.options = [...]`. Give a new list to
  change them.
- **Photo.** Sends a file under `name`, so the form needs `enctype="multipart/form-data"`.
  Like `<input type="file">`: the `value` attribute is ignored, a script can only empty it
  (`element.value = ""`), and `element.files` holds the photo. `width` and `height` are
  required.
- **Name, citizenship, bill, land area** have several fields: `change` comes when the whole
  tag is left, not each field.

They act as inputs do:

- Sent with the form under `name`. `required`, `disabled`, a disabled fieldset, reset,
  `<label>`, `focus()` and `checkValidity()` work.
- `input` and `change` fire when the user changes the value, not when a script does. Typed
  fields fire `change` when left, or on Enter, which also sends the form.
- The `value` attribute is the default: it stops showing once the user or a script sets the
  value, and reset returns to it.
- `locale="ne"` for Nepali. `aria-invalid`, `aria-label`, `aria-describedby` are passed on.
- Half a phone number is invalid even when not required, and so is other text that the
  component says is wrong. A required address needs all four lists, a required range both
  days, a required name both spellings, a required certificate all four parts.
- Given text that can be read is written the same way for all: `19:30:45` becomes `19:30`, a
  landline gets its `+977`, and keys of your own in the JSON of an address, a name or a bill are
  dropped, also if the user changes nothing. Keep such data in a field of its own.
- Given text that can't be read (`"2026-02-30"`, a year the calendar lacks) shows as empty
  but is **kept and sent**, so that saving a form does not wipe stored data. Validate on the
  server.

- **Light date field.** `nui-date-field` has no Preact and no Tailwind in it: one file that
  shares nothing with the others. It is restyled with CSS variables and `::part()`, takes `min`
  and `max` (a date or `"today"`), and has a React part, `@himanchal/nepali-ui/react`.

## Tags that only show something

No form fields. Data is JSON in an attribute, or a property of the same name in camel case
(`special-days`, `element.specialDays`), which takes the JSON text too. Give a new value to change it; pushing into the old
one is not seen. `locale="ne"` works on all. Wrong data shows nothing and logs one error;
only `http` and `https` links and pictures are used. Numbers may be text, as a database
sends a decimal.

In the page's own font, as text:

| Tag | Attributes |
|---|---|
| `nui-date` | `value` (AD, or BS with `value-calendar="bs"`), `format` |
| `nui-amount` | `value` (`"1234567.5"`) |
| `nui-relative-time` | `value` (`"2026-12-29"` or `"2026-12-29T10:00:00+05:45"`) |
| `nui-countdown` | `until` (the same). Words only: `SEE in <nui-countdown until="2027-04-02">` |

What can't be read shows as it came. The last two move with the time.

Drawn in a shadow root, with their own look:

| Tag | Data | Other attributes |
|---|---|---|
| `nui-event-calendar` | `events`: `[{id, title, from, to, description, color, holiday, href}]` | |
| `nui-upcoming-days` | `events`, the same | |
| `nui-receipt` | `bill`: the component's props, `{seller: {name, …}, date, items: [{name, rate, quantity, …}], vatPercent, …, layout}` | |
| `nui-date-converter` | | |
| `nui-timeline` | `items`: `[{id, title, date, description, status}]`, `status` `"done"`, `"current"` or `"upcoming"` | |
| `nui-opening-hours` | `hours`: all seven days, `{"sunday": {"from": "10:00", "to": "17:00"}, "saturday": "closed", …}`; `seasons`, `special-days` as in the component | |
| `nui-exchange-rates` | `rates`: `{date, rates: [{code, name, unit, buy, sell}]}`. It fetches nothing | |
| `nui-activity-graph` | `days`: `[{date, count, color, label}]`; `legend`: `[{color, label}]` | `aria-label` |
| `nui-data-table` | `columns`: `[{key, header, type, total, sortable, dateFormat}]`; `rows`: objects | `caption`, `search`, `page-size` |
| `nui-data-map` | `values`: `{"Kathmandu": 89.5, …}` | `caption`, `level="province"` |
| `nui-avatar` | | `name`, `src` |

```blade
<nui-receipt id="bill" bill='@json($bill)'></nui-receipt>
<button onclick="document.getElementById('bill').print('80mm 200mm')">Print</button>
```

`print()` opens the print dialog for that bill alone; the paper size may be left out.
The fields inside these tags are not fields of the page's form.

Not offered: the components' functions (a table's `cell` and `value`, `formatValue`,
`onSelectDate`), and the other options, such as the amount's `compact` and `paisa`, the
countdown's boxes, `timeZone`, `holidays` and `grouped` hours, `months` of the graph.
There is no tag for day notes or form steps, which need functions or children.

### Laravel

```blade
<nui-date-picker name="date" value="{{ old('date', $booking->date) }}" required></nui-date-picker>
<nui-address-picker name="address" value="{{ old('address', json_encode($user->address)) }}"></nui-address-picker>
```

Server rules used in the demo: `date_format:Y-m-d`, `numeric`, `regex:/^\+977\d{8,10}$/`,
`json`. `json` does not check the ids inside.

### Vue

```js
// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } } })
```

```vue
<nui-date-picker v-model="date" :disabled="off || null" name="date" />
<nui-event-calendar :events="events" />
```

If the script may arrive after Vue has drawn the page, or with Nuxt, write `:events.prop`, and keep
`|| null` on `disabled` and `required`: before the script, Vue writes `disabled="false"`,
which in HTML means disabled.

## Run

```sh
pnpm install            # in the repository root
npm ci && npm run build # here; writes ../build/elements
npm run typecheck
./setup-demo.sh         # fresh Laravel app beside the repository; needs php, composer, pnpm
npm run check           # here, after the build; CI runs it too
npm run check:laravel   # here, while `php artisan serve` runs in the app
```

`check-tags.mjs` and `check-display.mjs` need no server. `BASE` sets the Laravel address, `BROWSER=firefox` another
browser, `CHROME` a Chromium of your own.
`check-dom.mjs` needs no browser: it uses every tag in jsdom and happy-dom, as apps do in their own tests.

## Tested

| What | Chromium | Firefox | WebKit |
|---|---|---|---|
| `check-tags.mjs`: the first six tags, value, events, reset, validity, moving, two pickers, early properties | pass | pass | pass |
| `check-fields.mjs`: the other tags, the same steps, and what is their own | pass | pass, but for composing with an input method, which was tried in Chromium only | as Firefox |
| `check-display.mjs`: the tags that only show something, printing, New York time | pass | pass | pass |
| `check.mjs`: Laravel pages, plain and with Bootstrap 5.3 | pass | pass | not run |
| A Vue 3 app built with Vite, the script before and after it | pass | pass | not run |

In Firefox the Bootstrap comparison leaves out CSS variables, which it lists differently.

## Size

One module for each tag, with what they share in files of their own. Gzipped, with all it loads:

| Module | gzip |
|---|---|
| `date.js` | 9 KB |
| `amount.js` | 29 KB |
| `relative-time.js` | 32 KB |
| `countdown.js` | 33 KB |
| `avatar.js` | 37 KB |
| `national-id-input.js` | 39 KB |
| `timeline.js` | 43 KB |
| `phone-input.js` | 43 KB |
| `sms-input.js` | 44 KB |
| `amount-input.js` | 44 KB |
| `preeti-input.js` | 45 KB |
| `land-area-input.js` | 46 KB |
| `receipt.js` | 46 KB |
| `upcoming-days.js` | 47 KB |
| `activity-graph.js` | 47 KB |
| `time-input.js` | 47 KB |
| `photo-input.js` | 49 KB |
| `code-input.js` | 49 KB |
| `wheel-picker.js` | 51 KB |
| `opening-hours.js` | 52 KB |
| `bill-maker.js` | 53 KB |
| `event-calendar.js` | 54 KB |
| `exchange-rates.js` | 59 KB |
| `text-input.js` | 64 KB |
| `postal-code-input.js` | 63 KB |
| `search.js` | 64 KB |
| `address-picker.js` | 64 KB |
| `data-map.js` | 64 KB |
| `name-input.js` | 66 KB |
| `map-picker.js` | 69 KB |
| `data-table.js` | 75 KB |
| `fiscal-year-picker.js` | 80 KB |
| `date-picker.js` | 98 KB |
| `date-input.js` | 101 KB |
| `date-range-picker.js` | 98 KB |
| `date-converter.js` | 102 KB |
| `date-filter.js` | 99 KB |
| `citizenship-input.js` | 140 KB |
| `index.js`, all of them | 260 KB |

Each tag with a look of its own carries the CSS of all of them (12.7 KB), once for a page.

A new tag is a file in `tags/`. The build finds it.

## Not covered

- Not tried: Safari itself (its engine, WebKit, was), phones, a screen
  reader, Angular, Svelte, React, inside a Bootstrap modal, a real Nepali keyboard (composing
  was imitated in Chromium).
- The Nepali validation messages need a native reader.
- No `min`, `max`, `readonly`, dark theme, resend button on the code, leave request. Of the components' own options, the
  amount's `words` and `paisa`, the phone's `landline` and the address's `search` and
  `smallest` are not offered.
- `cloneNode()` copies the `value` attribute, not a value that was picked.
- The browser's Back button does not restore a value.
- Sizes in `rem` follow the page's root font size.
- The CSS needs Chrome 112, Firefox 113 or Safari 16.5 (from support tables).
- The build reads two things as text, the theme in `globals.css` and Tailwind's fallback.
  It stops with an error if either is no longer found.

## How it works

Each form tag is a form field itself (`static formAssociated`, `ElementInternals`), with the
library's component drawn in its shadow root. `field.tsx` holds what they share.

| Problem | What was done |
|---|---|
| The popup goes to `<body>`, outside the shadow root, unstyled | The build swaps in `popover.tsx`, without the portal |
| Without the portal, focus opens on the month button | `onOpenAutoFocus` is prevented |
| A shadow root ignores `@property`, so borders vanish | The build turns on Tailwind's fallback for old browsers |
| The theme is written for `:root` | The build rewrites it to `:host` |
| A page's `* { color: … }` beats `:host`, and what is inherited reaches the inside | Those properties are `!important` on `:host` |
| Safari's engine draws the message of an empty field in place of what is in its anchor | The anchor is an input, out of sight if there is no other |
| Preact writes `tabIndex` on an SVG path, which no key reaches | The map tag writes `tabindex` too |
| Preact leaves a refused letter in the code's box | The tag writes the code back |
| Preact runs effects after the next frame, too late for a form sent at once | `field.tsx` runs them at once |
| Inner fields fire their own `input` events | Stopped at the shadow root |
| Enter in a shadow root does not send the outer form | The tag presses the form's submit button. Without one, only a form with a single text field is sent, as HTML has it |
| Preact does not block `javascript:` links | The tag keeps only web links |

## Preact and the existing tests

All 1303 tests passed on React. On Preact 11.3.0, 112 failed, mostly because tests fire
`change` where Preact listens for `input`. With that shimmed, 12 failed: form reset in the
date picker (1), `useActionState`, which Preact lacks (1), stale "today" text, probably
(5), map arrow keys (2), phone-keyboard Nepali typing (1), home page demo (2). Measured in
the first experiment, not run again.
