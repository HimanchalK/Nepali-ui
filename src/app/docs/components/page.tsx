import Link from "next/link"

import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { PageSample } from "@/components/site/sample"
import { DocsData } from "@/components/site/structured-data"
import { DOCS, DOCS_PAGES, docsMetadata, isReactOnly, slugify } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components")

const page = DOCS_PAGES.find(({ href }) => href === "/docs/components")!

const GROUPS = DOCS.map(({ title, pages }) => ({
  title,
  pages: pages.filter((page) => page.sample),
})).filter(({ pages }) => pages.length > 0)

const REACT_ONLY = GROUPS.flatMap(({ pages }) => pages).filter(isReactOnly)

/** Where the groups of before began. People and search engines have the links. */
const ANCHORS: Record<string, string> = {
  "date-picker": "dates",
  "upcoming-days": "calendar-add-ons",
  "name-input": "people",
  "address-picker": "places",
  "amount-input": "money",
  search: "lists-and-progress",
}

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-[72rem] px-4 pt-8 pb-16 sm:px-8 lg:pt-10">
      <DocsData page={page} />
      <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
        {page.fullTitle}
      </h1>
      <p className="mt-3 max-w-prose text-lg leading-snug text-muted-foreground">
        {page.description}
      </p>
      {GROUPS.map((group) => (
        <section
          key={group.title}
          data-for={group.pages.every(isReactOnly) ? "react none" : undefined}
          aria-labelledby={slugify(group.title)}
          className="mt-12"
        >
          <h2
            id={slugify(group.title)}
            className="found w-fit text-2xl leading-snug font-semibold tracking-tight"
          >
            {group.title}
          </h2>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {group.pages.map((page) => (
              <li
                key={page.href}
                id={page.scene && ANCHORS[page.scene]}
                data-for={isReactOnly(page) ? "react none" : undefined}
                className="grid scroll-mt-28"
              >
                <SceneCard
                  href={page.href}
                  title={page.title}
                  isNew={page.isNew}
                  description={page.description}
                  scene={page.scene}
                >
                  {page.scene ? (
                    <StillScene name={page.scene} />
                  ) : (
                    <span
                      aria-hidden
                      lang="ne"
                      className="sky flex aspect-[16/10] items-center justify-center text-5xl font-semibold text-primary"
                    >
                      <PageSample page={page} />
                    </span>
                  )}
                </SceneCard>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section data-for="laravel vue html plain" aria-labelledby="only-in-react" className="mt-12">
        <h2 id="only-in-react" className="text-2xl leading-snug font-semibold tracking-tight">
          Only in React with shadcn/ui
        </h2>
        <ul className="mt-3 flex max-w-prose flex-wrap gap-x-5">
          {REACT_ONLY.map(({ href, title }) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-flex min-h-9 items-center rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:min-h-11"
              >
                {title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
