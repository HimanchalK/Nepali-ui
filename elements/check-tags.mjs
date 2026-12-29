// The tags in a real browser, with no server: pages are answered by Playwright.
// BROWSER=firefox or webkit for the others, CHROME=/path for a Chromium of your own.
import { fileURLToPath } from "node:url"
import * as playwright from "playwright-core"

const engine = process.env.BROWSER ?? "chromium"
const browser = await playwright[engine].launch({
  executablePath: engine === "chromium" ? process.env.CHROME || undefined : undefined,
})
const BASE = "http://nui.test"
let failed = 0
let passed = 0
const check = (name, ok, detail = "") => {
  if (ok) passed++
  else failed++
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`)
}
const same = (name, got, want) =>
  check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

async function open(body, { script = true, timezoneId = "Asia/Kathmandu" } = {}) {
  const context = await browser.newContext({ timezoneId, viewport: { width: 900, height: 900 } })
  const page = await context.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  await context.route(`${BASE}/**`, (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.startsWith("/nui/"))
      return route.fulfill({ contentType: "text/javascript", path: fileURLToPath(new URL(`../build/elements/${path.slice(5)}`, import.meta.url)) })
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><html lang="en"><head><meta charset="utf-8">${script ? '<script type="module" src="/nui/index.js"></script>' : ""}</head><body>${body}</body></html>`,
    })
  })
  await page.goto(BASE + "/")
  // Every event that reaches the document, in order.
  await page.evaluate(() => {
    window.log = []
    for (const type of ["input", "change"])
      document.addEventListener(type, (e) => window.log.push(`${type}:${e.target.id}:${e.target.value}`))
  })
  return { page, context, errors }
}

const ev = (page, fn, arg) => page.evaluate(fn, arg)
const takeLog = (page) => ev(page, () => window.log.splice(0))
const sent = (page, name) => ev(page, (name) => new FormData(document.querySelector("form")).get(name), name)
const prop = (page, id, name = "value") => ev(page, ([id, name]) => document.getElementById(id)[name], [id, name])
const set = (page, id, name, value) => ev(page, ([id, name, value]) => (document.getElementById(id)[name] = value), [id, name, value])
const attr = (page, id, name, value) =>
  ev(page, ([id, name, value]) => {
    const el = document.getElementById(id)
    if (value === null) el.removeAttribute(name)
    else el.setAttribute(name, value)
  }, [id, name, value])
// Through the page: Firefox's validation popup stays over the button and takes the click.
const reset = (page) => ev(page, () => document.querySelector("[type=reset]").click())
const valid = (page, id) => ev(page, (id) => document.getElementById(id).checkValidity(), id)
const settle = (page) => page.waitForTimeout(150)

async function pick(page, id, bsDay) {
  await page.locator(`#${id} button`).first().click()
  await page.locator(`#${id} [data-day="${bsDay}"] button`).click()
  await settle(page)
}

console.log(`\n== date picker (${engine})`)
{
  const { page, context, errors } = await open(`<form>
    <label for="a">Start</label> <nui-date-picker id="a" name="a" value="2026-04-14"></nui-date-picker>
    <label for="b">End</label> <nui-date-picker id="b" name="b"></nui-date-picker>
    <button type="reset">Reset</button></form>`)
  const text = (id) => page.locator(`#${id} button`).first().textContent()

  same("value is the attribute", [await prop(page, "a"), await prop(page, "b")], ["2026-04-14", ""])
  await set(page, "a", "value", "2026-04-20")
  await settle(page)
  same("a script sets the value", [await prop(page, "a"), await sent(page, "a")], ["2026-04-20", "2026-04-20"])
  check("and the button shows it", /Baishakh 7/.test(await text("a")), await text("a"))
  same("a script fires no events", await takeLog(page), [])
  await attr(page, "a", "value", "2026-04-15")
  same("after that the attribute is only the default", await prop(page, "a"), "2026-04-20")
  await ev(page, () => document.querySelector("form").reset())
  same("reset returns to the attribute", [await prop(page, "a"), await sent(page, "a")], ["2026-04-15", "2026-04-15"])
  await attr(page, "a", "value", "2026-04-14")
  same("and the attribute counts again", await prop(page, "a"), "2026-04-14")
  same("reset fires no events", await takeLog(page), [])

  await pick(page, "a", "2083-01-10")
  same("the user's choice gives one input, then one change", await takeLog(page), ["input:a:2026-04-23", "change:a:2026-04-23"])
  await pick(page, "a", "2083-01-10")
  same("the same day again gives none", await takeLog(page), [])
  await attr(page, "a", "value", "2026-04-15")
  same("the attribute does not undo the user's choice", await prop(page, "a"), "2026-04-23")

  // Two pickers
  await page.locator("#a button").first().click()
  await page.locator("#b button").first().click()
  await settle(page)
  same("opening one closes the other", [await page.locator("#a [role=dialog]").count(), await page.locator("#b [role=dialog]").count()], [0, 1])
  await page.keyboard.press("Escape")
  await set(page, "b", "value", "2026-04-14")
  await pick(page, "b", "2083-01-02")
  same("each keeps its own value", [await sent(page, "a"), await sent(page, "b")], ["2026-04-23", "2026-04-15"])
  await takeLog(page)

  // Clearing by the user
  await page.locator("#b button").first().click()
  await page.getByRole("button", { name: "Clear" }).click()
  await settle(page)
  same("Clear gives the events with an empty value", await takeLog(page), ["input:b:", "change:b:"])

  // Attributes changed later
  await attr(page, "b", "required", "")
  same("required, added later", [await valid(page, "b"), await prop(page, "b", "validationMessage")], [false, "Please pick a date."])
  await attr(page, "b", "locale", "ne")
  await settle(page)
  check("locale, added later", /मिति छान्नुहोस्/.test(await text("b")), await text("b"))
  same("the message follows the language", await prop(page, "b", "validationMessage"), "मिति छान्नुहोस्")
  await attr(page, "a", "locale", "ne")
  await settle(page)
  check("a date shows in Nepali", /वैशाख १०/.test(await text("a")), await text("a"))
  await attr(page, "b", "required", null)
  same("required, removed", await valid(page, "b"), true)
  await set(page, "b", "required", true)
  same("required as a property", [await valid(page, "b"), await ev(page, () => document.getElementById("b").hasAttribute("required"))], [false, true])
  await set(page, "b", "required", false)
  await attr(page, "a", "aria-invalid", "true")
  await settle(page)
  same("aria-invalid, added later", await page.locator("#a button").first().getAttribute("aria-invalid"), "true")
  await attr(page, "a", "disabled", "")
  await settle(page)
  same("disabled, added later", [await page.locator("#a button").first().isDisabled(), await sent(page, "a")], [true, null])
  await set(page, "a", "disabled", false)
  await settle(page)
  same("disabled, set back as a property", [await page.locator("#a button").first().isDisabled(), await sent(page, "a")], [false, "2026-04-23"])

  // Odd values
  await set(page, "a", "value", null)
  same("null empties it", await prop(page, "a"), "")
  await set(page, "a", "value", "2026-04-13T18:15:00.000000Z")
  same("a Laravel timestamp is the day in Nepal", await prop(page, "a"), "2026-04-14")
  await set(page, "a", "value", "2026-02-30")
  same("text that is no date is kept", [await prop(page, "a"), await sent(page, "a")], ["2026-02-30", "2026-02-30"])

  // Labels, moving, removing
  same("the label names the button", await page.locator("#a button").first().getAttribute("aria-label"), "Start")
  await ev(page, () => document.body.insertAdjacentHTML("beforeend", '<form id="f2"><nui-date-picker id="late" name="late"></nui-date-picker><label for="late">Late</label></form>'))
  await settle(page)
  same("a label that comes after", await page.locator("#late button").first().getAttribute("aria-label"), "Late")
  await set(page, "a", "value", "2026-04-20")
  await ev(page, () => document.body.append(document.getElementById("a")))
  await settle(page)
  same("moved out of the form, it keeps the value", [await prop(page, "a"), await sent(page, "a")], ["2026-04-20", null])
  check("and still shows it", /वैशाख ७/.test(await text("a")), await text("a"))
  await ev(page, () => document.querySelector("form").prepend(document.getElementById("a")))
  same("moved back, it is sent again", await sent(page, "a"), "2026-04-20")
  await ev(page, () => {
    window.gone = document.getElementById("b")
    window.gone.remove()
  })
  await settle(page)
  same("a removed tag is unmounted", await ev(page, () => window.gone.shadowRoot.childElementCount), 0)

  // Made by a script, set before it is in the page
  await ev(page, () => {
    const el = document.createElement("nui-date-picker")
    el.id = "c"
    el.name = "c"
    el.value = "2026-04-21"
    el.required = true
    document.querySelector("form").append(el)
  })
  await settle(page)
  same("set before it is in the page", [await sent(page, "c"), /Baishakh 8/.test(await text("c"))], ["2026-04-21", true])
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== properties set before the script loads")
{
  const { page, context, errors } = await open(
    `<form><nui-date-picker id="a" value="2026-04-14"></nui-date-picker><button type="reset">Reset</button></form>`,
    { script: false }
  )
  await ev(page, () => {
    document.body.insertAdjacentHTML("beforeend", '<nui-date id="t"></nui-date>')
    document.getElementById("t").value = "2026-04-14"
    Object.assign(document.getElementById("a"), { name: "a", value: "2026-04-20", required: true, locale: "ne" })
  })
  await page.addScriptTag({ url: "/nui/index.js", type: "module" })
  await settle(page)
  same("also on the date text", await page.locator("#t").textContent(), "Baishakh 1st, 2083")
  same("they take effect", [await prop(page, "a"), await sent(page, "a"), await prop(page, "a", "required")], ["2026-04-20", "2026-04-20", true])
  check("and show", /वैशाख ७/.test(await page.locator("#a button").first().textContent()))
  await set(page, "a", "value", "2026-04-21")
  same("the property works afterwards", await sent(page, "a"), "2026-04-21")
  await ev(page, () => document.querySelector("form").reset())
  same("reset returns to the attribute, not the property", await prop(page, "a"), "2026-04-14")
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== event calendar")
{
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" })
  const data = (title, href) => [{ id: 1, title, from: today, href }]
  const { page, context, errors } = await open(
    `<nui-event-calendar id="c" events='${JSON.stringify(data("From JSON", "javascript:alert(1)"))}'></nui-event-calendar>`
  )
  const list = () => page.locator("#c ul").textContent()
  const links = () => page.locator("#c a").count()
  same("the JSON attribute, with a script link", [(await list()).includes("From JSON"), await links()], [true, 0])
  await set(page, "c", "events", data("From a property", "javascript:alert(1)"))
  await settle(page)
  same("the property takes over, links filtered too", [(await list()).includes("From a property"), await links()], [true, 0])
  await set(page, "c", "events", data("Safe link", "/more"))
  await settle(page)
  same("a safe link stays", await links(), 1)
  await attr(page, "c", "events", JSON.stringify(data("JSON again")))
  await settle(page)
  check("a new attribute takes over", (await list()).includes("JSON again"))
  const month = () => page.locator("#c").evaluate((el) => el.shadowRoot.textContent)
  const heading = () => page.locator("#c [role=grid]").getAttribute("aria-labelledby").then((id) => page.locator(`#c [id="${id}"]`).textContent())
  await page.locator("#c").getByRole("button", { name: "Next month" }).click()
  const before = await heading()
  await set(page, "c", "events", [])
  await settle(page)
  same("new events keep the month turned to", await heading(), before)
  await attr(page, "c", "locale", "ne")
  await settle(page)
  check("locale, added later", /आज/.test(await month()))
  await set(page, "c", "events", null)
  await set(page, "c", "events", [null, 5])
  same("null and junk rows are no error", errors, [])
  await set(page, "c", "events", "text")
  await settle(page)
  check("text is reported, not thrown", errors.length === 1 && /not a list/.test(errors[0]), errors.join("|"))
  errors.length = 0
  await attr(page, "c", "events", "{bad")
  check("bad JSON is reported", errors.length === 1 && /bad `events`/.test(errors[0]), errors.join("|"))
  await context.close()
}
{
  const { page, context, errors } = await open(`<nui-event-calendar id="c"></nui-event-calendar>`, { script: false })
  await ev(page, () => {
    const today = new Date().toLocaleDateString("en-CA")
    document.getElementById("c").events = [{ title: "Set early", from: today, href: "javascript:1" }]
  })
  await page.addScriptTag({ url: "/nui/index.js", type: "module" })
  await settle(page)
  check("events set before the script loads", (await page.locator("#c ul").textContent()).includes("Set early") && (await page.locator("#c a").count()) === 0)
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== date as text")
{
  const { page, context, errors } = await open(`<p style="font: italic 20px serif">Saved:
    <nui-date id="a" value="2026-12-29"></nui-date> <nui-date id="b" value="2026-12-29" locale="ne" format="PPP"></nui-date>
    <nui-date id="c" value="2026-12-29T18:30:00.000000Z" format="yyyy-MM-dd"></nui-date> <nui-date id="d" value="soon <b>"></nui-date>
    <nui-date id="e" value="1900-01-01"></nui-date> <nui-date id="f" value="2026-12-29" format="nnn"></nui-date> <nui-date id="g"></nui-date></p>`)
  const t = (id) => page.locator(`#${id}`).textContent()
  same("in BS", await t("a"), "Poush 14th, 2083")
  same("in Nepali", await t("b"), "२०८३ पौष १४")
  same("a moment, on Nepal's day, with a format", await t("c"), "2083-09-15")
  same("unreadable text stays, as text", [await t("d"), await page.locator("b").count()], ["soon <b>", 0])
  same("a year the calendar lacks, a bad format, nothing", [await t("e"), await t("f"), await t("g")], ["1900-01-01", "2026-12-29", ""])
  same("the page's font", await page.locator("#a span").evaluate((el) => [getComputedStyle(el).fontSize, getComputedStyle(el).fontStyle]), ["20px", "italic"])
  same("Nepali is marked as Nepali", await page.locator("#b span").getAttribute("lang"), "ne")
  await set(page, "a", "value", "2026-04-14")
  await attr(page, "a", "locale", "ne")
  same("changed later", await t("a"), "२०८३ वैशाख १")
  same("no errors", errors, [])
  await context.close()
}

/** A form that says what it sends, and stays on the page. */
const FORM = (inner) => `<form id="form">${inner}<button id="send">Send</button><button type="reset">Reset</button></form>
  <script>document.addEventListener("submit", (e) => { e.preventDefault(); window.submitted = Object.fromEntries(new FormData(e.target)) })</script>`
const submitted = (page) => ev(page, () => {
  const data = window.submitted ?? null
  window.submitted = null
  return data
})

console.log("\n== amount")
{
  const { page, context, errors } = await open(FORM(`<label for="a">Price</label><nui-amount-input id="a" name="a" value="1234567.50" required></nui-amount-input>
    <nui-amount-input id="b" name="b"></nui-amount-input>`))
  const input = page.locator("#a input:not([type=hidden])")
  same("a saved decimal is read and grouped", [await prop(page, "a"), await input.inputValue()], ["1234567.5", "12,34,567.50"])
  same("the label names the field", await input.getAttribute("aria-label"), "Price")
  await page.locator("label[for=a]").click()
  check("a label click focuses the field", await input.evaluate((el) => el.getRootNode().activeElement === el))
  await input.fill("")
  await takeLog(page)
  await input.pressSequentially("1500")
  await settle(page)
  same("typing gives input on each key, no change yet", await takeLog(page), ["input:a:1", "input:a:15", "input:a:150", "input:a:1500"])
  same("and groups as typed", await input.inputValue(), "1,500")
  await page.keyboard.press("Tab")
  same("leaving the field gives one change", await takeLog(page), ["change:a:1500"])
  await input.focus()
  await page.keyboard.press("Tab")
  same("leaving it untouched gives none", await takeLog(page), [])
  await set(page, "a", "value", 2500)
  await settle(page)
  same("a script sets a number, with no events", [await prop(page, "a"), await input.inputValue(), await takeLog(page)], ["2500", "2,500", []])
  await input.press("End")
  await input.press("Enter")
  await settle(page)
  same("Enter sends the form", await submitted(page), { a: "2500", b: "" })
  await input.fill("Rs. 3,000/-")
  await input.press("Enter")
  await settle(page)
  same("Enter after typing sends the new value", (await submitted(page))?.a, "3000")
  same("with one change", (await takeLog(page)).filter((l) => l.startsWith("change")), ["change:a:3000"])
  await input.fill("")
  await settle(page)
  same("empty and required is invalid", [await valid(page, "a"), await ev(page, () => document.getElementById("form").checkValidity())], [false, false])
  await page.locator("#send").click()
  same("so the form is not sent", await submitted(page), null)
  check("and the field gets the focus", await input.evaluate((el) => el.getRootNode().activeElement === el))
  await reset(page)
  await settle(page)
  same("reset", [await prop(page, "a"), await input.inputValue()], ["1234567.5", "12,34,567.50"])
  await set(page, "a", "value", "")
  await settle(page)
  await input.pressSequentially(".")
  await set(page, "a", "value", "")
  await settle(page)
  same("\"\" empties half-typed text", await input.inputValue(), "")
  await set(page, "a", "value", "about 5")
  same("text that is no amount is kept and sent", [await sent(page, "a"), await input.inputValue()], ["about 5", ""])
  await input.pressSequentially(".")
  same("until typed over", [await sent(page, "a"), await input.inputValue()], ["0", "0."])
  await attr(page, "a", "locale", "ne")
  await set(page, "a", "value", "1500")
  await settle(page)
  same("Nepali digits shown, plain ones sent", [await input.inputValue(), await sent(page, "a")], ["१,५००", "1500"])
  await set(page, "a", "disabled", true)
  await settle(page)
  same("disabled", [await input.isDisabled(), await sent(page, "a")], [true, null])
  await set(page, "a", "disabled", false)
  await settle(page)
  await input.focus()
  await input.press("End")
  await input.pressSequentially("0")
  await ev(page, () => document.body.append(document.getElementById("a")))
  await settle(page)
  same("moved while typing, it keeps the value", [await prop(page, "a"), await input.inputValue()], ["15000", "१५,०००"])
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== phone")
{
  const { page, context, errors } = await open(FORM(`<label for="a">Mobile</label><nui-phone-input id="a" name="a" value="9841234567"></nui-phone-input>
    <nui-phone-input id="b" name="b" value="014567890"></nui-phone-input>`))
  const input = page.locator("#a input:not([type=hidden])")
  same("a saved number gets +977", [await prop(page, "a"), await input.inputValue()], ["+9779841234567", "984-1234567"])
  same("a saved landline is kept and passes", [await prop(page, "b"), await valid(page, "b")], ["+97714567890", true])
  same("the label names the field", await input.getAttribute("aria-label"), "Mobile")
  await input.fill("")
  await settle(page)
  same("cleared", [await prop(page, "a"), await valid(page, "a")], ["", true])
  await takeLog(page)
  await input.pressSequentially("98412")
  await settle(page)
  same("half a number is invalid, even if not required", [await prop(page, "a"), await valid(page, "a"), await prop(page, "a", "validationMessage")], ["", false, "Enter a valid Nepali mobile number."])
  await page.locator("#send").click()
  same("so the form is not sent", await submitted(page), null)
  await ev(page, () => document.body.append(document.getElementById("a")))
  await settle(page)
  same("moved, the half number stays", [await input.inputValue(), await valid(page, "a")], ["98412", false])
  await ev(page, () => document.getElementById("form").prepend(document.getElementById("a")))
  await set(page, "a", "value", "")
  await settle(page)
  same("\"\" empties it", [await input.inputValue(), await valid(page, "a")], ["", true])
  await input.pressSequentially("9841234567")
  await page.keyboard.press("Tab")
  await settle(page)
  // The first change is for the number cleared above, told when the field was left.
  same("a whole number: value, events at the end", [await prop(page, "a"), (await takeLog(page)).filter((l) => !l.startsWith("input:a:"))], ["+9779841234567", ["change:a:", "change:a:+9779841234567"]])
  await input.fill("980 111-2222")
  await input.press("Enter")
  await settle(page)
  same("Enter sends it", (await submitted(page))?.a, "+9779801112222")
  await set(page, "a", "value", "")
  await input.pressSequentially("98")
  await attr(page, "a", "value", "9800000000")
  same("a new default does not undo half-typed text", await input.inputValue(), "98")
  await set(page, "a", "value", "junk")
  await settle(page)
  same("a script's text replaces half-typed text", [await input.inputValue(), await sent(page, "a")], ["", "junk"])
  await attr(page, "a", "value", "9841234567")
  await set(page, "a", "required", true)
  await set(page, "a", "value", "")
  await settle(page)
  same("required and empty", await prop(page, "a", "validationMessage"), "Please enter a phone number.")
  await set(page, "a", "value", "12345")
  same("unreadable given text is kept and sent", [await sent(page, "a"), await input.inputValue()], ["12345", ""])
  await input.pressSequentially("9")
  same("until typed over", await sent(page, "a"), "")
  await reset(page)
  await settle(page)
  same("reset", [await prop(page, "a"), await input.inputValue(), await valid(page, "a")], ["+9779841234567", "984-1234567", true])
  await attr(page, "a", "locale", "ne")
  await settle(page)
  same("Nepali", await input.inputValue(), "९८४-१२३४५६७")
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== address")
{
  const whole = '{"province":1,"district":4,"municipality":36,"ward":5}'
  const { page, context, errors } = await open(FORM(`<label for="a">Home</label><nui-address-picker id="a" name="a" value='{"ward":"5","municipality":"36","district":"4","province":"1"}' required></nui-address-picker>
    <nui-address-picker id="b" name="b"></nui-address-picker>`))
  const lists = (id) => page.locator(`#${id} select`)
  const shown = (id) => lists(id).evaluateAll((all) => all.map((s) => s.value))
  const first = await ev(page, () => [...document.getElementById("a").shadowRoot.querySelectorAll("select")].map((s) => [...s.options].slice(1, 3).map((o) => o.value)))
  const saved = await prop(page, "a")
  check("saved ids are read in one order", saved === whole, saved)
  same("and shown in the lists", await shown("a"), ["1", "4", "36", "5"])
  check("the lists had choices", first.every((o) => o.length === 2), JSON.stringify(first))
  same("the group takes the label", await page.locator("#a [role=group]").getAttribute("aria-label"), "Home")
  same("complete is valid", await valid(page, "a"), true)
  await takeLog(page)
  await lists("a").nth(0).selectOption("3")
  await settle(page)
  same("a choice drops what is below, one input and one change", [await prop(page, "a"), await takeLog(page)], ['{"province":3}', ['input:a:{"province":3}', 'change:a:{"province":3}']])
  same("and leaves it invalid", [await valid(page, "a"), await shown("a")], [false, ["3", "", "", ""]])
  await page.locator("#send").click()
  same("so the form is not sent", await submitted(page), null)
  await lists("a").nth(1).selectOption({ index: 1 })
  await lists("a").nth(2).selectOption({ index: 1 })
  await lists("a").nth(3).selectOption("2")
  await settle(page)
  const chosen = JSON.parse(await prop(page, "a"))
  same("all four chosen", [Object.keys(chosen).length, chosen.ward, await valid(page, "a")], [4, 2, true])
  await page.locator("#send").click()
  same("one field with the JSON is sent", await submitted(page), { a: JSON.stringify(chosen), b: "" })
  await takeLog(page)
  await set(page, "a", "value", whole)
  await settle(page)
  same("a script sets it, with no events", [await shown("a"), await takeLog(page)], [["1", "4", "36", "5"], []])
  await lists("a").nth(3).selectOption("")
  await reset(page)
  await settle(page)
  same("reset", [await prop(page, "a"), await shown("a")], [whole, ["1", "4", "36", "5"]])
  await lists("b").nth(0).selectOption("2")
  await ev(page, () => document.body.append(document.getElementById("b")))
  await settle(page)
  same("a moved picker keeps the choice", (await shown("b"))[0], "2")
  await set(page, "a", "value", "not json")
  await settle(page)
  same("unreadable text is kept, and required says so", [await sent(page, "a"), await shown("a"), await valid(page, "a")], ["not json", ["", "", "", ""], false])
  await set(page, "a", "value", "")
  await settle(page)
  same("empty", await sent(page, "a"), "")
  for (const none of ["null", "[]", "{}"]) {
    await set(page, "a", "value", none)
    same(`"${none}" is no address`, await sent(page, "a"), "")
  }
  await attr(page, "a", "locale", "ne")
  await settle(page)
  check("Nepali", /प्रदेश/.test(await page.locator("#a label").first().textContent()))
  await set(page, "a", "disabled", true)
  await settle(page)
  same("disabled", [await lists("a").first().isDisabled(), await sent(page, "a")], [true, null])
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== every field")
{
  const tags = { d: "nui-date-picker", m: "nui-amount-input", p: "nui-phone-input", h: "nui-address-picker" }
  const values = { d: "2026-04-14", m: "250", p: "+9779841234567", h: '{"province":3}' }
  const { page, context, errors } = await open(
    FORM(`<fieldset id="set">${Object.entries(tags).map(([id, tag]) => `<${tag} id="${id}" name="${id}"></${tag}>`).join("")}</fieldset>`),
    { script: false }
  )
  await ev(page, (values) => {
    for (const [id, value] of Object.entries(values)) Object.assign(document.getElementById(id), { value, required: true })
  }, values)
  await page.addScriptTag({ url: "/nui/index.js", type: "module" })
  await settle(page)
  const all = () => ev(page, () => Object.fromEntries(new FormData(document.getElementById("form"))))
  same("set before the script loads", await all(), values)
  for (const id of Object.keys(tags)) {
    await ev(page, (id) => document.getElementById(id).focus(), id)
    check(`focus() reaches the ${tags[id]}`, await ev(page, (id) => Boolean(document.getElementById(id).shadowRoot.activeElement), id))
  }
  await ev(page, () => (document.getElementById("set").disabled = true))
  await settle(page)
  const off = await ev(page, () => ["d", "m", "p", "h"].map((id) => document.getElementById(id).shadowRoot.querySelector("button, input:not([type=hidden]), select").disabled))
  same("a disabled fieldset disables all", [off, await all()], [[true, true, true, true], {}])
  await ev(page, () => (document.getElementById("set").disabled = false))
  await settle(page)
  same("and enables them again", await all(), values)
  await ev(page, () => document.getElementById("form").reset())
  await settle(page)
  same("reset empties what had no attribute", await all(), { d: "", m: "", p: "", h: "" })
  same("then all are invalid", await ev(page, () => ["d", "m", "p", "h"].map((id) => document.getElementById(id).checkValidity())), [false, false, false, false])
  await page.addScriptTag({ url: "/nui/index.js?again", type: "module" })
  same("no errors, script twice", errors, [])
  await context.close()
}

await browser.close()
console.log(failed ? `\n${failed} FAILED, ${passed} passed` : `\nAll ${passed} passed`)
process.exit(failed ? 1 : 0)
