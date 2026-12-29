// The other form tags. Each goes through the same steps, then what is its own.
import { readdirSync } from "node:fs"

import { attr, check, engine, ev, finish, FORM, open, prop, reset, same, sent, set, settle, submitted, takeLog, valid } from "./check-page.mjs"

const el = (page, css) => page.locator(`#a ${css}`)
const field = (page, n = 0) => el(page, "input:not([type=hidden]):not(.sr-only), textarea").nth(n)
const day = async (page, bs) => el(page, `[data-day="${bs}"] button`).click()
const json = JSON.stringify
const range = (from, to) => json({ from, to })
const bill = (name, quantity, rate) => json({ items: [{ name, rate, quantity }] })
const certificate = { number: "12-01-70-12345", district: "27", issuedOn: "2020-04-14", type: "descent" }
const fruit = `options='[{"value":"a","label":"Apple"},{"value":"b","label":"Banana"}]'`

/**
 * `first` is the saved value, `second` one a script writes, `type` what a user
 * does in an empty field to get `want`, with keys alone where `keys` is true.
 */
const TAGS = [
  { tag: "date-input", first: "2026-04-14", second: "2026-04-20", junk: "2026-02-30", want: "2026-04-20", message: "Please enter a date.",
    type: (page) => field(page).pressSequentially("20830107"), ne: ["value", "२०८३-०१-०१"] },
  { tag: "time-input", first: "19:30", second: "08:15", junk: "noonish", want: "20:15", message: "Please enter a time.",
    type: (page) => field(page).pressSequentially("8:15 pm"), ne: ["value", "७:३०"] },
  { tag: "date-range-picker", first: range("2026-04-14", "2026-04-20"), second: range("2026-04-15", "2026-04-16"), junk: "soon",
    start: range("2026-04-14", "2026-04-14"), want: range("2026-04-14", "2026-04-18"), message: "Please pick the dates.", expected: /bad `value`/,
    type: async (page) => {
      await el(page, "button").first().click()
      await day(page, "2083-01-05")
      await page.keyboard.press("Escape")
    }, ne: ["text", "वैशाख"] },
  { tag: "date-filter", first: range("2026-04-14", "2026-04-20"), second: range("2026-04-15", "2026-04-16"), junk: "[1]", message: "Please pick the dates.", expected: /bad `value`/,
    want: "today", type: (page) => el(page, "button").getByText("Today", { exact: true }).click(), ne: ["text", "आज"] },
  { tag: "text-input", first: "नमस्ते", second: "काठमाडौं", want: "नमस्ते ", message: "Please fill in this field.",
    type: (page) => field(page).pressSequentially("namaste "), ne: ["text", "नेपाली"] },
  { tag: "national-id-input", first: "1234567890", second: "9876543210", junk: "12-x", want: "5556667778", message: "Please enter the ID number.",
    type: (page) => field(page).pressSequentially("5556667778"), ne: ["value", "१२३-४५६-७८९-०"] },
  { tag: "postal-code-input", first: "30608", second: "3060801", junk: "99999", want: "10101", message: "Please enter a postal code.",
    type: (page) => field(page).pressSequentially("10101"), ne: ["value", "३०६०८"] },
  { tag: "name-input", first: json({ en: "Ram", ne: "राम" }), second: json({ en: "Hari", ne: "हरि" }), junk: "Ram", want: json({ en: "Sita", ne: "सीता" }), message: "Please enter the name in both.", expected: /bad `value`/,
    type: (page) => field(page).pressSequentially("Sita"), ne: ["text", "अङ्ग्रेजीमा"] },
  { tag: "fiscal-year-picker", first: range("2025-07-17", "2026-07-16"), second: range("2024-07-16", "2025-07-16"), junk: "2082/83", message: "Please pick a fiscal year.", expected: /bad `value`/,
    want: "shown", type: async (page) => {
      await el(page, "button").first().click()
      await el(page, "button").getByText("Whole year", { exact: true }).click()
    }, ne: ["text", "२०८"] },
  { tag: "land-area-input", first: "5476", second: "10952", junk: "two ropani", want: "16428", message: "Please enter the area.",
    type: (page) => field(page).pressSequentially("3"), ne: ["value", "१"] },
  { tag: "wheel-picker", first: "2026-04-14", second: "2026-04-20", junk: "2026-02-30", want: "shown", message: "Please pick a date.",
    type: async (page) => {
      await el(page, "[role=listbox]").nth(2).focus()
      await page.keyboard.press("ArrowDown")
      await page.waitForTimeout(600)
    }, ne: ["text", "वैशाख"] },
  { tag: "code-input", first: "123456", second: "654321", junk: "12a", want: "908172", message: "Please enter the code.",
    type: (page) => field(page).pressSequentially("908172"), ne: ["text", "१"] },
  { tag: "citizenship-input", first: json(certificate), second: json({ ...certificate, number: "99" }), junk: "99-1", expected: /bad `value`/,
    want: json(certificate), message: "Please fill in the whole certificate.",
    type: async (page) => {
      await field(page, 0).pressSequentially(certificate.number)
      await el(page, "[role=combobox]").first().pressSequentially("Kathmandu")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await el(page, "input[id$=issuedOn]").pressSequentially("20770102")
      await el(page, "select").selectOption("descent")
    }, ne: ["text", "नागरिकता"] },
  { tag: "search", attrs: fruit, first: "b", second: "a", junk: "zz", want: "a", message: "Please choose one.",
    type: async (page) => {
      await field(page).pressSequentially("app")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
    }, ne: ["placeholder", "खोज्नुहोस्"] },
  { tag: "preeti-input", first: "नेपाल", second: "abc", want: "hello", message: "Please fill in this field.",
    type: (page) => field(page).pressSequentially("hello"), ne: ["text", "प्रीति"] },
  { tag: "sms-input", first: "hello", second: "नमस्ते", want: "see you", message: "Please fill in this field.",
    type: (page) => field(page).pressSequentially("see you"), ne: ["text", "भाग"] },
  { tag: "bill-maker", attrs: 'vat-percent="13"', first: bill("Rice", 2, 100), second: bill("Dal", 1, 80), junk: '{"items":"none"}', expected: /bad `value`/,
    want: bill("Tea", 2, 50), message: null,
    type: async (page) => {
      await el(page, "input[id*=name-]").pressSequentially("Tea")
      await el(page, "input[id*=quantity-]").fill("2")
      await el(page, "input[id*=rate-]").pressSequentially("50")
    }, ne: ["text", "सामान"] },
  { tag: "map-picker", first: json({ province: 3, district: 27 }), second: json({ province: 1, district: 4 }), junk: "bagmati", expected: /bad `value`/,
    want: "shown", message: "Please choose a district.",
    type: async (page) => {
      // Keys alone: a province, then a district.
      await el(page, "[tabindex='0']").first().focus()
      await page.keyboard.press("Enter")
      await settle(page)
      await page.keyboard.press("Enter")
    }, ne: ["text", "पूरै नेपाल"] },
]

const page_ = (tag, inner) =>
  FORM(`<fieldset id="set"><label for="a">L</label>${inner}</fieldset>`) + '<button type="button" id="out">Elsewhere</button>'

const only = process.env.ONLY?.split(",")

for (const t of TAGS) {
  if (only && !only.includes(t.tag)) continue
  console.log(`\n== ${t.tag} (${engine})`)
  const name = `nui-${t.tag}`
  const first = t.first.replaceAll("'", "&#39;")
  const { page, context, errors } = await open(
    page_(t.tag, `<${name} id="a" name="a" value='${first}' ${t.attrs ?? ""}></${name}>`),
    { timezoneId: process.env.TZ_ID }
  )
  await settle(page)
  const value = () => prop(page, "a")
  same("value from the attribute, and sent", [await value(), await sent(page, "a")], [t.first, t.first])
  same("and passes", await valid(page, "a"), true)
  await takeLog(page)
  await set(page, "a", "value", t.second)
  await settle(page)
  same("set by a script, with no events", [await value(), await sent(page, "a"), await takeLog(page)], [t.second, t.second, []])
  await reset(page)
  await settle(page)
  same("reset", [await value(), await takeLog(page)], [t.first, []])

  await set(page, "a", "required", true)
  await set(page, "a", "value", "")
  await settle(page)
  if (t.message) same("required and empty", [await valid(page, "a"), await prop(page, "a", "validationMessage")], [false, t.message])
  else same("required and empty", await valid(page, "a"), false)
  await page.locator("#send").click()
  same("so the form is not sent", await submitted(page), null)

  // The user, from empty or from where the calendar of the test stands.
  if (t.start) await set(page, "a", "value", t.start)
  await settle(page)
  await takeLog(page)
  await t.type(page)
  await settle(page)
  await page.locator("#out").focus()
  await settle(page)
  const got = await value()
  if (t.want === "today") check("the user's choice", /^\{"from":"\d{4}-\d\d-\d\d","to":"\d{4}-\d\d-\d\d"\}$/.test(got), got)
  else if (t.want === "shown") check("the user's choice", got !== "" && got !== t.first, got)
  else same("the user's choice", got, t.want)
  const log = await takeLog(page)
  same("events: input, and change at the end", [log.includes(`input:a:${got}`), log.at(-1), log[0]?.startsWith("input:")], [true, `change:a:${got}`, true])
  same("then valid", [await valid(page, "a"), await prop(page, "a", "validationMessage")], [true, ""])
  await page.locator("#send").click()
  same("and sent", (await submitted(page))?.a, got)

  await ev(page, () => document.getElementById("a").focus())
  check("focus() reaches inside", await ev(page, () => Boolean(document.getElementById("a").shadowRoot.activeElement)))
  check("the label names something", await ev(page, () => [...document.getElementById("a").shadowRoot.querySelectorAll("[aria-label]")].some((e) => e.getAttribute("aria-label") === "L")))

  await ev(page, () => (document.getElementById("set").disabled = true))
  await settle(page)
  const enabled = await ev(page, () =>
    [...document.getElementById("a").shadowRoot.querySelectorAll("input:not([type=hidden]):not(.sr-only), textarea, select, button, [tabindex='0']")]
      .filter((e) => !e.matches(":disabled, fieldset:disabled *, [aria-disabled=true]"))
      .map((e) => e.outerHTML.slice(0, 80))
  )
  same("a disabled fieldset disables it", [enabled, await sent(page, "a")], [[], null])
  await ev(page, () => (document.getElementById("set").disabled = false))
  await settle(page)
  same("and enables it again", await sent(page, "a"), got)

  if (t.junk) {
    await set(page, "a", "value", t.junk)
    await settle(page)
    same("text it can't read is kept and sent", [await value(), await sent(page, "a")], [t.junk, t.junk])
  }
  await set(page, "a", "value", t.first)
  await set(page, "a", "locale", "ne")
  await settle(page)
  const [where, words] = t.ne
  const shown = await ev(page, (where) => {
    const root = document.getElementById("a").shadowRoot
    if (where === "text") return root.textContent
    return [...root.querySelectorAll("input, textarea")].map((e) => (where === "value" ? e.value : e.placeholder)).join(" ")
  }, where)
  check("in Nepali", shown.includes(words), shown.slice(0, 120))
  same("no errors", errors.filter((e) => !t.expected?.test(e)), [])
  if (process.env.SHOTS) {
    await set(page, "a", "locale", "en")
    await settle(page)
    for (const width of [360, 900]) {
      await page.setViewportSize({ width, height: 800 })
      await page.screenshot({ path: `${process.env.SHOTS}/${t.tag}-${width}.png`, fullPage: true })
    }
  }
  await context.close()
}

const probe = async (title, inner, run) => {
  if (only && !only.includes("extra")) return
  console.log(`\n== ${title} (${engine})`)
  const { page, context, errors } = await open(FORM(inner) + '<button type="button" id="out">Elsewhere</button>')
  await settle(page)
  await run(page, errors)
  await context.close()
}

await probe("Enter, and text that is half typed", `<nui-date-input id="a" name="a"></nui-date-input><nui-national-id-input id="b" name="b"></nui-national-id-input>
  <nui-time-input id="t" name="t"></nui-time-input>`, async (page, errors) => {
  const date = page.locator("#a input:not([type=hidden])")
  await date.pressSequentially("2083-0")
  await date.press("Enter")
  await settle(page)
  same("a half date is not sent with Enter", await submitted(page), null)
  same("and says why", await prop(page, "a", "validationMessage"), "Enter a valid date.")
  await date.fill("")
  await date.pressSequentially("20830101")
  await date.press("Enter")
  await settle(page)
  same("Enter sends a whole one", (await submitted(page))?.a, "2026-04-14")
  const id = page.locator("#b input:not([type=hidden])")
  await id.pressSequentially("12345")
  await page.locator("#send").click()
  await settle(page)
  same("a short number stops the Send button", [await submitted(page), await valid(page, "b")], [null, false])
  await id.fill("")
  await id.pressSequentially("1234567890")
  await id.press("Enter")
  await settle(page)
  same("Enter sends the number", (await submitted(page))?.b, "1234567890")
  await id.pressSequentially("x")
  same("a letter is not kept", [await id.inputValue(), await prop(page, "b")], ["123-456-789-0", "1234567890"])
  await page.locator("#t input:not([type=hidden])").click()
  await page.locator("#t [role=option]").nth(2).click()
  await settle(page)
  check("a time chosen from the list", /^\d\d:\d\d$/.test(await prop(page, "t")), await prop(page, "t"))
  same("no errors", errors, [])
})

await probe("code", `<nui-code-input id="a" name="a" length="4"></nui-code-input>`, async (page, errors) => {
  const input = page.locator("#a input")
  await input.pressSequentially("12")
  await input.pressSequentially("ab")
  await settle(page)
  same("letters do not stay", [await input.inputValue(), await prop(page, "a")], ["12", "12"])
  same("a part of a code is invalid", [await valid(page, "a"), await prop(page, "a", "validationMessage")], [false, "Enter the whole code."])
  await input.pressSequentially("345")
  same("four digits, as asked", [await prop(page, "a"), await valid(page, "a")], ["1234", true])
  same("no errors", errors, [])
})

/** What a phone's Nepali keyboard does: the word is composed, then the space. */
const compose = async (page, input, parts) => {
  await input.focus()
  if (engine !== "chromium") return false
  const cdp = await page.context().newCDPSession(page)
  for (const part of parts)
    await cdp.send("Input.imeSetComposition", { text: part, selectionStart: part.length, selectionEnd: part.length })
  await cdp.send("Input.insertText", { text: parts.at(-1) })
  await cdp.send("Input.insertText", { text: " " })
  return true
}

await probe("composing with an input method", `<nui-text-input id="a" name="a"></nui-text-input><nui-text-input id="b" name="b"></nui-text-input>`, async (page, errors) => {
  if (await compose(page, page.locator("#a input"), ["न", "ने", "नेपा", "नेपाल"])) {
    await settle(page)
    same("Nepali letters stay as composed", await prop(page, "a"), "नेपाल ")
    await compose(page, page.locator("#b input"), ["n", "na", "nam", "namaste"])
    await settle(page)
    same("Latin letters composed become Nepali at the space", await prop(page, "b"), "नमस्ते ")
  }
  same("no errors", errors, [])
})

await probe("untrusted data", `<nui-search id="a" name="a" options='{"1":"One"}'></nui-search><nui-search id="b" name="b" options="{bad"></nui-search>
  <nui-search id="c" name="c"></nui-search><nui-bill-maker id="d" name="d" value='{"items":[null]}'></nui-bill-maker>`, async (page, errors) => {
  same("bad options and a bad bill: one line each", errors.sort(), ["nui-bill-maker: bad `value`.", "nui-search: bad `options`.", "nui-search: bad `options`."])
  same("the bill's text is kept", await prop(page, "d"), '{"items":[null]}')
  errors.length = 0
  await set(page, "c", "options", [{ value: 7, label: "<img src=x onerror=alert(1)>" }])
  await set(page, "c", "value", "7")
  await settle(page)
  same("a label is text, not HTML", [await page.locator("#c input:not([type=hidden])").inputValue(), await page.locator("#c img").count()], ["<img src=x onerror=alert(1)>", 0])
  await set(page, "c", "options", "text")
  await settle(page)
  same("text set as options is one line", errors, ["nui-search: bad `options`."])
})

await probe("bill: a buyer before the first item", `<nui-bill-maker id="a" name="a"></nui-bill-maker>`, async (page, errors) => {
  const customer = page.locator("#a input[id$=-customer]")
  await customer.pressSequentially("Sita")
  await settle(page)
  same("the name stays", [await customer.inputValue(), await prop(page, "a")], ["Sita", ""])
  await page.locator("#a input[id*=name-]").pressSequentially("Tea")
  await page.locator("#a input[id*=rate-]").pressSequentially("50")
  await settle(page)
  const quantity = page.locator("#a input[id*=quantity-]")
  await quantity.fill("2")
  await quantity.pressSequentially("x")
  await settle(page)
  same("a letter does not stay in a number", await quantity.inputValue(), "2")
  same("and is sent with the item", JSON.parse(await sent(page, "a")).customer, { name: "Sita" })
  await reset(page)
  await settle(page)
  same("reset empties both", [await customer.inputValue(), await prop(page, "a")], ["", ""])
  same("no errors", errors, [])
})

await probe("map with the arrow keys", `<nui-map-picker id="a" name="a"></nui-map-picker>`, async (page, errors) => {
  const focused = () => ev(page, () => document.getElementById("a").shadowRoot.activeElement?.getAttribute("aria-label"))
  await page.keyboard.press("Tab")
  const start = await focused()
  await page.keyboard.press("ArrowRight")
  await settle(page)
  const next = await focused()
  check("an arrow moves to another province", Boolean(start && next && next !== start), `${start} -> ${next}`)
  await page.keyboard.press("Enter")
  await settle(page)
  const district = await focused()
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowDown")
  await settle(page)
  const other = await focused()
  check("and between districts", Boolean(district && other && other !== district), `${district} -> ${other}`)
  await page.keyboard.press("Enter")
  await settle(page)
  check("Enter chooses one", JSON.parse((await prop(page, "a")) || "{}").district > 0, await prop(page, "a"))
  same("no errors", errors, [])
})

/** A PNG of the given size, drawn in the page. */
const png = async (page) =>
  Buffer.from(
    await ev(page, () => {
      const canvas = Object.assign(document.createElement("canvas"), { width: 800, height: 900 })
      const context = canvas.getContext("2d")
      context.fillStyle = "#48a"
      context.fillRect(0, 0, 800, 900)
      context.fillStyle = "#fc3"
      context.fillRect(200, 200, 300, 400)
      return canvas.toDataURL().split(",")[1]
    }),
    "base64"
  )

await probe("photo", `<fieldset id="set"><label for="a">L</label><nui-photo-input id="a" name="a" width="300" height="300" max-kb="100" required></nui-photo-input></fieldset>
  <nui-photo-input id="b" name="b"></nui-photo-input>`, async (page, errors) => {
  same("no size: one line, and nothing shown", [errors.splice(0), await page.locator("#b input").count()], [["nui-photo-input: bad `width` or `height`."], 0])
  const file = () => ev(page, () => {
    const file = new FormData(document.querySelector("form")).get("a")
    return file && typeof file === "object" ? [file.type, file.size > 0 && file.size <= 100 * 1024] : file
  })
  same("required and empty", [await prop(page, "a"), await valid(page, "a"), await prop(page, "a", "validationMessage")], ["", false, "Please choose a photo."])
  await takeLog(page)
  await page.locator("#a input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: await png(page) })
  await page.waitForTimeout(1500)
  same("a chosen photo is sent as a file", await file(), ["image/jpeg", true])
  check("value is as for a file input", /^C:\\fakepath\\.+/.test(await prop(page, "a")), await prop(page, "a"))
  const log = await takeLog(page)
  check("with input and change", log[0]?.startsWith("input:a:") && log.at(-1)?.startsWith("change:a:"), log.join("|"))
  same("and passes", await valid(page, "a"), true)
  await page.locator("#a canvas").focus()
  await page.keyboard.press("+")
  await page.waitForTimeout(1500)
  check("zooming by key is news, under the old name", (await takeLog(page)).some((l) => l.startsWith("change:a:")))
  same("the label names the field", await page.locator("#a input[type=file]").getAttribute("aria-label"), "L")
  await ev(page, () => (document.getElementById("set").disabled = true))
  await settle(page)
  same("a disabled fieldset sends nothing", [await file(), await page.locator("#a input[type=file]").isDisabled()], [null, true])
  await ev(page, () => (document.getElementById("set").disabled = false))
  await set(page, "a", "value", "")
  await settle(page)
  same("a script empties it", [await prop(page, "a"), await file(), await page.locator("#a canvas").count()], ["", null, 0])
  await page.locator("#a input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: await png(page) })
  await page.waitForTimeout(1500)
  await reset(page)
  await settle(page)
  same("reset empties it", [await prop(page, "a"), await file()], ["", null])
  await attr(page, "a", "locale", "ne")
  await settle(page)
  check("in Nepali", /फोटो/.test(await ev(page, () => document.getElementById("a").shadowRoot.textContent)))
  if (process.env.SHOTS) {
    await attr(page, "a", "locale", "en")
    await page.locator("#a input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: await png(page) })
    await page.waitForTimeout(1500)
    for (const width of [360, 900]) {
      await page.setViewportSize({ width, height: 900 })
      await page.screenshot({ path: `${process.env.SHOTS}/photo-input-filled-${width}.png`, fullPage: true })
    }
  }
  same("no errors", errors, [])
})

await probe("properties set before the script, and a server", ``, async () => {
  const late = await open(FORM(`<nui-search id="a" name="a"></nui-search>`), { script: false })
  await ev(late.page, () => Object.assign(document.getElementById("a"), { options: ["x", "y"], value: "y" }))
  await late.page.addScriptTag({ url: "/nui/index.js", type: "module" })
  await settle(late.page)
  same("options and value take effect", [await sent(late.page, "a"), await late.page.locator("#a input:not([type=hidden])").inputValue()], ["y", "y"])
  same("no errors", late.errors, [])
  await late.context.close()
  const files = readdirSync(new URL("../build/elements/", import.meta.url)).filter((file) => file.endsWith(".js"))
  const failed = []
  for (const file of files) await import(new URL(`../build/elements/${file}`, import.meta.url)).catch((error) => failed.push(`${file}: ${error.message}`))
  same("every module imports on a server", failed, [])
})

await finish()
