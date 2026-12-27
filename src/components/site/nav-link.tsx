"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

/**
 * A link of the header. The one of the part you are in hangs from the line on
 * top, as a letter does.
 */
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
      className={`${className} relative before:absolute before:inset-x-2.5 before:-top-0.5 before:h-1.5 before:origin-top before:scale-y-0 before:rounded-b-sm before:bg-brand before:transition-[scale] before:duration-200 before:ease-out aria-[current]:text-foreground aria-[current]:before:scale-y-100 motion-reduce:before:transition-none`}
    >
      <span className="leading-none">{children}</span>
    </Link>
  )
}
