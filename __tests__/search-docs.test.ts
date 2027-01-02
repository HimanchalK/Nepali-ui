import { readdirSync } from "node:fs"

import { DOCS, DOCS_PAGES } from "@/lib/docs"
import { searchDocs } from "@/lib/search-docs"
import { FIELD_TAGS, SHOWN_TAGS } from "@/lib/tags"

const find = (query: string) =>
  searchDocs(query).flatMap(({ pages }) => pages.map(({ title }) => title))

test.each([
  ["miti", "Date Picker"],
  ["मिति", "Date Input"],
  ["birthday", "Date Input"],
  ["thegana", "Address Picker"],
  ["ठेगाना", "Address Picker"],
  ["paisa", "Amount Input"],
  ["naam", "Name Input"],
  ["otp", "Code Input"],
  ["preeti", "Text Functions"],
  ["install", "Get Started"],
  ["vue", "Vue"],
  ["laravel", "Laravel"],
  ["php", "HTML and PHP"],
  ["npm", "Functions"],
  ["nuxt", "Vue"],
  ["date of birth", "Date Converter"],
  ["nepali calendar", "Calendar"],
  ["sarkari bida", "Holidays"],
  ["bs date", "Date Picker"],
  ["changelog", "Versions and Support"],
])("%s finds %s", (query, title) => {
  expect(find(query)).toContain(title)
})

test("the title that is typed comes first", () => {
  expect(find("calendar")[0]).toBe("Calendar")
  expect(find("map")[0]).toBe("Map Picker")
})

test.each([
  ["vue date picker", "Vue"],
  ["date picker laravel", "Laravel"],
  ["php address", "HTML and PHP"],
])("%s finds the guide for %s first, and then the fields", (query, guide) => {
  const [first, ...rest] = find(query)
  expect(first).toBe(guide)
  expect(rest).toContain(query.includes("address") ? "Address Picker" : "Date Picker")
})

test("react is no reason to find less", () => {
  expect(find("react date picker")).toContain("Date Picker")
  expect(searchDocs("vue zzqx")).toEqual([])
})

test("every page is found by its own title", () => {
  for (const { title } of DOCS_PAGES) expect(find(title)).toContain(title)
})

test("nonsense finds nothing, and no query finds everything", () => {
  expect(searchDocs("zzqx")).toEqual([])
  expect(searchDocs("")).toEqual(DOCS)
})

test("every tag that a page names exists, and only these pages have none", () => {
  const tags = readdirSync("elements/tags").filter((file) => file.endsWith(".tsx")).map((file) => `nui-${file.replace(".tsx", "")}`)
  expect([...FIELD_TAGS, ...SHOWN_TAGS].map(({ name }) => name).sort()).toEqual(tags.sort())
  const pages = DOCS_PAGES.filter(({ href }) => href.startsWith("/docs/components/"))
  for (const { tag } of pages) if (tag) expect(tags).toContain(tag)
  expect(pages.filter(({ tag }) => !tag).map(({ scene }) => scene).sort()).toEqual([
    "calendar", "festivals", "form-steps", "holidays", "leave-request", "tithi",
  ])
})
