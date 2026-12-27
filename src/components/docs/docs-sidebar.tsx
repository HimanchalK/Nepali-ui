"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { NewTag } from "@/components/site/new-tag"
import { DOCS } from "@/lib/docs"

export function DocsSidebar() {
  return (
    <Sidebar className="top-(--header) h-[calc(100svh-var(--header))]!">
      <SidebarContent className="scroll-fade-y py-3">
        <DocsNav />
      </SidebarContent>
    </Sidebar>
  )
}

/** On a phone this is only there while the menu is open. */
function DocsNav() {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()
  const navRef = React.useRef<HTMLElement>(null)

  // Brings the current page into view, unless it can be seen already.
  React.useEffect(() => {
    const list = navRef.current?.parentElement
    const link = navRef.current?.querySelector("[aria-current=page]")
    if (!list || !link) return
    const { top, bottom, height } = list.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.top < top || at.bottom > bottom) {
      list.scrollTop += at.top - top - (height - at.height) / 2
    }
  }, [pathname])

  return (
    <nav ref={navRef} aria-label="Docs">
      {DOCS.map((group) => (
        <SidebarGroup key={group.title}>
          <SidebarGroupLabel className="text-sm text-muted-foreground">
            {group.title}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {group.pages.map(({ href, title, isNew }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === href}
                    className="relative h-9 text-[0.9375rem] before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:scale-y-0 before:rounded-r-full before:bg-brand before:transition-[scale] before:duration-200 before:ease-out data-[active=true]:before:scale-y-100 motion-reduce:before:transition-none max-md:h-11"
                  >
                    <Link
                      href={href}
                      aria-current={pathname === href ? "page" : undefined}
                      onClick={() => setOpenMobile(false)}
                    >
                      <span>{title}</span>
                      {isNew && <NewTag className="ml-auto" />}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </nav>
  )
}
