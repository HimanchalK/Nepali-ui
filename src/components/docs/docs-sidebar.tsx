"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRightIcon } from "lucide-react"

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

/** How to begin, and with what. Open together until a component is chosen. */
const [START, SETUPS] = DOCS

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
        <DocsNavGroup
          key={group.title}
          group={group}
          pathname={pathname}
          onChoose={() => setOpenMobile(false)}
        />
      ))}
    </nav>
  )
}

/** Closed, unless it has the page that is being read or tells how to begin. */
function DocsNavGroup({
  group,
  pathname,
  onChoose,
}: {
  group: (typeof DOCS)[number]
  pathname: string
  onChoose: () => void
}) {
  const id = React.useId()
  const [chosen, setChosen] = React.useState<boolean>()
  const has = ({ pages }: typeof group) =>
    pages.some(({ href }) => href === pathname)
  const open =
    chosen ??
    (has(group) || group === START || (group === SETUPS && has(START)))
  return (
    <SidebarGroup className="py-0.5">
      <SidebarGroupLabel asChild className="h-9 text-[0.9375rem] font-medium text-foreground max-md:h-11">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setChosen(!open)}
          className="w-full cursor-pointer justify-between hover:bg-sidebar-accent"
        >
          <span>{group.title}</span>
          {group === SETUPS && <NewTag className="mr-auto ml-2" />}
          <ChevronRightIcon
            aria-hidden
            className={`text-muted-foreground transition-[rotate] duration-200 ease-out motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
          />
        </button>
      </SidebarGroupLabel>
      <SidebarGroupContent id={id} hidden={!open}>
        <SidebarMenu>
          {group.pages.map(({ href, title }) => (
            <SidebarMenuItem key={href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === href}
                className="relative h-9 text-[0.9375rem] before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:scale-y-0 before:rounded-r-full before:bg-brand before:transition-[scale] before:duration-200 before:ease-out data-[active=true]:before:scale-y-100 motion-reduce:before:transition-none max-md:h-11"
              >
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  onClick={onChoose}
                >
                  <span>{title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
