import { ArrowDownIcon, BadgeCheckIcon } from "lucide-react"
import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { DOCS_PAGES, docsMetadata, slugify, titleCase } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { SOURCES, type Source, type SourceGroup } from "@/lib/sources"
import { WithNepali } from "@/components/site/with-nepali"
import { cn } from "@/lib/utils"
import { NepaliDate } from "@/registry/nepali/ui/nepali-display"

export const metadata = docsMetadata("/docs/sources")

const link =
  "rounded-sm underline decoration-foreground/30 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"

/** Every list on the page has the same two columns, so the eye keeps one edge. */
const row =
  "gap-x-6 px-4 py-2.5 leading-normal text-pretty sm:grid sm:grid-cols-[13.5rem_minmax(0,1fr)] sm:px-5"

const card = "overflow-hidden rounded-xl border bg-card"

export default function Page() {
  return (
    <DocsPage
      href="/docs/sources"
      sections={[
        {
          title: "At a glance",
          content: (
            <>
              <ul className={cn(card, "divide-y")}>
                {SOURCES.map(({ title, summary }) => (
                  <li key={title}>
                    <a
                      href={`#${slugify(title)}`}
                      className={cn(
                        row,
                        "group block outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                      )}
                    >
                      <span className="flex items-center gap-1.5 self-start font-medium">
                        {titleCase(title)}
                        <ArrowDownIcon
                          aria-hidden
                          className="size-4 text-muted-foreground opacity-0 transition-[opacity,translate] duration-200 ease-out group-hover:translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                        />
                      </span>
                      <span className="block text-muted-foreground max-sm:mt-0.5">
                        {summary}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="flex items-start gap-2 text-[0.9375rem] leading-normal text-muted-foreground">
                <BadgeCheckIcon
                  aria-hidden
                  className="mt-[0.1875rem] size-4 shrink-0 text-primary"
                />
                Marks a source published by a government office or a UN agency.
              </p>
            </>
          ),
        },
        ...SOURCES.map((group) => ({
          title: group.title,
          content: <Group {...group} />,
        })),
        {
          title: "Found a mistake?",
          content: (
            <Text>
              Tell us on <a href={`${GITHUB_URL}/issues`}>GitHub</a>, with a link
              to a better source if you have one.
            </Text>
          ),
        },
      ]}
    />
  )
}

function Group({ checked, usedBy, parts, sources, note }: SourceGroup) {
  return (
    <>
      {parts && (
        <dl className={cn(card, "divide-y")}>
          {parts.map(({ title, text }) => (
            <div key={title} className={row}>
              <dt className="font-medium">{title}</dt>
              <dd className="text-muted-foreground max-sm:mt-0.5"><WithNepali>{text}</WithNepali></dd>
            </div>
          ))}
        </dl>
      )}
      <div className={cn(card, "divide-y")}>
        <List
          title="Taken from"
          sources={sources.filter(({ compared }) => !compared)}
        />
        <List
          title="Compared with"
          sources={sources.filter(({ compared }) => compared)}
        />
      </div>
      {note && <Text><WithNepali>{note}</WithNepali></Text>}
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem] leading-normal text-muted-foreground">
        <span>
          Used by{" "}
          {usedBy.map((href, i) => (
            <span key={href}>
              {i > 0 && (i === usedBy.length - 1 ? " and " : ", ")}
              <Link href={href} className={cn(link, "text-foreground")}>
                {DOCS_PAGES.find((page) => page.href === href)!.title}
              </Link>
            </span>
          ))}
        </span>
        <span>
          Checked on <NepaliDate value={checked} showGregorian />
        </span>
      </p>
    </>
  )
}

function List({ title, sources }: { title: string; sources: Source[] }) {
  if (sources.length === 0) return null
  return (
    <div>
      <h3 className="border-b bg-code px-4 py-2 text-[0.9375rem] leading-normal font-medium sm:px-5">
        {title}
      </h3>
      <ul className="divide-y">
        {sources.map(({ title, by, href, use, official }) => (
          <li key={title} className={row}>
            <div className="min-w-0">
              {href ? (
                <a
                  href={href}
                  className={cn(link, "font-medium break-words text-primary")}
                >
                  {title}
                </a>
              ) : (
                <span className="font-medium">{title}</span>
              )}
              <p className="mt-0.5 flex items-start gap-1.5 text-[0.9375rem] text-muted-foreground">
                {official && (
                  <BadgeCheckIcon
                    role="img"
                    aria-label="Official"
                    className="mt-[0.1875rem] size-4 shrink-0 text-primary"
                  />
                )}
                {by}
              </p>
            </div>
            <p className="text-muted-foreground max-sm:mt-1">{use}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
