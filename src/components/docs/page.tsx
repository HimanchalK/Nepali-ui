import * as React from "react"
import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { Fold, Folds } from "@/components/docs/fold"
import { WithNepali } from "@/components/site/with-nepali"
import { TagCode } from "@/components/docs/tag-code"
import { TableOfContents } from "@/components/docs/table-of-contents"
import { DocsData } from "@/components/site/structured-data"
import { ExampleTabs } from "@/components/docs/example-tabs"
import { InstallCommand } from "@/components/site/install-command"
import { SetupLink, SetupSwitch, ShowReact } from "@/components/site/setup"
import { SceneOnce } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { DOCS_PAGES, docsTrail, slugify, titleCase, type DocsEntry } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { codeIn } from "@/lib/example-code"
import { FIELD_TAGS, tagModule, tagsOf, type Tag } from "@/lib/tags"
import { cn } from "@/lib/utils"

export interface DocsSection {
  title: string
  content: React.ReactNode
}

/** The sections of a component that everyone needs. The others are folded. */
const OPEN = new Set(["Preview", "Install", "Use", "Examples", "Props", "Functions"])

/** Tools that people also come to use, not only to install. On a phone they come first. */
const TOOLS = new Set(["/docs/components/date-converter", "/docs/components/preeti-input"])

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
  const index = DOCS_PAGES.findIndex((page) => page.href === href)
  const page = DOCS_PAGES[index]
  const tags = page.tag ? tagsOf(page.tag) : []
  const sections = [
    tags.length > 0
      ? { ...first, content: <TagCode code={<TagExample tags={tags} />}>{first.content}</TagCode> }
      : first,
  ]
  if (install) {
    const command = (
      <>
        <InstallCommand item={install} />
        {installNote}
        {FIELD_TAGS.includes(tags[0]) && (
          <Text>
            Next, <Link href="/docs/forms">use it in a form</Link>.
          </Text>
        )}
      </>
    )
    sections.push({
      title: "Install",
      content:
        tags.length > 0 ? (
          <>
            <SetupSwitch />
            <div data-for="react" className="space-y-4">{command}</div>
            <div data-for="tag" className="space-y-4">
              <TagInstall tags={tags} />
            </div>
          </>
        ) : (
          <>
            {command}
            <div data-for="tag">
              <Text>There is no HTML tag for this one. The command is for React with shadcn/ui.</Text>
            </div>
          </>
        ),
    })
  }
  sections.push(...rest)
  const { title, fullTitle = title, description, source, scene } = page
  const trail = docsTrail(href)
  const reportUrl = `${GITHUB_URL}/issues/new?title=${encodeURIComponent(`${title}: `)}`
  // On the page of a component, only what everyone needs is open.
  const isItem = /^\/docs\/(components|blocks)\//.test(href)
  const parts = sections.map((section, i) => ({
    ...section,
    id: slugify(section.title),
    title: titleCase(section.title),
    folded: isItem && !OPEN.has(section.title),
    reactOnly: tags.length > 0 && i >= (install ? 2 : 1),
  }))
  // Folded parts that follow one another stand close together.
  const blocks: (typeof parts)[] = []
  for (const part of parts) {
    const last = blocks.at(-1)
    if (part.folded && last?.[0].folded) last.push(part)
    else blocks.push([part])
  }

  return (
    <div className="mx-auto flex w-full max-w-[64rem] gap-12 px-4 pt-8 sm:px-8 lg:pt-10">
      <DocsData page={page} />
      <article className="min-w-0 flex-1">
        <header
          className={
            scene &&
            "grid items-center gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_20rem] md:max-lg:grid-cols-1"
          }
        >
          <div className="min-w-0">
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
            {isItem && <WorksWith page={page} />}
            {source && (
              <a
                href={`${GITHUB_URL}/blob/main/${source}`}
                className="press group mt-4 inline-flex h-11 items-center gap-1.5 rounded-lg border bg-card px-3.5 font-medium outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="leading-none">Source on GitHub</span>
                <ArrowUpRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </a>
            )}
          </div>
          {scene && (
            <div className={cn("w-full max-w-md", TOOLS.has(href) && "max-md:hidden")}>
              <SceneOnce name={scene}>
                <StillScene name={scene} className="rounded-xl" />
              </SceneOnce>
            </div>
          )}
        </header>
        <div className="mt-12 space-y-16">
          {blocks.map((block) => {
            const [{ id, title, content, folded, reactOnly }] = block
            const only = reactOnly ? "react" : undefined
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
          {tags.length > 0 && (
            <div data-for="tag">
              <Text>
                The examples and props of this page are those of the React
                component. <ShowReact>Show them</ShowReact>
              </Text>
            </div>
          )}
        </div>
        <nav
          aria-label="Previous and next page"
          className="mt-20 mb-12 grid gap-4 sm:grid-cols-2"
        >
          <PagerLink page={DOCS_PAGES[index - 1]} />
          <PagerLink page={DOCS_PAGES[index + 1]} next />
        </nav>
      </article>
      <TableOfContents
        headings={parts.map(({ id, title, reactOnly }) => ({ id, title, reactOnly }))}
        reportUrl={reportUrl}
      />
    </div>
  )
}

/** Says who a component is for, before anything else on its page. */
function WorksWith({ page: { tag, source } }: { page: DocsEntry }) {
  const link =
    "rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
  return (
    <p className="mt-3 max-w-prose leading-snug text-muted-foreground">
      {tag ? (
        <>
          For React with shadcn/ui, and as an{" "}
          <SetupLink setup="tag" href="#install" className={link}>
            HTML tag
          </SetupLink>{" "}
          for Vue, Laravel and any other page.
        </>
      ) : source?.includes("/lib/") ? (
        <>
          For React with shadcn/ui. Its functions work anywhere,{" "}
          <Link href="/docs/npm" className={link}>
            from npm
          </Link>
          .
        </>
      ) : (
        "Only for React with shadcn/ui."
      )}
    </p>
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

function TagExample({ tags }: { tags: Tag[] }) {
  return (
    <CodeBlock
      lang="html"
      code={tags.map(({ example }) => example).join("\n")}
      className="rounded-none border-0"
    />
  )
}

/** The package, the script to load and the tag, where there is no shadcn/ui. */
function TagInstall({ tags }: { tags: Tag[] }) {
  return (
    <>
      <InstallCommand />
      <CodeBlock code={tags.map(({ name }) => `import "${tagModule(name)}"`).join("\n")} />
      <CodeBlock lang="html" code={tags.map(({ example }) => example).join("\n")} />
      {tags.some(({ name }) => /date-(range-)?picker|date-input|wheel/.test(name)) && (
        <Text>The tag can’t limit which dates are picked. Check them on the server.</Text>
      )}
      <Text>
        No build step? One <Link href="/docs/html">script</Link> is enough.{" "}
        Step by step for <Link href="/docs/laravel">Laravel</Link>,{" "}
        <Link href="/docs/vue">Vue</Link>,{" "}
        <Link href="/docs/html">HTML and PHP</Link> or{" "}
        <Link href="/docs/react">React without shadcn/ui</Link>. What each tag
        sends or takes is in the <Link href="/docs/html-tags">list of tags</Link>.
      </Text>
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
  children,
}: {
  code: string
  /** The code in English, where more changes than `codeIn` knows of. */
  en?: string
  /** The example is about Nepali, and stays in it. */
  fixed?: boolean
  children: React.ReactNode
}) {
  const [english, nepali] = fixed
    ? [code, code]
    : [codeIn(en, "en"), codeIn(code, "ne")]
  const block = (code: string) => (
    <CodeBlock code={code} className="rounded-none border-0" />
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
        <table className="w-full text-[0.9375rem] leading-snug">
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
              <tr key={i} className="hover:bg-accent/50">
                <td
                  translate="no"
                  className="px-4 py-3 align-top font-mono text-[0.8125rem] font-medium text-primary"
                >
                  {name}
                </td>
                <td className="px-4 py-3 align-top font-mono text-xs leading-5 text-muted-foreground">
                  {type}
                </td>
                <td className="min-w-56 px-4 py-3 align-top">{description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
