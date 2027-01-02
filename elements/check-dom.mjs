// Every tag in jsdom and happy-dom, where the apps that use the tags run their own tests:
// it is drawn, keeps a value and is taken out, without an error.
//   node build.mjs && node check-dom.mjs
import { execFile } from "node:child_process"
import { readdirSync } from "node:fs"
import { fileURLToPath, pathToFileURL } from "node:url"
import path from "node:path"
import { promisify } from "node:util"

const here = path.dirname(fileURLToPath(import.meta.url))
const DOMS = ["jsdom-jest29", "jsdom-jest30", "jsdom", "happy-dom"]

/** What a tag shows nothing without, or the value a field keeps. The others get none. */
const SAMPLES = {
  "activity-graph": { days: [{ date: "2026-04-14", count: 2 }] },
  "address-picker": { value: { province: 1, district: 4, municipality: 36, ward: 5 } },
  amount: { value: "1234567.5" },
  "amount-input": { value: "1234567.5" },
  avatar: { name: "Sita Sharma" },
  "bill-maker": { value: { items: [{ name: "Tea", rate: 50, quantity: 2 }] } },
  "citizenship-input": { value: { number: "12-01-70-12345", district: "27", issuedOn: "2020-04-14", type: "descent" } },
  "code-input": { value: "123456" },
  countdown: { until: "2100-01-10" },
  "data-map": { caption: "Literacy", values: { Kathmandu: 89.5 } },
  "data-table": { caption: "Members", columns: [{ key: "name", header: "Name" }], rows: [{ name: "Sita" }] },
  date: { value: "2026-04-14" },
  "date-field": { value: "2026-04-14" },
  "date-filter": { value: { from: "2026-04-14", to: "2026-04-20" } },
  "date-input": { value: "2026-04-14" },
  "date-picker": { value: "2026-04-14" },
  "date-range-picker": { value: { from: "2026-04-14", to: "2026-04-20" } },
  "exchange-rates": { rates: { date: "2026-04-14", rates: [{ code: "USD", unit: 1, buy: 133, sell: 133.6 }] } },
  "fiscal-year-picker": { value: { from: "2025-07-17", to: "2026-07-16" } },
  "land-area-input": { value: "5476" },
  "map-picker": { value: { province: 3, district: 27 } },
  "name-input": { value: { en: "Ram", ne: "राम" } },
  "national-id-input": { value: "1234567890" },
  "opening-hours": { hours: { sunday: [["10:00", "17:00"]], saturday: "closed" } },
  "phone-input": { value: "+9779841234567" },
  "photo-input": { width: 300, height: 400 },
  "postal-code-input": { value: "30608" },
  "preeti-input": { value: "नेपाल" },
  receipt: { bill: { seller: { name: "Pasal" }, items: [{ name: "Tea", rate: 50, quantity: 2 }] } },
  "relative-time": { value: "2026-04-14" },
  search: { options: ["Ilam", "Jhapa"], value: "Ilam" },
  "sms-input": { value: "Namaste" },
  "text-input": { value: "नेपाल" },
  "time-input": { value: "19:30" },
  timeline: { items: [{ title: "Applied", date: "2026-12-01" }] },
  "upcoming-days": { events: [{ title: "Maghe Sankranti", from: "2099-01-15" }] },
  "wheel-picker": { value: "2026-04-14" },
}

const tags = readdirSync(path.join(here, "tags")).filter((file) => file.endsWith(".tsx")).map((file) => file.replace(".tsx", ""))

// Each DOM in a process of its own, as its window becomes the global one.
if (!process.argv[2]) {
  let bad = 0
  const run = (dom) => promisify(execFile)("node", ["--no-warnings", fileURLToPath(import.meta.url), dom], { timeout: 60_000 })
  const runs = await Promise.allSettled(DOMS.map(run))
  for (const [index, { value, reason }] of runs.entries()) {
    const results = value ? JSON.parse(value.stdout.slice(value.stdout.lastIndexOf("\n{"))) : {}
    // Also the tags that the run did not come to.
    const wrong = tags.filter((tag) => results[tag]?.length !== 0)
    console.log(`${wrong.length ? "FAIL" : "ok  "} ${DOMS[index]}: ${tags.length - wrong.length} of ${tags.length} tags`)
    if (reason) console.log(`     ${reason.stderr || reason}`)
    else for (const tag of wrong) console.log(`     ${tag}: ${results[tag]?.join(" | ") ?? "was not tried"}`)
    bad += wrong.length
  }
  process.exit(bad ? 1 : 0)
}

const errors = []
const wrong = (error) => errors.push(String(error?.message ?? error).split("\n")[0].slice(0, 160))
let isReady = false
// Before the tags are there, it is the check itself that failed.
process.on("uncaughtException", (error) => {
  if (isReady) return wrong(error)
  process.stderr.write(`${error?.stack}\n`, () => process.exit(1))
})
process.on("unhandledRejection", wrong)
console.error = wrong

let window
if (process.argv[2].startsWith("jsdom")) {
  const { JSDOM, VirtualConsole } = await import(process.argv[2])
  const virtualConsole = new VirtualConsole()
  virtualConsole.on("jsdomError", (error) => wrong(error.detail ?? error.cause ?? error))
  ;({ window } = new JSDOM("<!doctype html>", { url: "http://localhost", pretendToBeVisual: true, virtualConsole }))
} else {
  const { Window } = await import(process.argv[2])
  window = new Window({ url: "http://localhost" })
}
window.addEventListener("error", (event) => wrong(event.error ?? event.message))

// As Jest and Vitest do it: what the window has is global.
const own = new Set(["window", "self", "document", "navigator", "location", "Event", "CustomEvent", "EventTarget", "FormData", "File", "Blob", "MouseEvent", "KeyboardEvent"])
for (const name of Object.getOwnPropertyNames(window))
  if (own.has(name) || !(name in globalThis))
    Object.defineProperty(globalThis, name, { value: name === "window" || name === "self" ? window : window[name], configurable: true, writable: true })

for (const name of ["addEventListener", "removeEventListener", "dispatchEvent"]) globalThis[name] = window[name].bind(window)

const wait = () => new Promise((resolve) => setTimeout(resolve, 30))
const text = (value) => (typeof value === "object" ? JSON.stringify(value) : String(value))
await import(pathToFileURL(path.join(here, "../build/elements/index.js")).href)

isReady = true

/** What a test of a page does with a tag. */
async function tryTag(tag) {
  const form = document.createElement("form")
  const element = document.createElement(`nui-${tag}`)
  const sample = SAMPLES[tag] ?? {}
  for (const [name, value] of Object.entries(sample)) element.setAttribute(name, text(value))
  form.append(element)
  document.body.append(form)
  await wait()
  if (!(element.shadowRoot?.querySelector("*") || element.textContent)) wrong("draws nothing")
  if (element.constructor.formAssociated) {
    if (element.form !== form) wrong("does not know its form")
    if (sample.value) {
      if (!element.value) wrong("has lost its value")
      if (!element.checkValidity() || !element.validity.valid) wrong(`says that ${element.value} is wrong`)
      element.value = ""
    }
    element.required = true
    await wait()
    if (element.value) wrong("can't be emptied")
    if (element.checkValidity() || element.validity.valid || !element.validationMessage) wrong("is required and empty, and says nothing")
    if (sample.value) {
      element.value = text(sample.value)
      await wait()
      if (!element.value || !element.reportValidity()) wrong(`does not take a value: ${element.value} ${element.validationMessage}`)
    }
  }
  const opener = element.shadowRoot?.querySelector("button[aria-haspopup=dialog]")
  if (opener) {
    opener.click()
    await wait()
    if (!element.shadowRoot.querySelector("[role=dialog]")?.querySelector("button")) wrong("does not open")
  }
  element.setAttribute("locale", "ne")
  await wait()
  form.remove()
  await wait()
}

const results = {}
for (const tag of tags) {
  errors.splice(0)
  await tryTag(tag).catch(wrong)
  results[tag] = [...new Set(errors)]
}
process.stdout.write(`\n${JSON.stringify(results)}\n`, () => process.exit(0))
