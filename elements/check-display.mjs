// The tags that only show something, in a real browser, with no server.
// BROWSER=firefox or webkit for the others, CHROME=/path for a Chromium of your own.
// SHOTS=/folder also saves a picture of each tag at 360 and 900 px.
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
const has = (name, got, want) => check(name, got.includes(want), `no ${JSON.stringify(want)} in ${JSON.stringify(got.slice(0, 200))}`)

async function open(body, { script = "/nui/index.js", timezoneId = "Asia/Kathmandu", time, width = 900 } = {}) {
  const context = await browser.newContext({ timezoneId, viewport: { width, height: 900 } })
  const page = await context.newPage()
  if (time) await page.clock.install({ time: new Date(time) })
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  await context.route(`${BASE}/**`, (route) => {
    const path = new URL(route.request().url()).pathname
    if (path.startsWith("/nui/"))
      return route.fulfill({ contentType: "text/javascript", path: fileURLToPath(new URL(`../build/elements/${path.slice(5)}`, import.meta.url)) })
    return route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `<!doctype html><html lang="en"><head><meta charset="utf-8">${script ? `<script type="module" src="${script}"></script>` : ""}</head><body>${body}</body></html>`,
    })
  })
  await page.goto(BASE + "/")
  if (time) await page.clock.runFor(100)
  return { page, context, errors }
}

const attr = (page, id, name, value) =>
  page.evaluate(([id, name, value]) => {
    const el = document.getElementById(id)
    if (value === null) el.removeAttribute(name)
    else el.setAttribute(name, value)
  }, [id, name, value])
const set = (page, id, name, value) => page.evaluate(([id, name, value]) => (document.getElementById(id)[name] = value), [id, name, value])
/** What the tag shows, from its shadow root or the page. */
const shows = (page, id) =>
  page.evaluate((id) => {
    const el = document.getElementById(id)
    return (el.shadowRoot ?? el).textContent
  }, id)
const settle = (page) => page.waitForTimeout(150)
const json = (value) => JSON.stringify(value).replaceAll("&", "&amp;").replaceAll("'", "&#39;")
const nepalDay = (offset = 0) =>
  new Date(Date.now() + offset * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" })

/** Wrong data shows nothing and is reported once. */
async function bad(page, errors, id, name, value, message = /bad/) {
  errors.length = 0
  await set(page, id, name, value)
  await settle(page)
  check(`${id}: ${JSON.stringify(value)} is reported once`, errors.length === 1 && message.test(errors[0]), errors.join("|"))
  errors.length = 0
}

console.log(`\n== amount (${engine})`)
{
  const { page, context, errors } = await open(`<p>Total <nui-amount id="a" value="1234567.5">loading</nui-amount>
    <nui-amount id="b" value="-500" locale="ne"></nui-amount> <nui-amount id="c" value="12 &lt;b&gt;"></nui-amount><nui-amount id="d"></nui-amount></p>`)
  same("lakh commas, and what was there gives way", await shows(page, "a"), "Rs. 12,34,567.50")
  same("Nepali digits, and the minus before the sign", await shows(page, "b"), "-रु. ५००")
  same("what is no number stays as it came, as text", [await shows(page, "c"), await page.locator("#c b").count()], ["12 <b>", 0])
  same("none shows nothing", await shows(page, "d"), "")
  await set(page, "a", "value", 250)
  await settle(page)
  same("set by script", await shows(page, "a"), "Rs. 250")
  await attr(page, "a", "locale", "ne")
  await settle(page)
  same("locale, added later", await shows(page, "a"), "रु. २५०")
  same("no shadow root", await page.evaluate(() => document.getElementById("a").shadowRoot), null)
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== relative time and countdown")
for (const timezoneId of ["Asia/Kathmandu", "America/New_York"]) {
  const { page, context, errors } = await open(
    `<p><nui-relative-time id="a" value="2026-12-29T10:00:00+05:45"></nui-relative-time>
      <nui-relative-time id="b" value="2026-12-26" locale="ne"></nui-relative-time>
      <nui-relative-time id="c" value="soon"></nui-relative-time>
      SEE in <nui-countdown id="d" until="2027-01-10"></nui-countdown>
      <nui-countdown id="e" until="2026-12-29T10:30:00+05:45" locale="ne"></nui-countdown>
      <nui-countdown id="f" until="later"></nui-countdown></p>`,
    { time: "2026-12-29T10:05:00+05:45", timezoneId }
  )
  same(`minutes ago (${timezoneId})`, await shows(page, "a"), "5 minutes ago")
  // A day without a time is over when it is over in Nepal.
  same("a day, in Nepali", await shows(page, "b"), "३ दिन अघि")
  same("days left, by the reader's own clock", await shows(page, "d"), timezoneId === "Asia/Kathmandu" ? "12 days left" : "13 days left")
  same("minutes left", await shows(page, "e"), "२४ मिनेट बाँकी")
  same("what is no time stays", [await shows(page, "c"), await shows(page, "f")], ["soon", "later"])
  await page.clock.runFor(10 * 60_000)
  same("both move with the time", [await shows(page, "a"), await shows(page, "e")], ["15 minutes ago", "१४ मिनेट बाँकी"])
  await page.clock.runFor(20 * 60_000)
  same("and say when the time has come", await shows(page, "e"), "समय सकियो")
  await attr(page, "d", "until", "2027-01-01")
  await page.clock.runFor(100)
  has("a new time", await shows(page, "d"), "days left")
  same("no errors", errors, [])
  await context.close()
}

const BILL = {
  seller: { name: "Himal Store <b>", address: "Pokhara", pan: "600000000" },
  number: 12,
  date: "2026-12-29",
  customer: "Sita",
  items: [
    { name: "Rice", rate: "1500.00", quantity: "2", unit: "bag" },
    { name: "Oil", rate: 300 },
  ],
  vatPercent: 13,
  discount: "10%",
  paidBy: "Cash",
  received: 4000,
}

console.log("\n== receipt")
{
  const { page, context, errors } = await open(
    `<h1 id="title">The page</h1><div><p id="near">beside</p><nui-receipt id="r" bill='${json(BILL)}'></nui-receipt></div><nui-receipt id="s"></nui-receipt>`
  )
  const text = () => shows(page, "r")
  has("the bill from the attribute, with text from a database kept as text", await text(), "Himal Store <b>")
  // 3300, less 10%, and 13% VAT.
  has("the total, from amounts sent as text", await text(), "Rs. 3,356.10")
  has("the change", await text(), "643.90")
  same("nothing without a bill", [await shows(page, "s"), await page.evaluate(() => document.getElementById("s").print())], ["", undefined])
  await set(page, "s", "bill", { ...BILL, layout: "sheet", title: "Tax Invoice" })
  await settle(page)
  same("set as a property, as a sheet", await page.locator("#s article").getAttribute("data-layout"), "sheet")
  await attr(page, "r", "locale", "ne")
  await settle(page)
  has("in Nepali", await text(), "रु. ३,३५६.१०")

  await page.evaluate(() => (window.print = () => (window.printed = (window.printed ?? 0) + 1)))
  for (const [id, other] of [["r", "s"], ["s", "r"]]) {
    await page.evaluate((id) => document.getElementById(id).print("A5"), id)
    await page.emulateMedia({ media: "print" })
    const seen = await page.evaluate(
      ([id, other]) => {
        const height = (el) => el.getBoundingClientRect().height
        const article = (id) => document.getElementById(id).shadowRoot.querySelector("article")
        return [height(article(id)) > 200, height(article(other)), height(document.getElementById("title")), height(document.getElementById("near"))]
      },
      [id, other]
    )
    same(`print() prints ${id} alone`, seen, [true, 0, 0, 0])
    if (engine === "chromium") {
      const pdf = await page.pdf({ preferCSSPageSize: true, path: process.env.SHOTS && `${process.env.SHOTS}/print-${id}.pdf` })
      check("on one page", pdf.toString("latin1").match(/\/Type\s*\/Page\b/g).length === 1)
    }
    await page.emulateMedia({ media: "screen" })
    await page.evaluate(() => dispatchEvent(new Event("afterprint")))
  }
  same("the dialog was asked for twice", await page.evaluate(() => window.printed), 2)
  same("no errors", errors, [])
  await bad(page, errors, "r", "bill", { seller: { name: "x" }, date: "2026-12-29", items: [{ name: "y", rate: "free" }] })
  same("a bill with a wrong amount shows nothing", await text(), "")
  await bad(page, errors, "r", "bill", "text")
  await set(page, "r", "bill", { seller: { name: "Back again" }, date: { toString: 1 }, items: [] })
  await settle(page)
  has("and the next good one shows", await text(), "Back again")
  same("junk inside is no error", errors, [])
  await context.close()
}

console.log("\n== date converter")
for (const timezoneId of ["Asia/Kathmandu", "America/New_York"]) {
  const { page, context, errors } = await open(`<form><nui-date-converter id="c"></nui-date-converter><input name="own"></form>`, { timezoneId })
  await page.evaluate(() => {
    window.log = []
    for (const type of ["input", "change"]) document.addEventListener(type, (e) => window.log.push(`${type}:${e.target.id}`))
  })
  const bs = page.getByLabel("Date in BS")
  const ad = page.getByLabel("Date in AD")
  await bs.click()
  await bs.pressSequentially("20830101")
  await page.keyboard.press("Tab")
  await settle(page)
  same(`BS typed gives AD (${timezoneId})`, await ad.inputValue(), "2026-04-14")
  has("and says it", await shows(page, "c"), "1 Baishakh 2083")
  await ad.fill("2026-12-29")
  await settle(page)
  same("AD typed gives BS", await bs.inputValue(), "2083-09-14")
  same("nothing reaches the page's form", await page.evaluate(() => [window.log, [...new FormData(document.querySelector("form")).keys()]]), [[], ["own"]])
  await bs.focus()
  await page.keyboard.press("ArrowDown")
  await settle(page)
  same("the calendar opens inside the tag, by keyboard", await page.locator("#c [role=dialog]").count(), 1)
  const focus = () => page.evaluate(() => document.getElementById("c").shadowRoot.activeElement?.getAttribute("aria-label"))
  has("on the chosen day", String(await focus()), "Poush 14th")
  await page.keyboard.press("ArrowRight")
  await settle(page)
  await page.keyboard.press("Enter")
  await settle(page)
  same("and a day is chosen", await ad.inputValue(), "2026-12-30")
  await bs.fill("2083-03-33")
  await settle(page)
  has("a date that is none leaves no old answer", await shows(page, "c"), "Enter a date on either side.")
  await bs.fill("2084-01-01")
  await settle(page)
  has("a year that is not published is estimated", await shows(page, "c"), "1 Baishakh 2084Estimated")
  await page.locator("#c button[aria-haspopup=dialog]").click()
  await settle(page)
  same("also in its calendar", await page.locator("#c [data-slot=estimated]").textContent(), "Estimated")
  await page.keyboard.press("Escape")
  await settle(page)
  await ad.fill("2026-12-30")
  await settle(page)
  check("and 2083 is not", !(await shows(page, "c")).includes("Estimated"))
  await attr(page, "c", "locale", "ne")
  await settle(page)
  has("in Nepali", await shows(page, "c"), "२०८३ पौष १५")
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== upcoming days")
{
  const events = [{ id: 1, title: "<i>Holi</i>", from: nepalDay(10), holiday: true, href: "javascript:alert(1)" }]
  const { page, context, errors } = await open(`<nui-upcoming-days id="u" events='${json(events)}'></nui-upcoming-days>`)
  has("from the attribute, the title as text", await shows(page, "u"), "<i>Holi</i>")
  same("no script link", await page.locator("#u a").count(), 0)
  await set(page, "u", "events", [{ title: "Fair", from: nepalDay(3), href: "/fair" }])
  await settle(page)
  has("as a property", await shows(page, "u"), "Fair")
  same("a web link stays", await page.locator("#u a").count(), 1)
  await attr(page, "u", "locale", "ne")
  await settle(page)
  has("in Nepali", await shows(page, "u"), "आउँदा दिनहरू")
  same("no errors", errors, [])
  await bad(page, errors, "u", "events", "text", /not a list/)
  await context.close()
}

console.log("\n== timeline")
{
  const items = [
    { id: 1, title: "Applied <b>", date: "2026-12-01", description: "At the ward" },
    { title: "Checked", date: "not a date", status: "current" },
    { title: "Ready", status: "constructor" },
  ]
  const { page, context, errors } = await open(`<nui-timeline id="t" items='${json(items)}'></nui-timeline>`)
  has("items from the attribute, as text", await shows(page, "t"), "Applied <b>")
  has("a BS date", await shows(page, "t"), "Mangsir 15th, 2083")
  same("steps, one of them now", [await page.locator("#t li").count(), await page.locator("#t [aria-current=step]").count()], [3, 1])
  check("a status that means nothing is done", !(await shows(page, "t")).includes("function"))
  await set(page, "t", "items", { 5: { title: "From an object" } })
  await settle(page)
  has("a filtered Collection", await shows(page, "t"), "From an object")
  await attr(page, "t", "locale", "ne")
  await set(page, "t", "items", items)
  await settle(page)
  has("in Nepali", await shows(page, "t"), "अहिले")
  same("no errors", errors, [])
  await bad(page, errors, "t", "items", 5, /not a list/)
  errors.length = 0
  await attr(page, "t", "items", "{bad")
  await settle(page)
  check("bad JSON is reported once", errors.length === 1 && /bad `items` JSON/.test(errors[0]), errors.join("|"))
  await context.close()
}

console.log("\n== opening hours")
for (const timezoneId of ["Asia/Kathmandu", "America/New_York"]) {
  const day = { from: "10:00", to: "17:00" }
  const hours = { sunday: day, monday: [day], tuesday: day, wednesday: day, thursday: day, friday: "all-day", saturday: "closed" }
  // Tuesday noon in Nepal.
  const { page, context, errors } = await open(`<nui-opening-hours id="o" hours='${json(hours)}'></nui-opening-hours>`, {
    time: "2026-12-29T12:00:00+05:45",
    timezoneId,
  })
  has(`open at noon in Nepal (${timezoneId})`, await shows(page, "o"), "Open now")
  same("says so where the reader is elsewhere", (await shows(page, "o")).includes("times in Nepal"), timezoneId !== "Asia/Kathmandu")
  await page.clock.runFor(6 * 3_600_000)
  has("and closed by six", await shows(page, "o"), "Closed, opens tomorrow")
  if (timezoneId === "Asia/Kathmandu") {
    await set(page, "o", "specialDays", [{ ad: "2026-12-30", hours: "closed", reason: "Stock day" }])
    await page.clock.runFor(100)
    has("a special day, as a property", await shows(page, "o"), "Stock day")
    await set(page, "o", "seasons", [{ ad: ["12-01", "12-31"], hours, name: "Winter hours" }])
    await page.clock.runFor(100)
    has("a season", await shows(page, "o"), "Winter hours")
    await set(page, "o", "hours", { sunday: null, monday: [null], tuesday: 5 })
    await page.clock.runFor(100)
    same("junk is not known, and no error", [(await shows(page, "o")).includes("Not known"), errors], [true, []])
    await bad(page, errors, "o", "hours", "closed", /bad data: `/)
    same("shows nothing then", await shows(page, "o"), "")
  }
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== exchange rates")
{
  const rates = {
    date: nepalDay(),
    rates: [
      { code: "USD", name: "U.S. Dollar", unit: 1, buy: "133.00", sell: "133.60" },
      { code: "XXX", name: "<img src=x onerror=alert(1)>", unit: "10", buy: "0.00", sell: null },
    ],
  }
  const requests = []
  const { page, context, errors } = await open(`<nui-exchange-rates id="x" rates='${json(rates)}'></nui-exchange-rates>`)
  page.on("request", (request) => requests.push(request.url()))
  has("prices sent as text", await shows(page, "x"), "133.60")
  has("today's", await shows(page, "x"), "Today’s rates")
  same("a name is text", await page.locator("#x img").count(), 0)
  await set(page, "x", "rates", { ...rates, date: "2026-01-01" })
  await settle(page)
  has("old rates say so", await shows(page, "x"), "Not today’s rates")
  await attr(page, "x", "locale", "ne")
  await settle(page)
  has("in Nepali", await shows(page, "x"), "१३३.६०")
  await set(page, "x", "rates", null)
  await settle(page)
  check("none", !(await shows(page, "x")).includes("१३३"))
  same("it fetches nothing", requests, [])
  same("no errors", errors, [])
  await bad(page, errors, "x", "rates", { date: "2026-01-01", rates: "no" }, /not a list/)
  await context.close()
}

console.log("\n== activity graph")
{
  const days = [
    { date: nepalDay(), count: "3" },
    { date: nepalDay(), count: 2 },
    { date: nepalDay(-1), count: 0, color: "rgb(200, 0, 0)", label: "Absent" },
    { date: "junk", count: 1 },
  ]
  const { page, context, errors } = await open(`<nui-activity-graph id="g" aria-label="Visits" days='${json(days)}'></nui-activity-graph>`)
  const today = page.locator("#g [aria-current=date]")
  has("the day's counts added up", await today.getAttribute("aria-label"), ": 5")
  same("the graph has its name", await page.locator("#g [role=group][aria-label=Visits]").count(), 1)
  await today.focus()
  await page.keyboard.press("ArrowUp")
  const focused = () => page.evaluate(() => document.getElementById("g").shadowRoot.activeElement?.getAttribute("aria-label"))
  has("arrow keys move, and say the label", await focused(), ": Absent")
  await set(page, "g", "legend", [{ color: "rgb(200, 0, 0)", label: "Away" }])
  await settle(page)
  has("a legend", await shows(page, "g"), "Away")
  await set(page, "g", "days", [])
  await attr(page, "g", "locale", "ne")
  await settle(page)
  has("new days, in Nepali", await today.getAttribute("aria-label"), ": ०")
  same("no errors", errors, [])
  await bad(page, errors, "g", "days", "x", /not a list/)
  await context.close()
}

console.log("\n== data table")
{
  const columns = [
    { key: "name", header: "Name" },
    { key: "joined", header: "Joined", type: "date", dateFormat: "nnn" },
    { key: "paid", header: "Paid", type: "amount", total: true },
    { key: "constructor", header: "Odd" },
  ]
  const rows = [
    { id: 1, name: "सीता", joined: "2026-04-14", paid: "1000.50" },
    { id: 2, name: "Ram <b>", joined: "2026-04-15", paid: 200000, secret: "hidden" },
    { id: 3, name: "कमल", joined: null, paid: { toString: 1 } },
  ]
  const { page, context, errors } = await open(
    `<form><nui-data-table id="t" caption="Members" search page-size="2" columns='${json(columns)}' rows='${json(rows)}'></nui-data-table></form>`
  )
  await page.evaluate(() => {
    window.log = []
    for (const type of ["input", "change"]) document.addEventListener(type, (e) => window.log.push(`${type}:${e.target.id}`))
  })
  const names = () => page.locator("#t tbody tr td:first-child").allTextContents()
  same("a page of rows, names as text", await names(), ["सीता", "Ram <b>"])
  has("the total of all pages", await shows(page, "t"), "2,01,000.50")
  has("a BS date, with the default format", await shows(page, "t"), "Baishakh 1st, 2083")
  check("an inherited name is not a value", !(await shows(page, "t")).includes("function"))
  await page.locator("#t").getByRole("button", { name: "Next page" }).focus()
  await page.keyboard.press("Enter")
  await settle(page)
  same("the next page, by keyboard", await names(), ["कमल"])
  await page.locator("#t").getByRole("searchbox").focus()
  await page.keyboard.type("sita")
  await settle(page)
  same("searched by keyboard, in English letters", await names(), ["सीता"])
  await page.keyboard.press("Control+a")
  await page.keyboard.press("Delete")
  await page.locator("#t").getByRole("button", { name: "Paid" }).focus()
  await page.keyboard.press("Enter")
  await settle(page)
  same("sorted by the amount, not as text", await names(), ["सीता", "Ram <b>"])
  await page.keyboard.press("Enter")
  await settle(page)
  same("and the other way", (await names())[0], "Ram <b>")
  same("nothing reaches the page", await page.evaluate(() => window.log), [])
  await set(page, "t", "rows", [{ name: "New", paid: 1 }])
  await settle(page)
  same("new rows as a property", await names(), ["New"])
  await page.evaluate(() => (document.getElementById("t").rows = [{ name: true, joined: new Date(2026, 3, 14), paid: 1 }]))
  await settle(page)
  has("a Date object and a boolean", await shows(page, "t"), "trueBaishakh 1st, 2083")
  await set(page, "t", "rows", [{ name: "New", paid: 1 }])
  await settle(page)
  await attr(page, "t", "locale", "ne")
  await settle(page)
  has("in Nepali", await shows(page, "t"), "१ मध्ये १–१")
  same("no errors", errors, [])
  await bad(page, errors, "t", "rows", "none", /not a list/)
  await context.close()
}

console.log("\n== data map")
{
  const { page, context, errors } = await open(
    `<nui-data-map id="m" caption="Literacy <b>" values='{"Kathmandu":"89.5","कास्की":82,"Jhapa":null}'></nui-data-map>`
  )
  has("caption as text", await shows(page, "m"), "Literacy <b>")
  has("a value sent as text, by name", await shows(page, "m"), "Kathmandu89.50")
  same("77 districts in the table", await page.locator("#m tbody tr").count(), 77)
  const status = () => page.locator("#m [role=status]").textContent()
  await page.locator("#m [role=region]").focus()
  await page.keyboard.press("ArrowDown")
  await settle(page)
  same("arrow keys choose a place", await status(), "Kathmandu: 89.50")
  await page.keyboard.press("ArrowDown")
  await settle(page)
  same("and the next", await status(), "Kaski: 82")
  await attr(page, "m", "level", "province")
  await set(page, "m", "values", { Bagmati: 5 })
  await attr(page, "m", "locale", "ne")
  await settle(page)
  same("provinces, in Nepali", await page.locator("#m tbody tr").count(), 7)
  has("with the value", await shows(page, "m"), "बागमती५")
  same("no errors", errors, [])
  await bad(page, errors, "m", "values", 3, /bad data: `/)
  await context.close()
}

console.log("\n== avatar")
{
  const png = "data:image/png;base64,iVBORw0KGgo="
  const { page, context, errors } = await open(
    `<p>By <nui-avatar id="a" name="Sita Sharma" src="javascript:alert(1)"></nui-avatar> <nui-avatar id="b" name="श्रेष्ठ" src="${png}"></nui-avatar> <nui-avatar id="c" name="Ram &lt;b&gt;" src="/photo"></nui-avatar></p>`
  )
  same("initials, and no script or data address", [await shows(page, "a"), await page.locator("#a img").count(), await page.locator("#b img").count()], ["SS", 0, 0])
  same("a whole syllable", await shows(page, "b"), "श्रे")
  same("the name is read out", await page.locator("#a [role=img]").getAttribute("aria-label"), "Sita Sharma")
  same("a web address is used", await page.locator("#c img").getAttribute("src"), "/photo")
  same("it sits in a line", await page.evaluate(() => getComputedStyle(document.getElementById("a")).display), "inline-block")
  await attr(page, "a", "name", "Hari")
  await settle(page)
  same("a new name", await shows(page, "a"), "H")
  same("no errors", errors, [])
  await context.close()
}

console.log("\n== each alone, set before the script loads, in New York")
{
  const given = {
    "amount": ["value", "5", "Rs. 5"],
    "relative-time": ["value", "2026-04-14", "ago"],
    "receipt": ["bill", BILL, "Himal Store"],
    "countdown": ["until", "2030-01-01", "left"],
    "date-converter": ["locale", "ne", "आज"],
    "upcoming-days": ["events", [{ title: "Soon", from: nepalDay(2) }], "Soon"],
    "timeline": ["items", [{ title: "Step" }], "Step"],
    "opening-hours": ["hours", {}, "Not known"],
    "exchange-rates": ["rates", { date: "2026-01-01", rates: [{ code: "USD", buy: 1 }] }, "USD"],
    "activity-graph": ["days", [], "Less"],
    "data-table": ["columns", [{ key: "a", header: "Column" }], "Column"],
    "data-map": ["values", { Kaski: 1 }, "Kaski"],
    "avatar": ["name", "Sita Sharma", "SS"],
    "event-calendar": ["events", [{ title: "Set early", from: nepalDay() }], "Set early"],
  }
  for (const [tag, [name, value, want]] of Object.entries(given)) {
    const { page, context, errors } = await open(`<nui-${tag} id="x"></nui-${tag}>`, { script: "", timezoneId: "America/New_York" })
    // `name`, `until` and `locale` are attributes only; a framework sets those as such.
    if (["until", "locale", "name"].includes(name)) await attr(page, "x", name, value)
    else await set(page, "x", name, value)
    await page.addScriptTag({ url: `/nui/${tag}.js`, type: "module" })
    await settle(page)
    has(`nui-${tag}`, await shows(page, "x"), want)
    if (typeof value === "object") {
      // As Vue and React set what is an attribute in the page's HTML.
      await set(page, "x", name, null)
      await set(page, "x", name, JSON.stringify(value))
      await settle(page)
      has("  and from JSON text in the property", await shows(page, "x"), want)
    }
    same("  no errors, and no form field", [errors, await page.evaluate((tag) => customElements.get(`nui-${tag}`).formAssociated ?? false, tag)], [[], false])
    // Moved, then taken out.
    await page.evaluate(() => {
      const el = document.getElementById("x")
      document.body.appendChild(document.createElement("div")).append(el)
    })
    await settle(page)
    has("  still there after a move", await shows(page, "x"), want)
    await context.close()
  }
}

if (process.env.SHOTS) {
  const day = { from: "10:00", to: "17:00" }
  const week = Object.fromEntries(["sunday", "monday", "tuesday", "wednesday", "thursday", "friday"].map((d) => [d, day]))
  const pictures = {
    text: `<p style="font: 20px serif">Total <nui-amount value="1234567.5"></nui-amount>, saved <nui-relative-time value="2026-04-14"></nui-relative-time>,
      SEE in <nui-countdown until="2030-01-01"></nui-countdown>. <nui-avatar name="Sita Sharma"></nui-avatar> <nui-avatar name="श्रेष्ठ"></nui-avatar></p>`,
    receipt: `<nui-receipt bill='${json(BILL)}'></nui-receipt>`,
    sheet: `<nui-receipt bill='${json({ ...BILL, layout: "sheet", title: "Tax Invoice" })}'></nui-receipt>`,
    converter: `<nui-date-converter></nui-date-converter>`,
    upcoming: `<nui-upcoming-days events='${json([{ title: "Maghe Sankranti", from: nepalDay(16), holiday: true }, { title: "Parents’ day", from: nepalDay(3) }])}'></nui-upcoming-days>`,
    timeline: `<nui-timeline items='${json([{ title: "Applied", date: "2026-12-01", description: "At the ward office" }, { title: "Checked", status: "current" }, { title: "Ready", status: "upcoming" }])}'></nui-timeline>`,
    hours: `<nui-opening-hours hours='${json({ ...week, saturday: "closed" })}'></nui-opening-hours>`,
    rates: `<nui-exchange-rates rates='${json({ date: nepalDay(), rates: [{ code: "USD", unit: 1, buy: 133, sell: 133.6 }, { code: "INR", unit: 100, buy: 160, sell: 160.15 }] })}'></nui-exchange-rates>`,
    graph: `<nui-activity-graph aria-label="Visits" days='${json(Array.from({ length: 90 }, (_, i) => ({ date: nepalDay(-i), count: (i * 7) % 5 })))}'></nui-activity-graph>`,
    table: `<nui-data-table caption="Members" search page-size="3" columns='${json([{ key: "name", header: "Name" }, { key: "joined", header: "Joined", type: "date" }, { key: "paid", header: "Paid", type: "amount", total: true }])}' rows='${json(["Sita", "Ram", "Kamal", "Hari"].map((name, i) => ({ name, joined: nepalDay(-i * 40), paid: 1000 * (i + 1) })))}'></nui-data-table>`,
    map: `<nui-data-map caption="Literacy" values='{"Kathmandu":89,"Kaski":82,"Jhapa":75,"Humla":47,"Banke":62}'></nui-data-map>`,
  }
  for (const [name, body] of Object.entries(pictures)) {
    for (const width of [360, 900]) {
      const { page, context } = await open(body, { width })
      await settle(page)
      await page.screenshot({ path: `${process.env.SHOTS}/${name}-${width}.png`, fullPage: true })
      const wide = await page.evaluate(() => document.documentElement.scrollWidth)
      check(`${name} fits ${width}px`, wide <= width, `${wide}px`)
      await context.close()
    }
  }
}

await browser.close()
console.log(failed ? `\n${failed} FAILED, ${passed} passed` : `\nAll ${passed} passed`)
process.exit(failed ? 1 : 0)
