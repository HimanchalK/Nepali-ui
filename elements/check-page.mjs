// What the checks share. The tags run in a real browser, with no server: pages are
// answered by Playwright.
// BROWSER=firefox or webkit for the others, CHROME=/path for a Chromium of your own.
import { fileURLToPath } from "node:url"
import * as playwright from "playwright-core"

export const engine = process.env.BROWSER ?? "chromium"
const browser = await playwright[engine].launch({
  executablePath: engine === "chromium" ? process.env.CHROME || undefined : undefined,
})
const BASE = "http://nui.test"
let failed = 0
let passed = 0
export const check = (name, ok, detail = "") => {
  if (ok) passed++
  else failed++
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`)
}
export const same = (name, got, want) =>
  check(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`)

export async function open(body, { script = true, timezoneId = "Asia/Kathmandu" } = {}) {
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

export const ev = (page, fn, arg) => page.evaluate(fn, arg)
export const takeLog = (page) => ev(page, () => window.log.splice(0))
export const sent = (page, name) => ev(page, (name) => new FormData(document.querySelector("form")).get(name), name)
export const prop = (page, id, name = "value") => ev(page, ([id, name]) => document.getElementById(id)[name], [id, name])
export const set = (page, id, name, value) => ev(page, ([id, name, value]) => (document.getElementById(id)[name] = value), [id, name, value])
export const attr = (page, id, name, value) =>
  ev(page, ([id, name, value]) => {
    const el = document.getElementById(id)
    if (value === null) el.removeAttribute(name)
    else el.setAttribute(name, value)
  }, [id, name, value])
// Through the page: Firefox's validation popup stays over the button and takes the click.
export const reset = (page) => ev(page, () => document.querySelector("[type=reset]").click())
export const valid = (page, id) => ev(page, (id) => document.getElementById(id).checkValidity(), id)
export const settle = (page) => page.waitForTimeout(150)

export async function pick(page, id, bsDay) {
  await page.locator(`#${id} button`).first().click()
  await page.locator(`#${id} [data-day="${bsDay}"] button`).click()
  await settle(page)
}

/** A form that says what it sends, and stays on the page. */
export const FORM = (inner) => `<form id="form">${inner}<button id="send">Send</button><button type="reset">Reset</button></form>
  <script>document.addEventListener("submit", (e) => { e.preventDefault(); window.submitted = Object.fromEntries(new FormData(e.target)) })</script>`
export const submitted = (page) => ev(page, () => {
  const data = window.submitted ?? null
  window.submitted = null
  return data
})

export async function finish() {
  await browser.close()
  console.log(failed ? `\n${failed} FAILED, ${passed} passed` : `\nAll ${passed} passed`)
  process.exit(failed ? 1 : 0)
}
