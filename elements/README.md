# Nepali UI as HTML tags

Some of the library's components as tags, for Laravel Blade, Vue or a plain HTML page. One
module for each tag, with Preact and the CSS inside. The page needs no React and no Tailwind.
Nothing is published yet.

## Use

Load the script **before** your app, so that a framework sees the tags' properties.

```html
<script type="module" src="/nui/index.js"></script>

<label for="date">Date</label>
<nui-date-picker id="date" name="date" value="2026-04-14" required></nui-date-picker>
```

| Tag | `value` (text) |
|---|---|
| `nui-date-picker` | `"2026-04-14"` (AD) |
| `nui-amount-input` | `"1234567.5"` |
| `nui-phone-input` | `"+9779841234567"` (mobile numbers; a saved landline is shown and kept) |
| `nui-address-picker` | `'{"province":1,"district":4,"municipality":36,"ward":5}'` |

`value` is `""` for none. The address is one JSON text, so that it is one form field, one
column, and `old()` puts it back with no more code.

They act as inputs do:

- Sent with the form under `name`. `required`, `disabled`, a disabled fieldset, reset,
  `<label>`, `focus()` and `checkValidity()` work.
- `input` and `change` fire when the user changes the value, not when a script does. Typed
  fields fire `change` when left, or on Enter, which also sends the form.
- The `value` attribute is the default: it stops showing once the user or a script sets the
  value, and reset returns to it.
- `locale="ne"` for Nepali. `aria-invalid`, `aria-label`, `aria-describedby` are passed on.
- Half a phone number is invalid even when not required. A required address needs all four
  lists.
- Given text that can't be read (`"2026-02-30"`, a year the calendar lacks) shows as empty
  but is **kept and sent**, so that saving a form does not wipe stored data. Validate on the
  server.

## Tags that only show something

No form fields. Data is JSON in an attribute, or a property of the same name in camel case
(`special-days`, `element.specialDays`). Give a new value to change it; pushing into the old
one is not seen. `locale="ne"` works on all. Wrong data shows nothing and logs one error;
only `http` and `https` links and pictures are used. Numbers may be text, as a database
sends a decimal.

In the page's own font, as text:

| Tag | Attributes |
|---|---|
| `nui-date` | `value` (AD), `format` |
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

If the script may arrive after Vue has drawn the page, write `:events.prop`, and keep
`|| null` on `disabled` and `required`: before the script, Vue writes `disabled="false"`,
which in HTML means disabled.

## Run

```sh
pnpm install            # in the repository root
npm ci && npm run build # here; writes ../build/elements
npm run typecheck
./setup-demo.sh         # fresh Laravel app beside the repository; needs php, composer, pnpm
npm run check           # here, while `php artisan serve` runs in the app
```

`check-tags.mjs` and `check-display.mjs` need no server. `BASE` sets the Laravel address, `BROWSER=firefox` another
browser, `CHROME` a Chromium of your own.

## Tested

| What | Chromium | Firefox |
|---|---|---|
| `check-tags.mjs`: every tag, value, events, reset, validity, moving, two pickers, early properties | pass | pass |
| `check-display.mjs`: the tags that only show something, printing, New York time | pass | pass |
| `check.mjs`: Laravel pages, plain and with Bootstrap 5.3 | pass | pass |
| A Vue 3 app built with Vite, the script before and after it | pass | pass |

In Firefox the Bootstrap comparison leaves out CSS variables, which it lists differently.

## Size

One module for each tag, with what they share in files of their own. Gzipped, with all it loads:

| Module | gzip |
|---|---|
| `date.js` | 26.3 KB |
| `avatar.js` | 35.6 KB |
| `phone-input.js`, `amount-input.js`, `amount.js`, `timeline.js` | 39–41 KB |
| `receipt.js`, `relative-time.js`, `countdown.js`, `upcoming-days.js`, `activity-graph.js` | 44–46 KB |
| `opening-hours.js`, `event-calendar.js`, `exchange-rates.js`, `address-picker.js` | 49–60 KB |
| `data-map.js`, `data-table.js` | 63, 70 KB |
| `date-picker.js`, `date-converter.js` | 91, 95 KB |
| `index.js`, all of them | 183 KB |

The one stylesheet (10.5 KB of each) grows with every component, and every module has it.

A new tag is a file in `tags/`. The build finds it.

## Not covered

- Not tried: Safari (WebKit would not start here: system libraries missing), phones, a screen
  reader, Angular, Svelte, React, inside a Bootstrap modal, a Nepali keyboard (IME).
- The Nepali validation messages need a native reader.
- No `min`, `max`, `readonly`, date range, dark theme. Of the components' own options, the
  amount's `words` and `paisa`, the phone's `landline` and the address's `search` and
  `smallest` are not offered.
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
| Inner fields fire their own `input` events | Stopped at the shadow root |
| Enter in a shadow root does not send the outer form | The tag presses the form's submit button |
| Preact does not block `javascript:` links | The tag keeps only web links |

## Preact and the existing tests

All 1303 tests passed on React. On Preact 11.3.0, 112 failed, mostly because tests fire
`change` where Preact listens for `input`. With that shimmed, 12 failed: form reset in the
date picker (1), `useActionState`, which Preact lacks (1), stale "today" text, probably
(5), map arrow keys (2), phone-keyboard Nepali typing (1), home page demo (2). Measured in
the first experiment, not run again.
