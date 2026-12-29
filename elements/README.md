# Experiment: Nepali UI as HTML tags in Laravel Blade

**Answer: it works.** Two tags, `<nui-date-picker>` and `<nui-event-calendar>`, built from the
library's components as they are. The page needs no React and no Tailwind.

## Use

```blade
<script src="/nui.js" defer></script>

<label for="date">Date</label>
<nui-date-picker id="date" name="date" value="{{ old('date') }}" required></nui-date-picker>

<nui-event-calendar events='@json($events)'></nui-event-calendar>
```

- The picker sends `yyyy-MM-dd` (AD). Attributes: `name`, `value`, `required`, `disabled`,
  `aria-invalid`, `aria-label`.
- `$events` may be a filtered Collection; its keys are ignored.
- Each event: `id`, `title`, `from`, and optionally `to`, `description`, `color`, `holiday`, `href`.
  Build `$events` in the controller with only these fields; do not map inside `@json(...)`.
- Keep validating on the server: `required|date_format:Y-m-d`.

## Run

```sh
./setup-demo.sh            # fresh Laravel app beside the repository; needs php, composer, pnpm
npm run check              # in this folder, while `php artisan serve` runs in the app
```

`BASE` sets the address to check, `CHROME` the browser to drive.

## How the date gets into the form

A hidden input inside a shadow root is not part of the outer form. So the tag is a
form field itself (`static formAssociated`, `ElementInternals`): the browser asks it
for its value and sends it under `name`, and `required`, reset, `<label>` and a
disabled fieldset work as for an input. No extra elements in your page.
The CSS needs Chrome 112, Firefox 113 or Safari 16.5 (from support tables; older ones
were not tried).

## Results

Checked in Chromium, on a fresh Laravel app, without and with Bootstrap 5.3.

| Criterion | Plain | Bootstrap |
|---|---|---|
| Popup opens and closes, mouse and keyboard | pass | pass |
| Bootstrap leaves the design alone | | pass |
| Our CSS leaves the page alone | pass | pass |
| PHP receives the right date | pass | pass |
| Old value returns after a validation error | pass | pass |
| Calendar shows events from PHP | pass | pass |

Size of `nui.js`, one file with Preact and CSS inside: **259 KB, 85 KB gzipped, 75 KB brotli**.
Of that the CSS is 30 KB, 6.4 KB gzipped.

## Workarounds

| Problem | What was done |
|---|---|
| The popup goes to `<body>`, outside the shadow root, unstyled | The build swaps in `popover.tsx`, without the portal |
| Without the portal, focus opens on the month button | `onOpenAutoFocus` is prevented |
| A shadow root ignores `@property`, so borders vanish | The build turns on Tailwind's fallback for old browsers |
| On Preact the picker's own hidden input empties on reset | Not used; the tag holds the value |
| Preact does not block `javascript:` links | The tag keeps only `http` and `https` links |
| The theme is written for `:root` | The build rewrites it to `:host` |

## Not covered

- Not tried: Firefox, Safari, phones, a screen reader, inside a Bootstrap modal.
- Attributes are read once. No `change` event or `.value` property for scripts.
- The browser's Back button does not restore a picked date.
- Years outside the calendar show as no date, and the text is sent as it came.
- No range, `min`/`max`, Nepali language or dark theme.
- Sizes in `rem` follow the page's root font size.
- The build reads two things as text, the theme in `globals.css` and Tailwind's fallback.
  It stops with an error if either is no longer found.

## Before merging or pushing this branch

The repository's `tsc` also reads this folder, so `next build` fails where
`elements/node_modules` is missing. Add `"elements"` to `exclude` in the root
`tsconfig.json`. This was left alone, as no original file was to change.

## Preact and the existing tests

All 1303 tests pass on React. On Preact 11.3.0, 112 fail, mostly because tests fire
`change` where Preact listens for `input`. With that shimmed, 12 fail: form reset in the
date picker (1), `useActionState`, which Preact lacks (1), stale "today" text, probably
(5), map arrow keys (2), phone-keyboard Nepali typing (1), home page demo (2).
