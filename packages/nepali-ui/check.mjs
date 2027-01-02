// Checks the built package, as people will get it from npm:
// node packages/nepali-ui/build.mjs && node --test packages/nepali-ui/check.mjs
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"
import { it } from "node:test"
import { gzipSync } from "node:zlib"

const out = path.join(import.meta.dirname, "../../build/nepali-ui")
const json = (file) => JSON.parse(readFileSync(file, "utf8"))
const data = (name) => json(path.join(out, `data/${name}.json`))
const logic = readdirSync(path.join(out, "lib")).filter((file) => file.endsWith(".js"))
const lib = (name) => import(path.join(out, `lib/${name}.js`))

it("has every logic file, which load by import and by require, without a browser", () => {
  const { exclude } = json(path.join(import.meta.dirname, "tsconfig.json"))
  const source = readdirSync(path.join(import.meta.dirname, "../../src/registry/nepali/lib"))
  assert.deepEqual(logic, source.filter((file) => !exclude.some((other) => other.endsWith(`/${file}`))).map((file) => file.replace(".ts", ".js")))

  // By their public names, which a package may use for itself.
  const run = (type, load) =>
    JSON.parse(execFileSync("node", [`--input-type=${type}`, "-e", `
      const all = {}
      for (const name of ${JSON.stringify(["", "/date", ...logic.map((file) => `/lib/${path.parse(file).name}`)])})
        all[name] = Object.keys(${load}("@himanchal/nepali-ui" + name)).filter((key) => !["default", "module.exports"].includes(key)).sort()
      console.log(JSON.stringify(all))`], { cwd: out, encoding: "utf8" }))
  const imported = run("module", "await import")
  assert.deepEqual(run("commonjs", "require"), imported)
  assert.ok(imported["/lib/nepali-date"].includes("convertADToBS"))
  // By these an app finds the types too.
  for (const file of logic) for (const dir of ["lib", "cjs/lib"]) readFileSync(path.join(out, dir, file.replace(".js", ".d.ts")))
})

it("holds what it should, and nothing else", () => {
  const [{ files }] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json"], { cwd: out, encoding: "utf8", stdio: "pipe" }))
  const paths = files.map((file) => file.path)
  assert.deepEqual([...new Set(paths.map((file) => file.split("/")[0]))].sort(), ["DATA-LICENSES.txt", "LICENSE", "README.md", "cjs", "convert.d.ts", "convert.js", "data", "date.d.ts", "date.js", "elements", "index.d.ts", "index.js", "lib", "package.json"])
  assert.deepEqual(paths.filter((file) => file.startsWith("data/")).sort(), ["data/calendar.json", "data/cases.json", "data/festivals.json", "data/holidays.json"])
  assert.deepEqual(paths.filter((file) => /(?<!\.d)\.tsx?$|\.map$|\.mjs$|test|notes/.test(file)), [])
})

it("loads no more files for its main functions than 0.2.1 did", () => {
  const seen = new Set()
  const follow = (file) => {
    if (seen.has(file)) return
    seen.add(file)
    for (const [, from] of readFileSync(file, "utf8").matchAll(/from "(\.[^"]+)"/g)) follow(path.join(path.dirname(file), from))
  }
  follow(path.join(out, "index.js"))
  assert.ok(seen.size <= 38, `${seen.size} files`)
})

it("has the dates alone in one small file that loads nothing", async () => {
  for (const file of ["date.js", "cjs/date.js"]) {
    const code = readFileSync(path.join(out, file), "utf8")
    assert.doesNotMatch(code, /^import |require\(|from "/m)
    assert.ok(!/date-fns/.test(code))
  }
  for (const file of ["date.d.ts", "cjs/date.d.ts"]) assert.doesNotMatch(readFileSync(path.join(out, file), "utf8"), /^import |from "/m)
  const esbuild = path.join(out, "../../elements/node_modules/.bin/esbuild")
  const size = gzipSync(execFileSync(esbuild, [path.join(out, "date.js"), "--minify", "--format=esm"])).length
  assert.ok(size <= 3000, `${size} bytes`)

  const { toAD, toBS } = await import(path.join(out, "date.js"))
  const { dates, notDates } = data("cases")
  for (const { bs, ad } of dates) assert.deepEqual([toAD(bs), toBS(ad)], [ad, bs])
  for (const text of notDates) assert.equal(toAD(text), null)
})

it("gives the same calendar, holidays and festivals as JSON and as functions", async () => {
  const { BS_MAX_YEAR, BS_MIN_YEAR, LAST_PUBLISHED_BS_YEAR, getDaysInBSMonth, parseBSDate } = await lib("nepali-date")
  const { getHolidays } = await lib("nepali-holidays")
  const { getFestivals } = await lib("nepali-festivals")
  const calendar = data("calendar")
  assert.deepEqual([calendar.firstYear, calendar.lastYear, calendar.lastPublishedYear], [BS_MIN_YEAR, BS_MAX_YEAR, LAST_PUBLISHED_BS_YEAR])
  assert.equal(Object.keys(calendar.monthLengths).length, BS_MAX_YEAR - BS_MIN_YEAR + 1)

  const holidays = data("holidays")
  const festivals = data("festivals")
  for (let year = BS_MIN_YEAR; year <= BS_MAX_YEAR; year++) {
    calendar.monthLengths[year].forEach((days, month) => assert.equal(days, getDaysInBSMonth(year, month)))
    // A year that is not there is not published. It is never an empty list.
    const list = getHolidays(year, { audience: "all" })
    assert.equal(year in holidays, list.isPublished)
    if (list.isPublished) {
      const { checked, holidays: days, undated } = holidays[year]
      assert.deepEqual({ isPublished: true, checked, undated, holidays: days.map((day) => ({ ...day, from: parseBSDate(day.from), to: parseBSDate(day.to) })) }, list)
    }
    const almanac = getFestivals(year)
    assert.equal(year in festivals, almanac.isPublished)
    if (almanac.isPublished) assert.deepEqual(festivals[year].festivals.map((day) => ({ holiday: undefined, ...day, date: parseBSDate(day.date) })), almanac.festivals)
  }
})

it("has all that a converter in another language needs", async () => {
  // As short as it can be, and only from calendar.json.
  const { firstYear, firstDay, monthLengths } = data("calendar")
  const toAD = (text) => {
    const match = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text)
    if (!match) return null
    const [year, month, day] = match.slice(1).map(Number)
    if (!(day >= 1 && day <= monthLengths[year]?.[month - 1])) return null
    let days = day - 1
    for (let y = firstYear; y < year; y++) for (const length of monthLengths[y]) days += length
    for (let m = 1; m < month; m++) days += monthLengths[year][m - 1]
    return new Date(Date.parse(firstDay) + days * 864e5).toISOString().slice(0, 10)
  }
  const { toAD: ours, toBS } = await import(path.join(out, "index.js"))
  const { dates, notDates } = data("cases")
  assert.ok(dates.length > 1512 && notDates.length > 20)
  for (const { bs, ad } of dates) assert.deepEqual([bs, toAD(bs), ours(bs), toBS(ad)], [bs, ad, ad, bs])
  for (const text of notDates) assert.deepEqual([text, toAD(text), ours(text)], [text, null, null])
})
