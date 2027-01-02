// A release, and the patch with a new year after it, tried out on this machine: in
// new apps and in an old one, with a made-up calendar. Run it before
// publishing: node scripts/rehearse-update.mjs. Needs the internet, for the other
// packages and the shadcn components. Nothing is published for real: every
// command gets settings of its own, without a login, and our package goes to a
// server here.
import { execFile, spawn } from "node:child_process"
import { createHash } from "node:crypto"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"
import { promisify } from "node:util"

const NAME = "@himanchal/nepali-ui"
const PORT = 4879
const REGISTRY = `http://localhost:${PORT}/`
const root = path.join(import.meta.dirname, "..")
const tmp = mkdtempSync(path.join(tmpdir(), "nepali-rehearsal-"))
const at = (...parts) => path.join(tmp, ...parts)
const write = (file, text) => (mkdirSync(path.dirname(file), { recursive: true }), writeFileSync(file, typeof text === "string" ? text : JSON.stringify(text, null, 2)))
const json = (file) => JSON.parse(readFileSync(file, "utf8"))

const version = json(path.join(root, "packages/nepali-ui/package.json")).version
const LAST = Number(/LAST_PUBLISHED_BS_YEAR = (\d+)/.exec(readFileSync(path.join(root, "src/registry/nepali/lib/nepali-date-data.ts"), "utf8"))[1])
/** The year that the patch makes up. */
const NEXT = LAST + 1
const patched = version.replace(/\d+$/, (number) => Number(number) + 1)

// Nothing of the person who runs this: no login, no cache, no settings.
const env = { PATH: process.env.PATH, LANG: process.env.LANG, CI: "1", NEXT_TELEMETRY_DISABLED: "1", HOME: at("home"), npm_config_userconfig: at("home/.npmrc"), npm_config_cache: at("home/npm"), npm_config_audit: "false", npm_config_fund: "false", npm_config_update_notifier: "false", TZ: "Asia/Kathmandu" }
const run = async (cwd, command, ...args) => {
  const begun = Date.now()
  try {
    return (await promisify(execFile)(command, args, { cwd, env, maxBuffer: 1e8 })).stdout
  } catch (error) {
    throw new Error(`${command} ${args.slice(0, 4).join(" ")} in ${path.basename(cwd)}:\n${(error.stdout + error.stderr).slice(-3000)}`)
  } finally {
    if (process.env.TIMES) console.log(`      ${((Date.now() - begun) / 1000).toFixed(1)} s  ${path.basename(cwd)}: ${path.basename(command)} ${args.slice(0, 2).join(" ").slice(0, 60)}`)
  }
}

let failed = 0
const check = (name, ok, detail = "") => {
  if (!ok) failed++
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`)
}
const started = Date.now()
const say = (text) => console.log(`\n== ${text} (${Math.round((Date.now() - started) / 1000)} s)`)

// ---------------------------------------------------------------- The server

/** Only our package comes from here. The others come straight from npm, which is faster. */
const SCOPE = `${NAME.split("/")[0]}:registry`
write(at("home/.npmrc"), `${SCOPE}=${REGISTRY}\n`)
write(at("server/config.yaml"), `storage: ./storage
auth: { htpasswd: { file: ./users, max_users: 10 } }
packages:
  "${NAME}": { access: $all, publish: $authenticated }
log: { type: file, path: ./log, level: warn }
`)
const server = spawn("npx", ["--yes", "verdaccio@6.11.6", "--config", at("server/config.yaml"), "--listen", `localhost:${PORT}`], { cwd: at("server"), env, stdio: "ignore", detached: true })
const stop = () => {
  // With what npx started.
  try { process.kill(-server.pid) } catch {}
}
process.on("exit", stop)
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => process.exit(1))

async function publish(dir) {
  // The last line of defence, whatever the settings above say.
  const { stdout } = await promisify(execFile)("npm", ["config", "get", SCOPE], { cwd: dir, env })
  if (new URL(stdout.trim()).hostname !== "localhost" || new URL(REGISTRY).hostname !== "localhost") throw new Error(`Not a server on this machine: ${stdout}`)
  await run(dir, "npm", "publish")
}

// ---------------------------------------------------------------- The apps

/** What an app knows about the next year, from the logic it imports. */
const ANSWER = `import { getHolidays } from "@/lib/nepali-holidays"
import { countLeaveDays } from "@/lib/nepali-leave"
import { isCalculatedBSYear, parseBSDate } from "@/lib/nepali-date"

// With New Year's Day, which is a holiday once the list is there.
const leave = countLeaveDays({ from: parseBSDate("${NEXT}-01-01")!, to: parseBSDate("${NEXT}-01-02")! }, { weeklyOff: [], holidays: true })
export const answer = ["ANSWER", getHolidays(${NEXT}).isPublished ? "published" : "missing", isCalculatedBSYear(${NEXT}) ? "estimated" : "final", JSON.stringify(leave).includes("new-year") ? "day off" : "no day off"].join(" ")
`
const isOld = (text) => /ANSWER missing estimated no day off/.test(text)
const isNew = (text) => /ANSWER published final day off/.test(text)

const CSS = `@import "tailwindcss";
@theme inline { --color-background: var(--background); --color-primary: var(--primary); --color-border: var(--border); }
:root { --background: white; --primary: #114; --border: #ddd; }
`
const components = (css) => ({ $schema: "https://ui.shadcn.com/schema.json", style: "new-york", rsc: true, tsx: true, tailwind: { config: "", css, baseColor: "neutral", cssVariables: true, prefix: "" }, aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" }, iconLibrary: "lucide" })
const UTILS = `import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
`
const SHARED = { react: "^19", "react-dom": "^19", clsx: "^2", "tailwind-merge": "^3", "class-variance-authority": "^0.7" }
const TYPES = { typescript: "^5", "@types/react": "^19", "@types/react-dom": "^19", "@types/node": "^24", tailwindcss: "^4" }
const tsconfig = (jsx) => ({ compilerOptions: { target: "ES2022", lib: ["dom", "dom.iterable", "esnext"], module: "esnext", moduleResolution: "bundler", jsx, strict: true, noEmit: true, isolatedModules: true, esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, paths: { "@/*": ["./src/*"] } }, include: ["src"], exclude: ["node_modules"] })

function viteApp(name) {
  const dir = at(name)
  write(`${dir}/package.json`, { name, private: true, type: "module", dependencies: SHARED, devDependencies: { ...TYPES, vite: "^7", "@vitejs/plugin-react": "^5", "@tailwindcss/vite": "^4" } })
  write(`${dir}/components.json`, { ...components("src/index.css"), rsc: false })
  write(`${dir}/tsconfig.json`, tsconfig("react-jsx"))
  write(`${dir}/vite.config.js`, `import tailwind from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import path from "node:path"
import { defineConfig } from "vite"
export default defineConfig({ plugins: [react(), tailwind()], resolve: { alias: { "@": path.resolve("src") } } })
`)
  write(`${dir}/index.html`, `<!doctype html><div id="root"></div><script type="module" src="/src/main.tsx"></script>`)
  write(`${dir}/src/index.css`, CSS)
  write(`${dir}/src/lib/utils.ts`, UTILS)
  write(`${dir}/src/vite-env.d.ts`, `/// <reference types="vite/client" />\n`)
  write(`${dir}/src/answer.ts`, ANSWER)
  write(`${dir}/src/ask.ts`, `import { answer } from "./answer"\nconsole.log(answer)\n`)
  write(`${dir}/ask.config.js`, `import path from "node:path"
export default { resolve: { alias: { "@": path.resolve("src") } }, ssr: { noExternal: true }, build: { ssr: "src/ask.ts", outDir: "asked" }, logLevel: "error" }
`)
  // Every component that was added, so that the build needs all of them.
  write(`${dir}/src/main.tsx`, `import "./index.css"
import { answer } from "./answer"
console.log(answer, import.meta.glob("./components/**/*.tsx", { eager: true }))
`)
  return dir
}

function nextApp(name) {
  const dir = at(name)
  write(`${dir}/package.json`, { name, private: true, dependencies: { ...SHARED, next: "^16" }, devDependencies: { ...TYPES, "@tailwindcss/postcss": "^4" } })
  write(`${dir}/pnpm-workspace.yaml`, `storeDir: ${at("home/pnpm-store")}\ncacheDir: ${at("home/pnpm-cache")}\nminimumReleaseAge: 0\nallowBuilds: { sharp: true, esbuild: true }\n`)
  write(`${dir}/.npmrc`, `${SCOPE}=${REGISTRY}\n`)
  write(`${dir}/components.json`, components("src/app/globals.css"))
  write(`${dir}/tsconfig.json`, tsconfig("react-jsx"))
  write(`${dir}/postcss.config.mjs`, `export default { plugins: { "@tailwindcss/postcss": {} } }\n`)
  write(`${dir}/next.config.mjs`, `export default { turbopack: { root: import.meta.dirname } }\n`)
  write(`${dir}/src/app/globals.css`, CSS)
  write(`${dir}/src/lib/utils.ts`, UTILS)
  write(`${dir}/src/answer.ts`, ANSWER)
  write(`${dir}/src/app/layout.tsx`, `import "./globals.css"
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html><body>{children}</body></html>
}
`)
  // Logic in a server component, and components for the browser in the same page.
  write(`${dir}/src/app/page.tsx`, `import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"
import { NepaliLeaveRequest } from "@/components/ui/nepali-leave-request"
import { answer } from "@/answer"
export default function Page() {
  return <main><p>{answer}</p><NepaliDatePicker name="date" /><NepaliLeaveRequest policy={{ weeklyOff: [6], holidays: true }} name="leave" /></main>
}
`)
  return dir
}

const shadcn = path.join(root, "node_modules/.bin/shadcn")
const add = (dir, items, names) => run(dir, shadcn, "add", "--yes", "--overwrite", ...names.map((name) => at(items, `${name}.json`)))

const filesIn = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((file) => file.isFile()).map((file) => path.join(file.parentPath, file.name)).sort()
const print = (dir) => filesIn(dir).map((file) => `${path.relative(dir, file)} ${createHash("sha1").update(readFileSync(file)).digest("hex")}`).join("\n")
/** Month lengths, or holidays, written out in a file of the app. */
const tables = (dir) => filesIn(dir).filter((file) => /\[3[0-2], 3[0-2], 3[0-2], |"buddha-jayanti"/.test(readFileSync(file, "utf8"))).map((file) => path.relative(dir, file))

/** Runs the logic that a Vite app has. */
const ask = async (dir) => (await run(dir, "npx", "vite", "build", "--config", "ask.config.js"), run(dir, "node", "asked/ask.js"))

const typesAndBuild = (dir) => Promise.all([run(dir, "npx", "tsc"), run(dir, "npx", "vite", "build")])

async function update(name, dir) {
  await run(dir, "npm", "update", NAME)
  const answer = await ask(dir)
  check(`${name}: npm update brings ${NEXT}`, isNew(answer), answer)
  await typesAndBuild(dir)
  check(`${name}: types and build after it`, true)
}

// ---------------------------------------------------------------- The rehearsal

const SOME = ["nepali-date-picker", "nepali-leave-request", "nepali-holidays"]
const ALL = json(path.join(root, "registry.json")).items.map(({ name }) => name)

try {
  say(`Building ${version}, and ${patched} with a made-up ${NEXT}`)
  const repo = at("repo")
  const files = (await promisify(execFile)("git", ["ls-files", "-co", "--exclude-standard"], { cwd: root })).stdout.trim().split("\n")
  for (const file of files) cpSync(path.join(root, file), path.join(repo, file))
  for (const dir of ["node_modules", "elements/node_modules"]) symlinkSync(path.join(root, dir), path.join(repo, dir))
  const edit = (file, change) => {
    const before = readFileSync(path.join(repo, file), "utf8")
    const after = change(before)
    if (after === before) throw new Error(`Nothing to change in ${file}`)
    writeFileSync(path.join(repo, file), after)
  }
  // The year once more as the next one. No month is shorter than 29 days.
  const again = (block) => block + block.replaceAll(String(LAST), String(NEXT)).replace(/-3[0-2]"/g, '-29"')
  const lib = "src/registry/nepali/lib"

  edit("packages/nepali-ui/package.json", (text) => text.replace(`"version": "${version}"`, `"version": "${patched}"`))
  edit(`${lib}/nepali-date-data.ts`, (text) => text.replace(`YEAR = ${LAST}`, `YEAR = ${NEXT}`))
  edit(`${lib}/nepali-holidays-data.ts`, (text) => text.replace(new RegExp(`^  ${LAST}: \\{[^]*?^  \\},\\n`, "m"), again))
  edit(`${lib}/nepali-festivals.ts`, (text) => text.replace(new RegExp(`^  ${LAST}: \\[[^]*?^  \\],\\n`, "m"), again))
  await Promise.all([
    run(root, "node", "packages/nepali-ui/build.mjs"),
    run(repo, "node", "packages/nepali-ui/build.mjs"),
  ])
  await run(root, shadcn, "build", "--output", at("items"))
  await run(root, "node", "scripts/registry-from-npm.mjs", at("items"))
  // The items as people copied them before the logic came from npm.
  await run(root, "sh", "-c", `mkdir "${at("old")}" && git archive v0.2.1 | tar x -C "${at("old")}"`)
  await run(at("old"), shadcn, "build", "--output", at("old-items"))

  say("Starting a server on this machine")
  for (let i = 0; ; i++) {
    if (await fetch(`${REGISTRY}-/ping`).then((answer) => answer.ok, () => false)) break
    if (i > 120) throw new Error("It did not start")
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  const user = await fetch(`${REGISTRY}-/user/org.couchdb.user:tester`, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "tester", password: "only-on-this-machine" }) }).then((answer) => answer.json())
  write(at("home/.npmrc"), `${SCOPE}=${REGISTRY}\n//localhost:${PORT}/:_authToken=${user.token}\n`)
  await publish(path.join(root, "build/nepali-ui"))

  const vite = viteApp("vite-app")
  const old = viteApp("old-app")
  const next = nextApp("next-app")

  say("New apps, and an old one")
  const pnpm = (...args) => run(next, "pnpm", ...args)
  const nextPage = async () => (await pnpm("exec", "next", "build"), readFileSync(`${next}/.next/server/app/index.html`, "utf8"))
  // Both Vite apps start with the same packages.
  const installed = run(vite, "npm", "install").then(() => {
    for (const part of ["node_modules", "package-lock.json"]) cpSync(`${vite}/${part}`, `${old}/${part}`, { recursive: true, verbatimSymlinks: true })
  })
  await Promise.all([
    (async () => {
      await installed
      await add(vite, "items", ALL)
      await typesAndBuild(vite)
      check(`Vite: all ${ALL.length} items, types and build`, true)
      check("Vite: no table was copied", tables(`${vite}/src`).length === 0, tables(`${vite}/src`))
      const answer = await ask(vite)
      check(`Vite: ${NEXT} is not there yet`, isOld(answer), answer)
    })(),
    (async () => {
      await pnpm("install", "--no-frozen-lockfile")
      await add(next, "items", SOME)
      // Next.js brings types of its own, and checks them all.
      const page = await nextPage()
      check("Next.js with pnpm: types and build, and the server has the page", isOld(page), page.slice(0, 500))

      const print0 = print(`${next}/src`)
      const item = json(at("items/nepali-slug.json"))
      write(at("broken/nepali-slug.json"), { ...item, dependencies: [`${NAME}@^9.9.9`] })
      const error = await add(next, "broken", ["nepali-slug"]).then(() => "", (error) => error.message)
      check("An item that asks for a version that isn't there stops", /9\.9\.9|no match|notarget/i.test(error), error.slice(-300) || "no error")
      check("and changes no file", print(`${next}/src`) === print0)

      await installed
      await add(old, "old-items", ALL)
      check("Old app: has tables of its own", tables(`${old}/src`).length >= 2, tables(`${old}/src`))
      await add(old, "items", ALL)
      check("Old app: the same items again leave none", tables(`${old}/src`).length === 0, tables(`${old}/src`))
      await typesAndBuild(old)
      check("Old app: types and build", true)
    })(),
  ])

  say(`The patch ${patched}`)
  const before = [vite, old, next].map((dir) => print(`${dir}/src`))
  await publish(path.join(repo, "build/nepali-ui"))
  await Promise.all([
    (async () => {
      await run(vite, "npm", "ci")
      const locked = await ask(vite)
      check("A lock file keeps the old data, without an error", isOld(locked), locked)
      await update("Vite", vite)
    })(),
    (async () => {
      await pnpm("update", NAME)
      const page = await nextPage()
      check(`Next.js: pnpm update brings ${NEXT}`, isNew(page), page.slice(0, 500))
      await update("Old app", old)
    })(),
  ])
  check("No file in any src has changed", [vite, old, next].every((dir, i) => print(`${dir}/src`) === before[i]))

  say("A page with the script")
  const { chromium } = createRequire(path.join(root, "elements/package.json"))("playwright-core")
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined })
  const page = await browser.newPage()
  let served = path.join(root, "build/nepali-ui")
  const { toAD } = await import(path.join(served, "index.js"))
  await page.route("http://page.test/**", (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname !== "/") return route.fulfill({ path: path.join(served, pathname) })
    return route.fulfill({ contentType: "text/html", body: `<!doctype html><script type="module" src="/elements/date-picker.js"></script><nui-date-picker value="${toAD(`${NEXT}-02-01`)}"></nui-date-picker>` })
  })
  const look = async () => {
    await page.goto("http://page.test/")
    await page.locator("nui-date-picker button").first().click()
    return [await page.locator("nui-date-picker [data-slot=estimated]").textContent(), await page.evaluate((year) => fetch("/data/holidays.json").then((answer) => answer.json()).then((years) => year in years), NEXT)]
  }
  const first = await look()
  check(`${NEXT} is estimated, and its holidays are not there`, first.join() === "Estimated,false", first)
  served = path.join(repo, "build/nepali-ui")
  const second = await look()
  check("After a reload with the patch it is final, and they are", second.join() === ",true", second)
  await browser.close()
} catch (error) {
  failed++
  console.error(`\nFAIL  ${error.message}`)
}
stop()
if (failed && process.env.KEEP) console.log(`\nLeft to look at: ${tmp}`)
else rmSync(tmp, { recursive: true, force: true })
console.log(failed ? `\n${failed} failed` : `\nAll passed, in ${Math.round((Date.now() - started) / 1000)} s`)
process.exit(failed ? 1 : 0)
