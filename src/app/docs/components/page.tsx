import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { DocsData } from "@/components/site/structured-data"
import { DOCS, DOCS_PAGES, docsMetadata, slugify, START_HERE } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components")

const page = DOCS_PAGES.find(({ href }) => href === "/docs/components")!

const GROUPS = [
  { title: "Start Here", pages: START_HERE },
  ...DOCS.map(({ title, pages }) => ({
    title,
    pages: pages.filter((page) => page.scene),
  })).filter(({ pages }) => pages.length > 0),
]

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
          aria-labelledby={slugify(group.title)}
          className="mt-12"
        >
          <h2
            id={slugify(group.title)}
            className="found w-fit text-2xl leading-snug font-semibold tracking-tight"
          >
            {group.title}
          </h2>
          {group.pages === START_HERE && (
            <p className="mt-1 text-muted-foreground">
              The four that most forms need.
            </p>
          )}
          <ul
            className={
              group.pages === START_HERE
                ? "mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-4"
                : "mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
            }
          >
            {group.pages.map((page) => (
              <li key={page.href} className="grid">
                <SceneCard
                  href={page.href}
                  title={page.title}
                  isNew={page.isNew}
                  description={page.description}
                  scene={page.scene!}
                >
                  <StillScene name={page.scene!} />
                </SceneCard>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
