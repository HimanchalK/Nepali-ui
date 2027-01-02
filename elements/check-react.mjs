// The React part of the light date field in a real browser: drawn on a server first,
// then used. With the React of this repository; for another one, install it in a folder
// and give that: REACT=/path/with/node_modules
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"
import * as esbuild from "esbuild"
import * as playwright from "playwright-core"

import { finish, same } from "./check-page.mjs"

const here = path.dirname(fileURLToPath(import.meta.url))
const react = process.env.REACT ?? path.join(here, "..")
const options = {
  absWorkingDir: here,
  bundle: true,
  jsx: "automatic",
  nodePaths: [path.join(react, "node_modules")],
  alias: Object.fromEntries(["react", "react-dom"].map((name) => [name, path.join(react, "node_modules", name)])),
  define: { "process.env.NODE_ENV": '"development"' },
  external: [],
  plugins: [{ name: "built-tag", setup: ({ onResolve }) => onResolve({ filter: /^\.\/date-field\.js$/ }, () => ({ path: path.join(here, "../build/elements/date-field.js") })) }],
  logLevel: "error",
}
const js = (await esbuild.build({ ...options, entryPoints: ["check-react-app.tsx"], write: false, format: "iife" })).outputFiles[0].text
const folder = mkdtempSync(path.join(here, "../build/react-"))
await esbuild.build({
  ...options,
  stdin: { contents: 'import { renderToString } from "react-dom/server"\nimport { App } from "./check-react-app"\nconsole.log(renderToString(<App />))', loader: "tsx", resolveDir: here },
  outfile: path.join(folder, "ssr.cjs"),
  platform: "node",
})
const html = execFileSync("node", [path.join(folder, "ssr.cjs")], { encoding: "utf8" })
rmSync(folder, { recursive: true })
same("the server draws the tags", (html.match(/<nui-date-field/g) ?? []).length, 4)

const b = await playwright[process.env.BROWSER ?? "chromium"].launch(), p = await b.newPage()
const errors = []
p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(m.text()))
await p.route("http://x.test/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><div id="root">${html.trim()}</div>` }))
await p.goto("http://x.test/")
await p.addScriptTag({ content: js }); await p.waitForTimeout(300)
const input = (id) => p.locator(`#${id} input`), val = (id) => p.evaluate((id) => document.getElementById(id).value, id), text = (id) => p.locator(`#${id}`).innerText()
const wait = () => p.waitForTimeout(80)
same("shown", [await input("a").inputValue(), await input("c").inputValue(), await input("d").inputValue()], ["2083-01-01", "२०८३-०१-०५", "2083-01-01"])
same("label, class, required", [await input("a").getAttribute("aria-label"), await p.getAttribute("#a", "class"), await p.evaluate(() => [a.required, d.required, d.disabled])], ["Born", "wide", [true, false, false]])
await input("a").fill(""); await input("a").pressSequentially("2083-01-0"); await wait()
same("half a date stays as typed", [await input("a").inputValue(), await text("day")], ["2083-01-0", ""])
await input("a").pressSequentially("7"); await wait()
same("state has the day", await text("day"), "2026-04-20")
await p.locator('#a [part="button"]').click(); await p.locator('#a [data-day="2083-01-09"] button').click(); await wait()
same("picked", [await text("day"), await input("a").inputValue()], ["2026-04-22", "2083-01-09"])
await p.click("#other"); await wait()
same("set from outside", await input("a").inputValue(), "2083-01-18")
await input("b").fill("2083-01-09"); await wait()
same("a parent that refuses gets its value back", [await val("b"), await input("b").inputValue()], ["2026-04-14", "2083-01-01"])
await input("d").press("End"); await input("d").press("Backspace"); await p.click("#focus"); await wait()
same("focus by ref", await p.evaluate(() => document.activeElement.id), "a")
await input("d").fill("2083-01-07"); await wait(); await p.click("#tick"); await wait()
same("disabled by a prop", await input("d").isDisabled(), true)
await p.click("#tick"); await wait()
await input("d").fill("2083-0"); await p.click("#tick", { position: { x: 2, y: 2 } }); await wait()
same("a wrong date is said to be wrong", [await p.evaluate(() => d.validationMessage), await input("d").inputValue()], ["Enter a valid date.", "2083-0"])
await input("d").fill("2083-01-07"); await p.click("#send"); await wait()
same("sent", await p.evaluate(() => window.sent), { a: "2026-05-01", b: "2026-04-14", c: "2083-01-05", d: "2083-01-07" })
await input("c").fill("2083-01-09"); await p.click("#reset"); await wait()
same("reset", [await val("a"), await val("c")], ["2026-05-01", "2083-01-05"])
same("onBlur", (await text("log")).includes("blur"), true)
same("no warnings", errors, [])
await b.close()
await finish()
