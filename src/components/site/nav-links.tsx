"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { GUIDES, useSetup } from "@/lib/setup"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/docs", title: "Docs" },
  { href: "/docs/components", title: "Components" },
] as const

/**
 * The parts of the site, in the header. The mark of the one you are in hangs
 * from the top edge. It moves as soon as you click, and not when the page is
 * there.
 */
export function NavLinks({ className }: { className?: string }) {
  const path = usePathname()
  const [seen, setSeen] = React.useState(path)
  const [clicked, setClicked] = React.useState<string>()
  // Once the address changes, that is what counts again.
  if (path !== seen) {
    setSeen(path)
    setClicked(undefined)
  }
  const guide = GUIDES[useSetup() ?? "react"]
  const at = clicked ?? path
  const part = at?.startsWith("/docs/components")
    ? "/docs/components"
    : at?.startsWith("/docs")
      ? "/docs"
      : undefined
  return LINKS.map(({ href, title }) => (
    <Link
      key={href}
      href={href === "/docs" ? guide : href}
      onNavigate={() => setClicked(href)}
      aria-current={path === href ? "page" : part === href ? "true" : undefined}
      data-lit={part === href || undefined}
      className={cn(
        className,
        "relative duration-100 before:absolute before:inset-x-2.5 before:-top-2.5 before:h-1.5 before:origin-top before:scale-y-0 before:rounded-b-sm before:bg-brand before:transition-[scale] before:duration-100 before:ease-out data-lit:text-foreground data-lit:before:scale-y-100 motion-reduce:before:transition-none"
      )}
    >
      <span className="leading-none">{title}</span>
    </Link>
  ))
}
