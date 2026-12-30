import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { PageSample } from "@/components/site/sample"
import { SetupSwitch } from "@/components/site/setup"
import { DocsData } from "@/components/site/structured-data"
import { DOCS, DOCS_PAGES, docsMetadata, slugify } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components")

const page = DOCS_PAGES.find(({ href }) => href === "/docs/components")!

const GROUPS = DOCS.map(({ title, pages }) => ({
  title,
  pages: pages.filter((page) => page.sample),
})).filter(({ pages }) => pages.length > 0)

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
      <div className="mt-5">
        <SetupSwitch />
      </div>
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
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {group.pages.map((page) => (
              <li key={page.href} className="grid">
                <SceneCard
                  href={page.href}
                  title={page.title}
                  isNew={page.isNew}
                  description={page.description}
                  scene={page.scene}
                  reactOnly={!page.tag && group.title !== "Functions"}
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
    </div>
  )
}
