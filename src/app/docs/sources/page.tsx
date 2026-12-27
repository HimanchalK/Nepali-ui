import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { DOCS_PAGES, docsMetadata, slugify, titleCase } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { SOURCES, type Source, type SourceGroup } from "@/lib/sources"
import { NepaliDate } from "@/registry/nepali/ui/nepali-display"

export const metadata = docsMetadata("/docs/sources")

const link =
  "rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"

export default function Page() {
  return (
    <DocsPage
      href="/docs/sources"
      sections={[
        {
          title: "At a glance",
          content: (
            <dl className="divide-y border-y">
              {SOURCES.map(({ title, summary }) => (
                <Row
                  key={title}
                  title={
                    <a href={`#${slugify(title)}`} className={link}>
                      {titleCase(title)}
                    </a>
                  }
                >
                  {summary}
                </Row>
              ))}
            </dl>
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
        <dl className="divide-y border-y">
          {parts.map(({ title, text }) => (
            <Row key={title} title={title}>
              {text}
            </Row>
          ))}
        </dl>
      )}
      <List
        title="Taken from"
        sources={sources.filter(({ compared }) => !compared)}
      />
      <List
        title="Compared with"
        sources={sources.filter(({ compared }) => compared)}
      />
      {note && (
        <div className="pt-2">
          <h3 className="mb-1 font-semibold">Good to know</h3>
          <Text>{note}</Text>
        </div>
      )}
      <p className="pt-2 text-[0.9375rem] text-muted-foreground">
        Used by{" "}
        {usedBy.map((href, i) => (
          <span key={href}>
            {i > 0 && (i === usedBy.length - 1 ? " and " : ", ")}
            <Link href={href} className={`${link} text-foreground`}>
              {DOCS_PAGES.find((page) => page.href === href)!.title}
            </Link>
          </span>
        ))}
        . Checked on <NepaliDate value={checked} showGregorian />
      </p>
    </>
  )
}

/** A name and what there is to say of it, side by side where there is room. */
function Row({
  title,
  children,
}: {
  title: React.ReactNode
  children: string
}) {
  return (
    <div className="gap-x-6 py-3 leading-normal sm:grid sm:grid-cols-[10rem_minmax(0,1fr)]">
      <dt className="font-medium">{title}</dt>
      <dd className="text-muted-foreground max-sm:mt-0.5">{children}</dd>
    </div>
  )
}

function List({ title, sources }: { title: string; sources: Source[] }) {
  if (sources.length === 0) return null
  return (
    <div className="pt-2">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <ul className="space-y-3">
        {sources.map(({ title, href, use, official }) => (
          <li key={title} className="leading-normal">
            {href ? (
              <a href={href} className={`${link} font-medium break-words text-primary`}>
                {title}
              </a>
            ) : (
              <span className="font-medium">{title}</span>
            )}
            {official && (
              <span className="ms-2 inline-block rounded-full border px-2 text-sm text-foreground">
                Official
              </span>
            )}
            <p className="mt-0.5 max-w-prose text-muted-foreground">{use}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
