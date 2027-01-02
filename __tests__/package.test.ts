/** @jest-environment node */
import { readdirSync, readFileSync } from "node:fs"

import * as date from "../packages/nepali-ui/src/date"
import * as pkg from "../packages/nepali-ui/src/index"
import { toAD, toBS } from "../packages/nepali-ui/src/index"

describe("toBS", () => {
  it("reads what databases and APIs give", () => {
    expect(toBS("2026-04-14")).toBe("2083-01-01")
    expect(toBS(" 2026-04-14 ")).toBe("2083-01-01")
    expect(toBS("2026-04-14 23:30:00")).toBe("2083-01-01")
    expect(toBS("2026-04-14T00:00:00")).toBe("2083-01-01")
    expect(toBS(new Date(2026, 3, 14))).toBe("2083-01-01")
  })
  it("reads a moment on Nepal's clock, so a day that JSON moved comes back", () => {
    expect(toBS("2026-04-13T18:15:00.000Z")).toBe("2083-01-01")
    expect(toBS("2026-04-13T18:14:59Z")).toBe("2082-12-30")
    // As PostgreSQL and others write it.
    for (const zone of ["+00", "+0000", "+00:00", "Z", " UTC"]) expect(toBS(`2026-04-13 18:15:00${zone}`)).toBe("2083-01-01")
    expect(toBS("2026-04-13 18:15:00.123456+00")).toBe("2083-01-01")
    expect(toBS("2026-04-13 13:15:00-05")).toBe("2083-01-01")
  })
  it("writes any format, in both languages", () => {
    expect(toBS("2026-04-14", "PPP")).toBe("Baishakh 1st, 2083")
    expect(toBS("2026-04-14", "PPP", "ne")).toBe("२०८३ वैशाख १")
  })
  it.each(["", "hello 1", "1", "2026", "2026-02-30", "2026-02-30 10:00:00", "2026-02-30T10:00:00Z", "2026-13-01", "2026-00-10", "14-04-2026", "2026-04-145", "0000-00-00", "1918-04-12", "2044-04-13", "2083-01-01"])("gives null for %j", (text) => {
    expect(toBS(text)).toBeNull()
  })
  it("gives null for what untyped code passes", () => {
    for (const value of [null, undefined, NaN, {}, [], new Date(NaN)]) expect(toBS(value as never)).toBeNull()
  })
})

describe("toAD", () => {
  it("reads both kinds of digits", () => {
    expect(toAD("2083-01-01")).toBe("2026-04-14")
    expect(toAD("२०८३/१/१")).toBe("2026-04-14")
  })
  it.each(["", "2083-01-32", "2083-13-01", "2083-00-01", "1974-12-30", "2101-01-01", "01-01-2083"])("gives null for %j", (text) => {
    expect(toAD(text)).toBeNull()
  })
  it("gives null for what untyped code passes", () => {
    for (const value of [null, undefined, 5, new Date()]) expect(toAD(value as never)).toBeNull()
  })
})

it("goes there and back for every day it supports", () => {
  const days = (Date.UTC(2044, 3, 12) - Date.UTC(1918, 3, 13)) / 864e5 + 1
  expect(days).toBe(46022)
  // Not by stepping one Date along: Nepal's midnight of 1 January 1986 doesn't exist.
  for (let i = 0; i < days; i++) {
    const ad = pkg.toDateText(new Date(1918, 3, 13 + i))!
    if (toAD(toBS(ad)!) !== ad) throw new Error(ad)
  }
})

it("depends on the version of date-fns that the library uses", () => {
  const read = (path: string) => JSON.parse(readFileSync(path, "utf8")).dependencies["date-fns"]
  expect(read("packages/nepali-ui/package.json")).toBe(read("package.json"))
})

const examplesOf = (file: string) => [...readFileSync(file, "utf8").matchAll(/^(\w+\(.*\))\s+\/\/ (["[{].*?)`?$/gm)].map(([, code, result]) => [code, result])
const examples = [...examplesOf("packages/nepali-ui/README.md"), ...examplesOf("src/app/docs/date/page.tsx")]
it("has examples in its README and on the page of the dates", () => expect(examples.length).toBeGreaterThan(16))
it.each(examples)("the documentation: %s gives %s", (code, result) => {
  const all = { ...date, ...pkg }
  const run = (text: string) => new Function(...Object.keys(all), `return (${text})`)(...Object.values(all))
  expect(run(code)).toEqual(run(result))
})

it("is called by its whole name wherever people copy it from", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => `src/${file}`)
  for (const file of [...files, "README.md", "CHANGELOG.md", "elements/README.md", "packages/nepali-ui/README.md"])
    // npm refuses "nepali-ui" alone, as it is too close to a package of someone else.
    expect([file, /(?:install |add |npm\/|from "|import "|package `)nepali-ui\b.*/.exec(readFileSync(file, "utf8"))?.[0]]).toEqual([file, undefined])
})
