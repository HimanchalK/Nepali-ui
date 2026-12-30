"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SearchIcon } from "lucide-react"

import { countResults, NothingFound } from "@/components/site/search"
import { NewTag } from "@/components/site/new-tag"
import { PageSample } from "@/components/site/sample"
import { slugify, START_HERE } from "@/lib/docs"
import { searchDocs } from "@/lib/search-docs"

const EXAMPLES = ["birth date", "paisa", "ठेगाना", "naam"]

/** Every component by what it is for, and a field that narrows the list. */
export function Finder() {
  const [query, setQuery] = React.useState("")
  const router = useRouter()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const asked = query.trim()
  const groups = React.useMemo(
    () =>
      searchDocs(asked)
        .map((group) => ({
          ...group,
          pages: group.pages.filter((page) => asked || page.sample),
        }))
        .filter((group) => group.pages.length > 0),
    [asked]
  )
  const count = groups.reduce((sum, { pages }) => sum + pages.length, 0)

  const first = groups[0]?.pages[0]

  return (
    <div>
      <div role="search" aria-label="Components">
        <div className="flex items-center gap-3 rounded-xl border-2 border-foreground bg-card pl-4 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30">
          <SearchIcon aria-hidden className="size-6 shrink-0" />
          <input
            ref={inputRef}
            type="search"
            name="find-component"
            aria-label="Find a component"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Try miti, ठेगाना or salary…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              // Enter also ends a word in an input method.
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return
              if (asked && first) router.push(first.href)
            }}
            enterKeyHint="go"
            className="h-15 min-w-0 flex-1 bg-transparent pt-1 pr-4 text-xl outline-none placeholder:text-muted-foreground"
          />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-2">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              lang={/[ऀ-ॿ]/.test(example) ? "ne" : undefined}
              onClick={() => {
                setQuery(example)
                inputRef.current?.focus({ preventScroll: true })
              }}
              aria-pressed={query === example}
              className="press h-10 cursor-pointer rounded-lg border bg-card px-3.5 aria-pressed:border-primary aria-pressed:text-primary text-[0.9375rem] outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              {example}
            </button>
          ))}
          {asked && first && (
            <span
              aria-hidden
              className="ml-auto text-[0.9375rem] text-muted-foreground transition-opacity duration-150 starting:opacity-0 max-sm:hidden pointer-coarse:hidden"
            >
              {countResults(count)}. Enter opens{" "}
              <span className="font-medium text-foreground">{first.title}</span>
            </span>
          )}
        </p>
      </div>
      <p role="status" className="sr-only">
        {asked && countResults(count)}
      </p>
      <div className="mt-5">
        {!asked && (
          <section
            aria-labelledby="find-start-here"
            className="mb-6 rounded-xl bg-tint px-4 pt-4 pb-4 sm:px-6 sm:pt-5 sm:pb-6"
          >
            <h3
              id="find-start-here"
              className="text-xl leading-tight font-semibold"
            >
              Start Here
            </h3>
            <p className="mt-0.5 text-muted-foreground">
              The four that most forms need.
            </p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {START_HERE.map((page) => (
                <li key={page.href} className="grid">
                  <Link
                    href={page.href}
                    className="press flex flex-col rounded-lg border bg-card px-4 pt-3.5 pb-3 outline-none hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      aria-hidden
                      lang="ne"
                      className="text-xl leading-snug whitespace-nowrap text-primary"
                    >
                      <PageSample page={page} />
                    </span>
                    <span className="mt-1 font-semibold">{page.title}</span>
                    <span className="mt-0.5 text-[0.9375rem] leading-snug text-pretty text-muted-foreground">
                      {page.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {groups.map((group) => (
          <section
            key={group.title}
            aria-labelledby={`find-${slugify(group.title)}`}
            className="grid gap-x-8 gap-y-1 border-t py-5 md:grid-cols-[12rem_minmax(0,1fr)]"
          >
            <h3
              id={`find-${slugify(group.title)}`}
              className="px-3 pt-3 text-xl leading-tight font-semibold md:px-0"
            >
              {group.title}
            </h3>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {group.pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="flex min-h-12 items-baseline justify-between gap-4 rounded-lg px-3 pt-3 pb-1.5 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="font-medium">
                      {page.title}
                      {page.isNew && <NewTag className="ml-2" />}
                    </span>
                    <span
                      aria-hidden
                      lang="ne"
                      className="text-lg leading-none whitespace-nowrap text-primary"
                    >
                      <PageSample page={page} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {count === 0 && (
          <div className="border-t py-8">
            <NothingFound query={asked} />
          </div>
        )}
      </div>
    </div>
  )
}
