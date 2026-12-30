"use client"

import * as React from "react"

const LINK =
  "block w-fit rounded-sm py-1 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"

/** Links to the headings of a page, with the one being read marked. */
export function TableOfContents({
  headings,
  reportUrl,
}: {
  /** `reactOnly` is not there for those who use the HTML tags. */
  headings: { id: string; title: string; reactOnly?: boolean }[]
  /** Where to say that something on the page is wrong. */
  reportUrl: string
}) {
  const [current, setCurrent] = React.useState(headings[0]?.id)

  React.useEffect(() => {
    // The last heading that has reached the top third of the window. At the
    // end of the page it is the last one, which may never get that high.
    const update = () => {
      const page = document.documentElement
      const atEnd =
        scrollY > 0 && scrollY + innerHeight >= page.scrollHeight - 2
      const reached = headings.filter(({ id }) => {
        const heading = document.getElementById(id)
        // One that is hidden has no place on the page.
        if (!heading?.getClientRects().length) return false
        return atEnd || heading.getBoundingClientRect().top <= innerHeight / 3
      })
      setCurrent((reached.at(-1) ?? headings[0])?.id)
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  }, [headings])

  return (
    <nav
      aria-labelledby="on-this-page"
      className="sticky top-[calc(var(--header)+2.5rem)] hidden max-h-[calc(100svh-var(--header)-3rem)] w-44 shrink-0 self-start overflow-y-auto text-[0.9375rem] leading-snug xl:block"
    >
      <p id="on-this-page" className="mb-1.5 font-medium">
        On this page
      </p>
      <ul className="border-l">
        {headings.map(({ id, title, reactOnly }) => (
          <li key={id} data-for={reactOnly ? "react" : undefined} className="relative">
            <a
              href={`#${id}`}
              aria-current={current === id ? "location" : undefined}
              className="block rounded-sm py-1.5 pl-3 before:absolute before:inset-y-0 before:-left-px before:w-0.5 before:scale-y-0 before:bg-brand before:transition-[scale] before:duration-200 before:ease-out motion-reduce:before:transition-none text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current]:before:scale-y-100 aria-[current]:text-foreground"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-4 space-y-1 text-muted-foreground">
        <a href={reportUrl} className={LINK}>
          Report a mistake
        </a>
        <a
          href="#content"
          // Nothing to go back to at the top. Its place is kept.
          className={`${LINK} transition-[color,opacity,visibility] ${
            current === headings[0]?.id ? "invisible opacity-0" : ""
          }`}
        >
          Back to top
        </a>
      </div>
    </nav>
  )
}
