"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

/** A part of a page that opens on a click, or when a link leads to it. */
export function Fold({
  id,
  title,
  open = false,
  children,
}: {
  /** Makes it a section of the page, with a heading that can be linked to. */
  id?: string
  title: string
  open?: boolean
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDetailsElement>(null)

  React.useEffect(() => {
    if (!id) return
    const show = () => {
      if (location.hash === `#${id}`) ref.current!.open = true
    }
    show()
    addEventListener("hashchange", show)
    return () => removeEventListener("hashchange", show)
  }, [id])

  const Heading = id ? "h2" : "h3"
  return (
    <details ref={ref} open={open} className="group/fold">
      <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between gap-4 rounded-md py-2.5 outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <Heading id={id} className="found text-lg leading-snug font-medium">
          {title}
        </Heading>
        <ChevronRightIcon
          aria-hidden
          className="size-5 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-out group-open/fold:rotate-90 motion-reduce:transition-none"
        />
      </summary>
      <div className="space-y-4 pt-2 pb-8">{children}</div>
    </details>
  )
}

/** Folded parts below one another, with a line between them. */
export function Folds({ children }: { children: React.ReactNode }) {
  return <div className="divide-y border-y">{children}</div>
}
