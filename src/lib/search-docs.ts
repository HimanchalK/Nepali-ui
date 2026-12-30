import { DOCS, type DocsEntry } from "@/lib/docs"
import {
  createSearchIndex,
  searchIndex,
} from "@/registry/nepali/lib/nepali-search"

export type DocsGroup = (typeof DOCS)[number]

const index = createSearchIndex(
  DOCS.flatMap((group) =>
    group.pages.map((page) => ({
      value: page.href,
      label: page.title,
      description: page.description,
      keywords: [group.title, page.fullTitle ?? "", page.keywords ?? ""],
      page,
    }))
  )
)

/** What people build with, and its guide. shadcn/ui needs none. */
const GUIDES: Record<string, string | undefined> = {
  vue: "/docs/vue",
  vuejs: "/docs/vue",
  nuxt: "/docs/vue",
  laravel: "/docs/laravel",
  blade: "/docs/laravel",
  php: "/docs/html",
  html: "/docs/html",
  jquery: "/docs/html",
  bootstrap: "/docs/html",
  react: undefined,
  nextjs: undefined,
  shadcn: undefined,
}
/** Every page is about these. */
const EVERYWHERE = /^(nepali?|for|in|a|the)$/

/** "vue date picker" is the guide for Vue, and then every date picker. */
function find(query: string): DocsEntry[] {
  const pages = (query: string) => searchIndex(index, query).map(({ page }) => page)
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const rest = words.filter((word) => !Object.hasOwn(GUIDES, word) && !EVERYWHERE.test(word))
  if (rest.length === 0 || rest.length === words.length) return pages(query)
  const guides = words.flatMap((word) => {
    const href = Object.hasOwn(GUIDES, word) && GUIDES[word]
    return DOCS.flatMap(({ pages }) => pages.filter((page) => page.href === href))
  })
  const found = pages(rest.join(" "))
  // Nothing for the rest: the guide alone would hide that.
  return found.length > 0 ? [...new Set([...guides, ...found])] : pages(query)
}

/**
 * Finds pages of the docs with the library's own search: "miti", "मिति" and
 * "date" all find the date fields. The group with the best page comes first.
 */
export function searchDocs(query: string): DocsGroup[] {
  const groups = new Map<DocsGroup, DocsEntry[]>()
  for (const page of find(query)) {
    const group = DOCS.find(({ pages }) => pages.includes(page))!
    groups.set(group, [...(groups.get(group) ?? []), page])
  }
  return [...groups].map(([group, pages]) => ({ ...group, pages }))
}
