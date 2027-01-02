import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { Fold, Folds } from "@/components/docs/fold"
import { WithNepali } from "@/components/site/with-nepali"
import { TagCode } from "@/components/docs/tag-code"
import { TagInstall, TagOptions, TagSave, TagSnippets } from "@/components/docs/tag-sections"
import { TableOfContents } from "@/components/docs/table-of-contents"
import { DocsData } from "@/components/site/structured-data"
import { ExampleTabs } from "@/components/docs/example-tabs"
import { InstallCommand } from "@/components/site/install-command"
import { ShowReact } from "@/components/site/setup"
import {
  DOCS_PAGES,
  docsTrail,
  isReactOnly,
  neighbours,
  slugify,
  titleCase,
  type DocsEntry,
} from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { codeIn } from "@/lib/example-code"
import { FIELD_TAGS, tagsOf } from "@/lib/tags"
import { cn } from "@/lib/utils"

export interface DocsSection {
  title: string
  content: React.ReactNode
  /** The setups it is for, as in `data-for`. For all, without one. */
  only?: string
}

/** Those who use the tags. */
const TAGS = "laravel vue html plain"

/** The sections of a component that everyone needs. The others are folded. */
const OPEN = new Set(["Preview", "Install", "Save", "Value and options", "Use", "Examples", "Props", "Functions"])

/** A page of the docs. Its title and description come from `lib/docs`. */
export function DocsPage({
  href,
  install,
  installNote,
  sections: [first, ...rest],
}: {
  href: string
  /** The registry item. Adds "Install" as the second section. */
  install?: string
  /** What to say under its command. */
  installNote?: React.ReactNode
  sections: DocsSection[]
}) {
  const page = DOCS_PAGES.find((page) => page.href === href)!
  const tags = page.tag ? tagsOf(page.tag) : []
  const reactOnly = isReactOnly(page)
  const isItem = /^\/docs\/(components|blocks)\//.test(href)
  // What follows the preview is about the React component.
  const react = tags.length > 0 ? "react" : reactOnly ? "react none" : undefined
  const command = install && (
    <>
      <InstallCommand item={install} />
      <Text>
        It needs React with shadcn/ui and Tailwind CSS 4. New to them?{" "}
        <Link href="/docs#install">Set them up first</Link>.
      </Text>
      {installNote}
      {FIELD_TAGS.includes(tags[0]) && (
        <Text>
          Next, <Link href="/docs/forms">use it in a form</Link>.
        </Text>
      )}
    </>
  )
  const isField = FIELD_TAGS.includes(tags[0])
  const sections: DocsSection[] = [
    tags.length > 0
      ? { ...first, content: <TagCode code={<TagSnippets tags={tags} />}>{first.content}</TagCode> }
      : isItem
        ? first
        : { ...first, only: first.only ?? react },
    ...(command
      ? [
          tags.length > 0
            ? {
                title: "Install",
                only: `react ${TAGS}`,
                content: (
                  <>
                    <div data-for="react" className="space-y-4">{command}</div>
                    <TagInstall tags={tags} />
                  </>
                ),
              }
            : { title: "Install", only: react, content: command },
        ]
      : []),
    ...(isField
      ? [
          { title: "Save", only: "laravel html", content: <TagSave tags={tags} /> },
          { title: "Value and options", only: TAGS, content: <TagOptions tags={tags} /> },
        ]
      : []),
    ...rest.map((section) => ({ ...section, only: section.only ?? react })),
  ]
  const { title, fullTitle = title, description, source } = page
  const trail = docsTrail(href)
  const reportUrl = `${GITHUB_URL}/issues/new?title=${encodeURIComponent(`${title}: `)}`
  // On the page of a component, only what everyone needs is open.
  const parts = sections.map((section) => ({
    ...section,
    id: slugify(section.title),
    title: titleCase(section.title),
    folded: isItem && !OPEN.has(section.title),
  }))
  // Folded parts that follow one another stand close together.
  const blocks: (typeof parts)[] = []
  for (const part of parts) {
    const last = blocks.at(-1)
    if (part.folded && last?.[0].folded && last[0].only === part.only) last.push(part)
    else blocks.push([part])
  }

  return (
    <div className="mx-auto flex w-full max-w-[64rem] gap-12 px-4 pt-8 sm:px-8 lg:pt-10">
      <DocsData page={page} />
      <article className="min-w-0 flex-1" data-react-only={reactOnly || undefined}>
        <header>
          {trail.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-2">
              <ol className="flex flex-wrap items-center gap-x-1.5 text-[0.9375rem] text-muted-foreground">
                {trail.map((step, i) => (
                  <li key={step.href} className="flex items-center gap-1.5">
                    {i > 0 && (
                      <ChevronRightIcon aria-hidden className="size-3.5" />
                    )}
                    <Link
                      href={step.href}
                      prefetch={false}
                      className="rounded-sm py-1 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {step.title}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
            {fullTitle}
          </h1>
          <p className="mt-3 max-w-prose text-lg leading-snug text-muted-foreground">
            <WithNepali>{description}</WithNepali>
          </p>
          {reactOnly && (
            <p data-for={`none ${TAGS}`} className="mt-4 max-w-prose rounded-lg border bg-code px-4 py-3 leading-snug">
              This one is only for React with shadcn/ui.
              <span data-for={TAGS}>
                {" "}
                <ShowReact>Show its code</ShowReact>.
              </span>
              {source?.includes("/lib/") && (
                <>
                  {" "}
                  Its functions work anywhere,{" "}
                  <Link href="/docs/npm" className="text-foreground underline decoration-foreground/40 underline-offset-4">
                    from npm
                  </Link>
                  .
                </>
              )}
            </p>
          )}
        </header>
        <div className="mt-12 space-y-16">
          {blocks.map((block) => {
            const [{ id, title, content, folded, only }] = block
            return folded ? (
              <div key={id} data-for={only}>
                <Folds>
                  {block.map((part) => (
                    <Fold key={part.id} id={part.id} title={part.title}>
                      {part.content}
                    </Fold>
                  ))}
                </Folds>
              </div>
            ) : (
              <section key={id} data-for={only} aria-labelledby={id}>
                <h2
                  id={id}
                  className="found mb-4 w-fit text-2xl leading-snug font-semibold tracking-tight"
                >
                  <a
                    href={`#${id}`}
                    className="group rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {title}
                    <span
                      aria-hidden
                      className="ml-2 text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      #
                    </span>
                  </a>
                </h2>
                <div className="space-y-4">
                  {isItem && id === "examples" ? <Examples>{content}</Examples> : content}
                </div>
              </section>
            )
          })}
        </div>
        <Pager href={href} />
        {source && (
          <p className="mb-12 text-muted-foreground">
            <a
              href={`${GITHUB_URL}/blob/main/${source}`}
              className="inline-flex items-center gap-1 rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Source on GitHub
              <ArrowUpRightIcon aria-hidden className="size-4" />
            </a>
          </p>
        )}
      </article>
      <TableOfContents
        headings={parts.map(({ id, title, only }) => ({ id, title, only }))}
        reportUrl={reportUrl}
      />
    </div>
  )
}

/** Those who use the tags are not led to a page that is only for React. */
function Pager({ href }: { href: string }) {
  const react = neighbours(href, false)
  const tags = neighbours(href, true)
  const same = react.every((page, i) => page === tags[i])
  const row = ([before, after]: (DocsEntry | undefined)[], only?: string) => (
    <nav
      data-for={only}
      aria-label="Previous and next page"
      className="mt-20 mb-8 grid gap-4 sm:grid-cols-2"
    >
      <PagerLink page={before} />
      <PagerLink page={after} next />
    </nav>
  )
  return same ? (
    row(react)
  ) : (
    <>
      {row(react, "react none")}
      {row(tags, TAGS)}
    </>
  )
}

/** The first example is open. Each of the others is behind its heading. */
function Examples({ children }: { children: React.ReactNode }) {
  const content = children as React.ReactElement<{ children: React.ReactNode }>
  const before: React.ReactNode[] = []
  const examples: { title: string; content: React.ReactNode[] }[] = []
  for (const child of React.Children.toArray(content.props.children)) {
    if (React.isValidElement<{ children: string }>(child) && child.type === Heading)
      examples.push({ title: titleCase(child.props.children), content: [] })
    else (examples.at(-1)?.content ?? before).push(child)
  }
  if (examples.length < 2) return children
  return (
    <>
      {before}
      <Folds>
        {examples.map(({ title, content }, i) => (
          <Fold key={title} title={title} open={i === 0}>
            {content}
          </Fold>
        ))}
      </Folds>
    </>
  )
}

function PagerLink({ page, next }: { page?: DocsEntry; next?: boolean }) {
  if (!page) return <span className="max-sm:hidden" />
  const Icon = next ? ArrowRightIcon : ArrowLeftIcon
  return (
    <Link
      href={page.href}
      rel={next ? "next" : "prev"}
      className={cn(
        "press group flex items-center gap-4 rounded-xl border bg-card px-4 py-3.5 outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        next && "flex-row-reverse text-right"
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-5 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-out motion-reduce:transition-none",
          next ? "group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">
          {next ? "Next" : "Previous"}
        </span>
        <span className="block leading-snug font-medium">{page.title}</span>
      </span>
    </Link>
  )
}

export function Text({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-prose leading-relaxed [&_a]:rounded-sm [&_a]:underline [&_a]:decoration-foreground/40 [&_a]:underline-offset-4 [&_a]:outline-none [&_a]:transition-colors [&_a]:hover:decoration-current [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem] [&_code]:wrap-anywhere">
      {children}
    </p>
  )
}

/** What a page of functions needs: the files with shadcn/ui, the package for all others. */
export function InstallFunctions({ item }: { item: string }) {
  return (
    <>
      <div data-for="react">
        <InstallCommand item={item} />
      </div>
      <div data-for="none laravel vue html plain">
        <InstallCommand />
      </div>
    </>
  )
}

export function Heading({ children }: { children: string }) {
  return (
    <h3 className="pt-6 text-lg leading-snug font-semibold">
      {titleCase(children)}
    </h3>
  )
}

/** A live example, and its source on a second tab. */
export function Example({
  code,
  en = code,
  fixed = false,
  fromPackage,
  children,
}: {
  code: string
  /** The code in English, where more changes than `codeIn` knows of. */
  en?: string
  /** The example is about Nepali, and stays in it. */
  fixed?: boolean
  /** The code is a function of the npm package. */
  fromPackage?: boolean
  children: React.ReactNode
}) {
  const [english, nepali] = fixed
    ? [code, code]
    : [codeIn(en, "en"), codeIn(code, "ne")]
  const block = (code: string) => (
    <CodeBlock code={code} fromPackage={fromPackage} className="rounded-none border-0" />
  )
  return (
    <ExampleTabs
      fixed={fixed}
      code={
        english === nepali ? (
          block(code)
        ) : (
          <>
            <div data-in="en">{block(english)}</div>
            <div data-in="ne">{block(nepali)}</div>
          </>
        )
      }
    >
      {children}
    </ExampleTabs>
  )
}

export function PropsTable({
  label,
  headings = ["Name", "Type", "Description"],
  rows,
}: {
  /** Names the table for screen readers. */
  label: string
  headings?: string[]
  rows: [React.ReactNode, string, React.ReactNode][]
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card has-[>:focus-visible]:ring-2 has-[>:focus-visible]:ring-ring">
      <div
        tabIndex={0}
        role="region"
        aria-label={label}
        className="scroll-fade-x overflow-x-auto outline-none"
      >
        <table className="w-full text-[0.9375rem] leading-snug [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_td:nth-child(1)]:font-mono [&_td:nth-child(1)]:text-[0.8125rem] [&_td:nth-child(1)]:font-medium [&_td:nth-child(1)]:text-primary [&_td:nth-child(2)]:font-mono [&_td:nth-child(2)]:text-xs [&_td:nth-child(2)]:leading-5 [&_td:nth-child(2)]:text-muted-foreground [&_td:nth-child(3)]:min-w-56 [&_tbody_tr]:hover:bg-accent/50">
          <thead className="border-b bg-code text-left">
            <tr>
              {headings.map((heading) => (
                <th key={heading} scope="col" className="px-4 py-2.5 font-medium">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map(([name, type, description], i) => (
              <tr key={i}>
                <td translate="no">{name}</td>
                <td>{type}</td>
                <td>{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
