export interface Tag {
  name: string
  /** For a field, what the form sends. For the others, the attribute with the data. */
  value: string
  about: string
  /** Ready to paste. */
  example: string
}

const field = (
  name: string,
  value: string,
  about: string,
  /** The `name` and what else it needs. */
  attributes: string
): Tag => ({ name, value, about, example: `<${name} ${attributes}></${name}>` })

const shown = field

/** Tags that are fields of a form. */
export const FIELD_TAGS: Tag[] = [
  field("nui-date-field", "2026-04-14", "A light date field: typed or picked, and takes min and max.", 'name="date" required'),
  field("nui-date-picker", "2026-04-14", "The AD day, picked in BS.", 'name="date" required'),
  field("nui-date-input", "2026-04-14", "The same, typed.", 'name="date" required'),
  field("nui-wheel-picker", "2026-04-14", "The same on wheels, for a date of birth.", 'name="born" required'),
  field("nui-date-range-picker", '{"from":"2026-04-14", "to":"2026-04-20"}', "From one day to another.", 'name="stay" required'),
  field("nui-date-filter", '{"from":"2026-04-14", "to":"2026-05-14"}', "This month, this fiscal year, or dates of your own.", 'name="period"'),
  field("nui-fiscal-year-picker", '{"from":"2026-07-17", "to":"2027-07-16"}', "A fiscal year, by its first and last day.", 'name="year" required'),
  field("nui-time-input", "19:30", "A time, with Nepali words for the part of the day.", 'name="time" required'),
  field("nui-amount-input", "1234567.5", "Rupees, with lakh and crore commas while you type.", 'name="amount" required'),
  field("nui-phone-input", "+9779841234567", "A mobile number. Half a number can’t be sent.", 'name="phone" required'),
  field("nui-address-picker", '{"province":1, "district":4, "municipality":36, "ward":5}', "Down to the ward.", 'name="address" required'),
  field("nui-map-picker", '{"province":1, "district":4}', "A district, picked on the map.", 'name="district"'),
  field("nui-postal-code-input", "30608", "Five digits, or seven with the ward.", 'name="postal-code"'),
  field("nui-text-input", "नेपाल", "Romanized typing becomes Nepali.", 'name="title" required'),
  field("nui-preeti-input", "नेपाल", "Offers to turn pasted Preeti into Unicode.", 'name="letter"'),
  field("nui-name-input", '{"en":"Sita", "ne":"सीता"}', "A name in both.", 'name="name" required'),
  field("nui-national-id-input", "the 10 digits", "The National Identity Number.", 'name="nin"'),
  field("nui-citizenship-input", '{"number":"…", "district":"…", "issuedOn":"2020-01-15", "type":"…"}', "The certificate.", 'name="citizenship"'),
  field("nui-land-area-input", "5476", "Square feet, written in ropani or bigha.", 'name="area"'),
  field("nui-search", "the value of an option", "Finds श्रेष्ठ for “shrestha” in your options.", `name="person" options='["सीता श्रेष्ठ", "राम थापा"]'`),
  field("nui-code-input", "123456", "A code from a text message. length=\"4\" for a shorter one.", 'name="code" required'),
  field("nui-sms-input", "text", "A text message, with its number of parts.", 'name="message"'),
  field("nui-photo-input", "a file", "Needs width and height in pixels. max-kb limits the size.", 'name="photo" width="300" height="400" max-kb="100"'),
  field("nui-bill-maker", '{"items":[…], "discount":…, "customer":…}', "A bill. vat-percent=\"13\" adds VAT.", 'name="bill" vat-percent="13"'),
]

/** What every field takes. */
export const FIELD_ATTRIBUTES: [string, string, string][] = [
  ["name", "text", "The name the form sends it under."],
  ["value", "text", "What the field starts with, written as it is sent. In a script, what it holds now."],
  ["required, disabled", "–", "As on an input."],
  ["locale", '"en" | "ne"', "Language and digits. English if left out."],
  ["aria-label, aria-describedby, aria-invalid", "text", "Passed on. A <label> works too."],
]

const EVENTS = `events='[{"id": "1", "title": "Exam", "from": "2027-04-20"}]'`

/** Tags that only show something. */
export const SHOWN_TAGS: Tag[] = [
  shown("nui-date", "value", "A saved date as BS text.", 'value="2026-04-14" locale="ne"'),
  shown("nui-amount", "value", "Rs. 12,34,567.50", 'value="1234567.5"'),
  shown("nui-relative-time", "value", "“3 days ago”, kept up to date.", 'value="2026-12-29"'),
  shown("nui-countdown", "until", "The time left until a date.", 'until="2027-04-02"'),
  shown("nui-receipt", "bill", "A receipt or tax invoice. Its print() prints the bill alone.", `bill='{
  "seller": {"name": "Himal Store"},
  "date": "2026-12-29",
  "items": [{"name": "Tea", "rate": 50, "quantity": 2}]
}'`),
  shown("nui-event-calendar", "events", "A month with your events.", EVENTS),
  shown("nui-upcoming-days", "events", "The next of them, as a list.", EVENTS),
  shown("nui-timeline", "items", "Steps with their dates.", `items='[{"id": "1", "title": "Applied", "date": "2026-12-01", "status": "done"}]'`),
  shown("nui-data-table", "columns, rows", "Sorts क to ज्ञ. Add search and page-size.", `columns='[{"key": "name", "header": "Name"}]'
  rows='[{"id": 1, "name": "सीता"}, {"id": 2, "name": "राम"}]'`),
  shown("nui-data-map", "values", "Districts shaded by a number.", `values='{"Kathmandu": 89.5, "Kaski": 72}' caption="Literacy"`),
  shown("nui-activity-graph", "days", "A square for each day.", `days='[{"date": "2026-12-28", "count": 3}]' aria-label="Attendance"`),
  shown("nui-opening-hours", "hours", "Opening hours, and whether it is open now.", `hours='{
  "sunday": {"from": "10:00", "to": "17:00"},
  "monday": {"from": "10:00", "to": "17:00"},
  "tuesday": {"from": "10:00", "to": "17:00"},
  "wednesday": {"from": "10:00", "to": "17:00"},
  "thursday": {"from": "10:00", "to": "17:00"},
  "friday": {"from": "10:00", "to": "15:00"},
  "saturday": "closed"
}'`),
  shown("nui-exchange-rates", "rates", "A table and a converter for rates you bring.", `rates='{
  "date": "2026-12-28",
  "rates": [{"code": "USD", "name": "U.S. Dollar", "unit": 1, "buy": 148.4, "sell": 149}]
}'`),
  { name: "nui-date-converter", value: "–", about: "BS and AD side by side.", example: "<nui-date-converter></nui-date-converter>" },
  shown("nui-avatar", "name, src", "A photo or initials.", 'name="सीता श्रेष्ठ"'),
]

/** What a page of the docs shows as tags, which can be more than its own. */
const TOGETHER: Record<string, string[]> = {
  "nui-date-picker": ["nui-date-picker", "nui-date-range-picker"],
  "nui-date": ["nui-date", "nui-relative-time", "nui-amount"],
}

export function tagsOf(name: string): Tag[] {
  const all = [...FIELD_TAGS, ...SHOWN_TAGS]
  return (TOGETHER[name] ?? [name]).map((name) => all.find((tag) => tag.name === name)!)
}

/** The module of a tag in the package. */
export const tagModule = (name: string) =>
  `@himanchal/nepali-ui/elements/${name.replace("nui-", "")}`
