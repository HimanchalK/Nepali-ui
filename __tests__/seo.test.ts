import { DOCS_PAGES, docsMetadata, docsTrail, slugify, DOCS } from "@/lib/docs"
import { answerParts, plainAnswer, QUESTIONS } from "@/lib/questions"
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site"
import registry from "../registry.json"
import * as pkg from "../packages/nepali-ui/src/index"

const titles = DOCS_PAGES.map(({ href }) => `${docsMetadata(href).title} | ${SITE_NAME}`)

test("every page has its own title, short enough to be shown whole", () => {
  expect(new Set(titles).size).toBe(titles.length)
  for (const title of [...titles, SITE_TITLE]) expect(title.length).toBeLessThanOrEqual(60)
  expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160)
})

test("every page has its own description, short enough to be shown whole", () => {
  const all = DOCS_PAGES.map(({ href }) => docsMetadata(href).description!)
  expect(new Set(all).size).toBe(all.length)
  for (const description of all) expect(description.length).toBeLessThanOrEqual(160)
  expect(docsMetadata("/docs/components/date-picker").description).toMatch(/Vue, Laravel and HTML\.$/)
  expect(docsMetadata("/docs/components/tithi").description).toMatch(/React with shadcn\/ui\.$/)
})

test("a shared link has the name and the picture of its page", () => {
  for (const { href } of DOCS_PAGES) {
    const { title, description, openGraph, twitter } = docsMetadata(href)
    expect(openGraph).toMatchObject({ title, description, url: href })
    expect(openGraph!.images).toEqual([expect.objectContaining({ url: `/og${href}.png` })])
    expect(twitter!.images).toEqual(openGraph!.images)
  }
})

test("the trail above a heading leads to places that exist", () => {
  expect(docsTrail("/docs")).toEqual([])
  expect(docsTrail("/docs/sources")).toEqual([{ title: "Docs", href: "/docs" }])
  expect(docsTrail("/docs/components/tithi").at(-1)).toEqual({
    title: "Dates and Calendars",
    href: "/docs/components#dates-and-calendars",
  })
  const shown = DOCS.filter(({ pages }) => pages.some(({ scene }) => scene)).map(({ title }) => slugify(title))
  for (const { href } of DOCS_PAGES) {
    const anchor = docsTrail(href).at(-1)?.href.split("#")[1]
    if (anchor) expect(shown).toContain(anchor)
  }
})

describe("the common questions", () => {
  const examples = QUESTIONS.flatMap(({ code }) =>
    code ? [...code.text.matchAll(/^(\w+\(.*\)) \/\/ (".*")$/gm)].map(([, call, result]) => [call, result]) : []
  )
  test("have examples to try", () => expect(examples.length).toBe(7))
  test.each(examples)("%s gives %s", (call, result) => {
    const run = new Function(...Object.keys(pkg), `return ${call}`)
    expect(run(...Object.values(pkg))).toBe(JSON.parse(result))
  })

  test("link to pages that exist, and read well without the links", () => {
    const pages = DOCS_PAGES.map(({ href }) => href)
    for (const { answer } of QUESTIONS) {
      for (const { href } of answerParts(answer))
        if (href?.startsWith("/")) expect(pages).toContain(href.split("#")[0])
      expect(plainAnswer(answer)).not.toMatch(/[`\]]|\(\//)
    }
  })
})

test("every item of the registry names its page, for llms-full.txt", () => {
  const pages = DOCS_PAGES.map(({ href }) => SITE_URL + href)
  for (const { docs } of registry.items) expect(docs.split(/\s/).some((word) => pages.includes(word))).toBe(true)
})
