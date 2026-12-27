"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

/** A link of the header. The one of the part you are in stays lit. */
export function NavLink({
  href,
  className,
  children,
}: {
  href: "/docs" | "/docs/components"
  className?: string
  children: React.ReactNode
}) {
  const path = usePathname()
  const part = path?.startsWith("/docs/components")
    ? "/docs/components"
    : path?.startsWith("/docs")
      ? "/docs"
      : undefined
  return (
    <Link
      href={href}
      aria-current={path === href ? "page" : part === href ? "true" : undefined}
      className={`${className} aria-[current]:bg-card/70 aria-[current]:text-foreground`}
    >
      <span className="leading-none">{children}</span>
    </Link>
  )
}
