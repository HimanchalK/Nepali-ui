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

Two more tags:

```html
<nui-date value="{{ $invoice->date }}" locale="ne" format="PPP"></nui-date>
<nui-event-calendar events='@json($events)' locale="en"></nui-event-calendar>
```

- `nui-date` writes a saved AD date in BS, as text in the page's own font. What it can't
  read it shows as it came.
- Events: `id`, `title`, `from`, and optionally `to`, `description`, `color`, `holiday`,
  `href` (only `http` and `https` links are kept). Also as a property, `element.events = [...]`.
  Give a new array to change them; pushing into the old one is not seen.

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

`check-tags.mjs` needs no server. `BASE` sets the Laravel address, `BROWSER=firefox` another
browser, `CHROME` a Chromium of your own.

## Tested

| What | Chromium | Firefox |
|---|---|---|
| `check-tags.mjs`: every tag, value, events, reset, validity, moving, two pickers, early properties | pass | pass |
| `check.mjs`: Laravel pages, plain and with Bootstrap 5.3 | pass | pass |
| A Vue 3 app built with Vite, the script before and after it | pass | pass |

In Firefox the Bootstrap comparison leaves out CSS variables, which it lists differently.

## Size

One module for each tag, with what they share in files of their own. Gzipped, with all it loads:

| Module | gzip |
|---|---|
| `date.js` | 22.4 KB |
| `phone-input.js` | 35.8 KB |
| `amount-input.js` | 36.8 KB |
| `event-calendar.js` | 46.0 KB |
| `address-picker.js` | 55.7 KB |
| `date-picker.js` | 85.8 KB |
| `index.js`, all of them | 116.8 KB |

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
