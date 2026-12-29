// Drives the Laravel demo in a real browser. Start it first: ./setup-demo.sh, then `php artisan serve` there.
import * as playwright from "playwright-core"

const BASE = process.env.BASE ?? "http://127.0.0.1:8000"
const engine = process.env.BROWSER ?? "chromium"
const browser = await playwright[engine].launch({ executablePath: engine === "chromium" ? process.env.CHROME || undefined : undefined })
let failed = 0
const check = (name, ok, detail = "") => {
  if (!ok) failed++
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`)
}

async function open(query, timezoneId = "Asia/Kathmandu", block) {
  const context = await browser.newContext({ timezoneId, viewport: { width: 1000, height: 900 } })
  const page = await context.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()))
  page.on("dialog", (dialog) => (errors.push("an alert opened"), dialog.dismiss()))
  if (block) await page.route("**/nui/**", (route) => route.abort())
  await page.goto(BASE + query)
  return { page, context, errors }
}

/** Computed styles, leaving out sizes, which follow from how much is on the page. */
const styles = (page, selector) =>
  page.evaluate(([selector, firefox]) => {
    const root = selector ? document.querySelector(selector).shadowRoot : document.body
    const all = [...root.querySelectorAll("*")].filter((el) => !el.closest("nui-date-picker, nui-event-calendar, script"))
    return (selector ? all : [document.documentElement, document.body, ...all]).map((el) => {
      const style = getComputedStyle(el)
      return el.tagName + [...style]
        // Bootstrap's own variables are inherited, and nothing of ours reads them.
        // Firefox lists inherited variables on some pages only, with the same values.
        .filter((p) => !p.startsWith(firefox ? "--" : "--bs-") && !/^(width|height|block-size|inline-size|perspective-origin|transform-origin)$/.test(p))
        .map((p) => `${p}:${style.getPropertyValue(p)}`)
        .sort()
        .join(";")
    })
  }, [selector, engine === "firefox"])

/** The page is back with errors, and its tags are ready: Firefox shows it before they are. */
async function refused(page) {
  await page.locator("#errors").waitFor()
  await page.waitForLoadState()
  await page.waitForFunction(() => customElements.get("nui-date-picker"))
}

// A known date: 1 Baisakh 2083 is 14 April 2026, so 10 Baisakh is 23 April.
async function pickBaisakh10(page) {
  await page.evaluate(() => {
    const picker = document.querySelector("nui-date-picker")
    picker.setAttribute("value", "2026-04-14")
    picker.closest("form").reset()
  })
  await page.locator("nui-date-picker button").first().click()
  await page.locator('nui-date-picker [data-day="2083-01-10"] button').click()
}

for (const query of ["/", "/?bootstrap"]) {
  console.log(`\n== ${query}`)
  const { page, context, errors } = await open(query)
  const trigger = page.locator("nui-date-picker button").first()
  const dialog = page.locator("nui-date-picker [role=dialog]")
  const focused = () =>
    page.evaluate(() => {
      const el = document.activeElement?.shadowRoot?.activeElement ?? document.activeElement
      return el.closest("[data-today]") ? "today" : (el.closest("[data-day]")?.dataset.day ?? el.textContent.trim())
    })
  const closed = () => dialog.waitFor({ state: "detached", timeout: 2000 }).then(() => true, () => false)
  const value = () => page.evaluate(() => new FormData(document.querySelector("form")).get("date"))
  const day = (offset) =>
    page.evaluate((offset) => {
      const d = new Date()
      d.setDate(d.getDate() + offset)
      return d.toLocaleDateString("en-CA")
    }, offset)

  // Popup, by mouse
  await trigger.click()
  check("mouse opens", await dialog.isVisible())
  await page.locator("h1").click()
  check("outside click closes", await closed())
  await trigger.click()
  await trigger.click()
  check("second click closes", await closed())

  // Popup, by keyboard
  await trigger.focus()
  await page.keyboard.press("Enter")
  await dialog.waitFor()
  await page.waitForTimeout(100)
  check("Enter opens, focus on today", (await focused()) === "today", await focused())
  await page.keyboard.press("Escape")
  check("Escape closes", await closed())
  check("focus returns to the button", await trigger.evaluate((el) => el.getRootNode().activeElement === el))
  await page.keyboard.press("Space")
  await dialog.waitFor()
  let tabs = 0
  while (tabs < 12 && (await dialog.count())) {
    await page.keyboard.press("Tab")
    await page.waitForTimeout(150)
    tabs++
  }
  check("Tab past the end closes", await closed(), `still open after ${tabs} tabs`)

  // Choosing and submitting
  check("empty required field is invalid", await page.evaluate(() => !document.querySelector("form").checkValidity()))
  await trigger.focus()
  await page.keyboard.press("Enter")
  await dialog.waitFor()
  await page.waitForTimeout(100)
  await page.keyboard.press("ArrowRight")
  await page.waitForTimeout(150)
  check("arrow moves off today", (await focused()) !== "today", await focused())
  await page.keyboard.press("Enter")
  const tomorrow = await day(1)
  check("arrows choose a day", (await value()) === tomorrow, `${await value()} != ${tomorrow}`)
  await page.getByRole("button", { name: "Send" }).click()
  await refused(page)
  check("old value returns after a validation error", (await value()) === tomorrow, await value())
  check("invalid title does not mark the date", (await trigger.getAttribute("aria-invalid")) === "false")
  await page.fill("#title", "Visit")
  await page.getByRole("button", { name: "Send" }).click()
  const received = JSON.parse(await page.locator("#received").textContent())
  check("PHP receives the date", received.date === tomorrow, JSON.stringify(received))

  // Form behaviour
  await pickBaisakh10(page)
  check("mouse chooses a day", (await value()) === "2026-04-23", await value())
  await page.evaluate(() => document.querySelector("form").append(document.querySelector("nui-date-picker")))
  await page.waitForTimeout(100)
  check("a moved picker keeps the choice", (await value()) === "2026-04-23" && /Baishakh 10/.test(await trigger.textContent()), await trigger.textContent())
  check("choice differs before reset", (await value()) !== "2026-04-14")
  await page.getByRole("button", { name: "Reset" }).click()
  await page.waitForTimeout(100)
  check("reset restores the value attribute", (await value()) === "2026-04-14", await value())
  await page.evaluate(() => {
    const picker = document.querySelector("nui-date-picker")
    picker.setAttribute("value", "2026-04-14 00:00:00")
    picker.closest("form").reset()
  })
  check("Laravel datetime text is read, shown in BS", /Baishakh 1/.test(await trigger.textContent()) && (await value()) === "2026-04-14", await trigger.textContent())
  await page.evaluate(() => {
    const picker = document.querySelector("nui-date-picker")
    picker.setAttribute("value", "not a date")
    picker.closest("form").reset()
  })
  check("unreadable text is sent as it came", (await value()) === "not a date", await value())
  check("the label names the button", (await trigger.getAttribute("aria-label")) === "Date")
  await page.locator("label[for=date]").click()
  check("label click reaches the picker", await page.evaluate(() => document.activeElement.tagName === "NUI-DATE-PICKER"))
  await page.evaluate(() => {
    const set = document.createElement("fieldset")
    set.disabled = true
    const picker = document.querySelector("nui-date-picker")
    picker.replaceWith(set)
    set.append(picker)
  })
  check("disabled fieldset disables it", (await trigger.isDisabled()) && (await value()) === null)

  // Calendar
  const calendar = page.locator("nui-event-calendar")
  const list = await calendar.locator("ul").textContent()
  check("events from PHP are listed", ['Bob\'s "review" <b>&</b>', "दशैं बिदा", "Good link"].every((t) => list.includes(t)), list)
  const todayCell = calendar.locator('button[aria-current="date"]')
  check("events are on their day", /3 events/.test(await todayCell.getAttribute("aria-label")), await todayCell.getAttribute("aria-label"))
  check("only the safe link is a link", (await calendar.locator("a").count()) === 1)
  // A date the server refuses comes back, and marks the picker.
  await page.reload()
  await page.fill("#title", "Visit")
  await page.evaluate(() => {
    const picker = document.querySelector("nui-date-picker")
    picker.setAttribute("value", "1900-01-01")
    picker.closest("form").reset()
    document.querySelector("#title").value = "Visit"
  })
  check("a year the calendar lacks shows the placeholder", /Pick a date/.test(await trigger.textContent()) && (await value()) === "1900-01-01", await trigger.textContent())
  await page.evaluate(() => {
    const picker = document.querySelector("nui-date-picker")
    picker.setAttribute("value", "not a date")
    picker.closest("form").reset()
    document.querySelector("#title").value = "Visit"
  })
  await page.getByRole("button", { name: "Send" }).click()
  await refused(page)
  check("a refused date comes back and marks the picker", (await value()) === "not a date" && (await trigger.getAttribute("aria-invalid")) === "true", await value())

  // Markup the demo does not have.
  await page.evaluate(() => {
    const today = new Date().toLocaleDateString("en-CA")
    const events = JSON.stringify({ 3: { title: "Kept by filter", from: today, to: "" } })
    document.body.insertAdjacentHTML("beforeend", `<nui-event-calendar id="extra"></nui-event-calendar><nui-date-picker id="gone" hidden></nui-date-picker><div style="visibility:hidden"><nui-date-picker id="unseen"></nui-date-picker></div>`)
    const calendar = document.createElement("nui-event-calendar")
    calendar.id = "filtered"
    calendar.setAttribute("events", events)
    document.body.append(calendar)
  })
  check("a filtered Collection with an empty `to` is shown", (await page.locator("#filtered ul").textContent()).includes("Kept by filter"))
  check("`hidden` hides a tag", await page.locator("#gone").isHidden())
  check("inherited visibility hides a tag", await page.locator("#unseen button").isHidden())
  await page.addScriptTag({ url: "/nui/index.js?again", type: "module" })
  check("no errors in the page", errors.length === 0, errors.join(" | "))
  await context.close()
}

console.log("\n== both")
{
  const { page, context } = await open("/", "America/New_York")
  await pickBaisakh10(page)
  await page.fill("#title", "Visit")
  await page.getByRole("button", { name: "Send" }).click()
  const received = JSON.parse(await page.locator("#received").textContent())
  check("PHP receives the chosen day from a New York browser", received.date === "2026-04-23", received.date)
  await context.close()
}

for (const query of ["/", "/?bootstrap"]) {
  const off = await open(query, undefined, true)
  const on = await open(query)
  const [a, b] = [await styles(off.page), await styles(on.page)]
  const at = a.findIndex((line, i) => line !== b[i])
  check(`our CSS does not change the page (${query})`, a.length === b.length && at === -1, `${a.length}/${b.length} differs at ${a[at]?.slice(0, 40)}`)
  await off.context.close()
  await on.context.close()
}

const looks = []
for (const query of ["/", "/?bootstrap"]) {
  const { page, context } = await open(query)
  await page.locator("nui-date-picker button").first().click()
  await page.waitForTimeout(400)
  await page.screenshot({ path: `../build/${query === "/" ? "plain" : "bootstrap"}.png` })
  // The same box on both pages, so that only styles can differ, not positions.
  await page.addStyleTag({ content: "nui-date-picker, nui-event-calendar { position: fixed !important; left: 40px !important; top: 40px !important; width: 900px !important; }" })
  await page.mouse.move(0, 0)
  await page.waitForTimeout(400)
  looks.push([await styles(page, "nui-date-picker"), await styles(page, "nui-event-calendar")])
  await page.reload()
  await page.locator("nui-date-picker button").first().click()
  await page.waitForTimeout(400)
  // Put the navbar over the popup, as a scrolled page would.
  const covers = await page.evaluate(() => {
    const host = document.querySelector("nui-date-picker")
    const box = host.shadowRoot.querySelector("[role=dialog]").getBoundingClientRect()
    const nav = document.querySelector("nav")
    Object.assign(nav.style, { position: "fixed", zIndex: 1030, top: `${box.top}px`, left: 0, right: 0, height: `${box.height}px` })
    return document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) === host
  })
  check(`popup is above a sticky navbar (${query})`, covers)
  await context.close()
}
for (const [i, name] of ["picker", "calendar"].entries()) {
  const [a, b] = [looks[0][i], looks[1][i]]
  const at = a.findIndex((line, n) => line !== b[n])
  const diff = at === -1 ? "" : a[at].split(";").filter((p) => !b[at].split(";").includes(p)).slice(0, 4).join(";")
  check(`Bootstrap does not change the ${name}`, a.length === b.length && at === -1, `${a.length}/${b.length} ${diff}`)
}

// The other tags, on a Laravel page that edits a saved record.
for (const query of ["", "?bootstrap"]) {
  console.log(`\n== /fields${query}`)
  const { page, context, errors } = await open(`/fields${query}`)
  const sent = () => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form"))))
  const field = (name) => page.locator(`nui-${name}-input input:not([type=hidden])`)
  const before = await sent()
  check(
    "saved values from a Carbon date, a decimal, a plain phone and an array are read",
    before.date === "2026-04-14" && before.amount === "1234567.5" && before.phone === "+9779841234567" && before.address === '{"province":1,"district":4,"municipality":36,"ward":5}',
    JSON.stringify(before)
  )
  const shown = await page.locator("main > p").first().textContent()
  check("a saved date reads in BS, in both languages", shown.includes("Baishakh 1st, 2083") && shown.includes("२०८३ वैशाख १"), shown)
  await field("amount").fill("2500")
  await field("phone").fill("9801112222")
  await page.locator("nui-address-picker select").nth(3).selectOption("7")
  // The title is missing: everything must come back.
  await field("phone").press("Enter")
  await refused(page)
  const back = await sent()
  check(
    "old() values return after a validation error, Enter having sent the form",
    back.amount === "2500" && back.phone === "+9779801112222" && JSON.parse(back.address).ward === 7,
    JSON.stringify(back)
  )
  await page.fill("#title", "Visit")
  await page.getByRole("button", { name: "Save" }).click()
  const received = JSON.parse(await page.locator("#received").textContent())
  check(
    "PHP receives all of them",
    received.date === "2026-04-14" && received.amount === "2500" && received.phone === "+9779801112222" && JSON.parse(received.address).ward === 7,
    JSON.stringify(received)
  )
  await field("phone").fill("98011")
  await page.getByRole("button", { name: "Save" }).click()
  await page.waitForTimeout(300)
  check("half a phone number is not sent", (await page.locator("#received").count()) === 1 && (await page.evaluate(() => !document.querySelector("form").checkValidity())))
  await page.screenshot({ path: `../build/fields${query ? "-bootstrap" : ""}.png`, fullPage: true })
  check("no errors in the page", errors.length === 0, errors.join(" | "))
  await context.close()
}

await browser.close()
console.log(failed ? `\n${failed} FAILED` : "\nAll passed")
process.exit(failed ? 1 : 0)
