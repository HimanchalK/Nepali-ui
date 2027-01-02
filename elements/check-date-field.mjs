// What is the light date field's own: typing, its calendar, keys, limits and looks.
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { attr, check, engine, ev, finish, FORM, open, prop, reset, same, sent, set, settle, submitted, takeLog, valid } from "./check-page.mjs"

const box = (page, id = "a") => page.locator(`#${id} input`)
const openIt = (page, id = "a") => page.locator(`#${id} [part="button"]`).click()
const isOpen = (page, id = "a") => ev(page, (id) => Boolean(document.getElementById(id).shadowRoot.querySelector("table")), id)
const at = (page, id = "a") => ev(page, (id) => document.getElementById(id).shadowRoot.activeElement?.closest("[data-day]")?.dataset.day ?? document.getElementById(id).shadowRoot.activeElement?.getAttribute("part"), id)
const probe = async (title, inner, run, options) => {
  console.log(`\n== ${title} (${engine})`)
  const { page, context, errors } = await open(FORM(inner) + '<button type="button" id="out">Elsewhere</button>', options)
  await settle(page)
  await run(page)
  same("no errors", errors, [])
  await context.close()
}
const F = (rest = "") => `<label for="a">Born on</label><nui-date-field id="a" name="a" ${rest}></nui-date-field>`

await probe("typing", F(), async (page) => {
  await box(page).pressSequentially("2083-0")
  await box(page).press("Enter")
  await settle(page)
  same("half a date is not sent", [await submitted(page), await prop(page, "a", "validationMessage")], [null, "Enter a valid date."])
  await box(page).fill("")
  await box(page).pressSequentially("20830101")
  await box(page).press("Enter")
  await settle(page)
  same("Enter sends a whole one", (await submitted(page))?.a, "2026-04-14")
  await box(page).fill("2083-03-33")
  same("a wrong day leaves no old date", [await prop(page, "a"), await valid(page, "a")], ["", false])
  await box(page).fill("२०८३/१/५")
  await page.locator("#out").focus()
  same("Nepali digits and slashes", [await prop(page, "a"), await box(page).inputValue()], ["2026-04-18", "2083-01-05"])
  await box(page).press("End")
  await box(page).press("x")
  same("a letter is not kept", await box(page).inputValue(), "2083-01-05")
  same("the label is the name", await box(page).getAttribute("aria-label"), "Born on")
})

await probe("the calendar with the keyboard", F('value="2026-04-14"'), async (page) => {
  await takeLog(page)
  await page.locator('#a [part="button"]').focus()
  await page.keyboard.press("Enter")
  same("opens on the chosen day", await at(page), "2083-01-01")
  const steps = [["ArrowLeft", "2082-12-30"], ["ArrowRight", "2083-01-01"], ["ArrowDown", "2083-01-08"], ["Home", "2083-01-06"], ["End", "2083-01-12"],
    ["PageDown", "2083-02-12"], ["Shift+PageUp", "2082-02-12"], ["Shift+PageDown", "2083-02-12"], ["PageUp", "2083-01-12"], ["ArrowUp", "2083-01-05"]]
  for (const [key, want] of steps) {
    await page.keyboard.press(key)
    same(key, await at(page), want)
  }
  await page.keyboard.press("Escape")
  same("Escape closes, changes nothing and gives the focus back", [await isOpen(page), await prop(page, "a"), await at(page)], [false, "2026-04-14", "button"])
  await page.keyboard.press("Enter")
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("Enter")
  await settle(page)
  same("Enter picks", [await isOpen(page), await prop(page, "a"), await at(page), await submitted(page)], [false, "2026-04-15", "button", null])
  same("input and change, once each", await takeLog(page), ["input:a:2026-04-15", "change:a:2026-04-15"])
  await box(page).focus()
  await page.keyboard.press("ArrowDown")
  same("arrow down in the text opens it", await at(page), "2083-01-02")
})

await probe("the calendar with the mouse", F('value="2026-04-14"'), async (page) => {
  await openIt(page)
  check("opens", await isOpen(page))
  await openIt(page)
  check("the button closes it again", !(await isOpen(page)))
  await openIt(page)
  await page.locator("#a [data-go='1']").click()
  same("the next month", await page.locator("#a table").getAttribute("aria-label"), "Jestha 2083")
  await page.locator("#a select").nth(1).selectOption("2050")
  await page.locator("#a select").nth(0).selectOption("3")
  same("a year and a month from the lists", await page.locator("#a table").getAttribute("aria-label"), "Shrawan 2050")
  await page.locator('#a [data-day="2050-04-32"] button').click()
  same("a day", [await prop(page, "a"), await box(page).inputValue(), await isOpen(page)], ["1993-08-16", "2050-04-32", false])
  await openIt(page)
  await page.mouse.click(880, 880)
  await settle(page)
  check("a click elsewhere closes it", !(await isOpen(page)))
  await openIt(page)
  await page.locator("#a [part='clear']").click()
  same("Clear", [await prop(page, "a"), await box(page).inputValue()], ["", ""])
  await reset(page)
  await settle(page)
  same("reset", [await prop(page, "a"), await box(page).inputValue()], ["2026-04-14", "2083-01-01"])
})

await probe("first and last day", F('value-calendar="bs" min="2083-01-05" max="2083-02-10"'), async (page) => {
  await openIt(page)
  same("starts at the nearest", ["2083-01-05", "2083-02-10"].includes(await at(page)), true)
  await page.keyboard.press("PageDown")
  await page.keyboard.press("PageDown")
  same("keys stop at the last", await at(page), "2083-02-10")
  await page.keyboard.press("PageUp")
  await page.keyboard.press("PageUp")
  same("and at the first", await at(page), "2083-01-05")
  same("days before it can't be chosen", await page.locator('#a [data-day="2083-01-04"] button').isDisabled(), true)
  same("no month before", await page.locator("#a [data-go='-1']").getAttribute("aria-disabled"), "true")
  await page.keyboard.press("Escape")
  await box(page).pressSequentially("20830104")
  same("typed before it", [await prop(page, "a"), await prop(page, "a", "validationMessage")], ["", "Enter a date from 2083-01-05 on."])
  await box(page).fill("2083-02-11")
  same("typed after it", [await prop(page, "a"), await prop(page, "a", "validationMessage")], ["", "Enter a date up to 2083-02-10."])
  await box(page).fill("2083-02-10")
  same("the last is fine, in BS", [await sent(page, "a"), await valid(page, "a")], ["2083-02-10", true])
  await set(page, "a", "value", "2080-01-01")
  same("a saved one outside stays, and says so", [await sent(page, "a"), await box(page).inputValue(), await valid(page, "a")], ["2080-01-01", "2080-01-01", false])
  await attr(page, "a", "min", null)
  await attr(page, "a", "max", "today")
  await box(page).fill("2090-01-01")
  check("max=today", !(await valid(page, "a")))
})

await probe("a server's text", ["2026-04-14 00:00:00", "2026-04-13T18:15:00.000000Z", "0000-00-00", ""].map((v, i) => `<nui-date-field id="v${i}" name="v${i}" value="${v}"></nui-date-field>`).join("") + '<nui-date-field id="n" name="n" value="2083-1-1" value-calendar="bs" locale="ne"></nui-date-field>', async (page) => {
  same("dates, moments, nothing", await Promise.all([0, 1, 2, 3].map((i) => sent(page, `v${i}`))), ["2026-04-14", "2026-04-14", "0000-00-00", ""])
  same("in Nepali", [await box(page, "n").inputValue(), await sent(page, "n")], ["२०८३-०१-०१", "2083-01-01"])
})

// Firefox and WebKit have it, but Safari 16 and Chrome before 114 do not.
console.log(`\n== without the browser's popover (${engine})`)
{
  const { page, context, errors } = await open(FORM(F()), { script: false })
  await page.evaluate(() => { delete HTMLElement.prototype.popover; delete HTMLElement.prototype.showPopover; delete HTMLElement.prototype.hidePopover })
  await page.addScriptTag({ type: "module", url: "/nui/index.js" })
  await settle(page)
  await openIt(page)
  const spot = await ev(page, () => { const r = document.getElementById("a").shadowRoot; const c = r.querySelector("[part=calendar]").getBoundingClientRect(), i = r.querySelector("[part=field]").getBoundingClientRect(); return [c.width > 200, c.top > i.bottom] })
  same("it opens below the field", spot, [true, true])
  await page.mouse.click(880, 880)
  check("a click elsewhere closes it", !(await isOpen(page)))
  await openIt(page)
  await page.keyboard.press("Enter")
  check("a day is chosen", Boolean(await prop(page, "a")))
  same("no errors", errors, [])
  await context.close()
}

await probe("accessibility", F('value="2026-04-14"'), async (page) => {
  await openIt(page)
  await page.addScriptTag({ content: readFileSync(process.env.AXE ?? createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8") })
  const found = await page.evaluate(async () => (await window.axe.run(document.getElementById("a"))).violations.map((v) => `${v.id}: ${v.nodes.length} ${v.nodes[0].html.slice(0, 120)} ${v.nodes[0].failureSummary.slice(0, 160)}`))
  same("axe finds nothing", found, [])
  if (process.env.SHOTS) for (const [width, scheme] of [[360, "light"], [700, "dark"]]) {
    await page.setViewportSize({ width, height: 560 })
    await page.emulateMedia({ colorScheme: scheme })
    await ev(page, (s) => { document.documentElement.style.colorScheme = s }, scheme)
    await page.screenshot({ path: `${process.env.SHOTS}/field-${width}.png` })
  }
})
await finish()
