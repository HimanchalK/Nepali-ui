import { DOCS_PAGES, docsMetadata, docsTrail, slugify, DOCS } from "@/lib/docs"
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE } from "@/lib/site"

const titles = DOCS_PAGES.map(({ href }) => `${docsMetadata(href).title} | ${SITE_NAME}`)

test("every page has its own title, short enough to be shown whole", () => {
  expect(new Set(titles).size).toBe(titles.length)
  for (const title of [...titles, SITE_TITLE]) expect(title.length).toBeLessThanOrEqual(60)
  expect(SITE_DESCRIPTION.length).toBeLessThanOrEqual(160)
})

test("a shared link has the name and the picture of its page", () => {
  for (const { href, description } of DOCS_PAGES) {
    const { title, openGraph, twitter } = docsMetadata(href)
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
