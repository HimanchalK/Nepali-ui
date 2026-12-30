"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRightIcon } from "lucide-react"

import { GuideLink, SetupInAddress, SetupSelect } from "@/components/site/setup"
import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar"
import { DOCS, isReactOnly, MENU_END, MENU_TOP, type DocsEntry } from "@/lib/docs"

const GROUPS = DOCS.filter(({ inMenu }) => inMenu)
const GUIDES = DOCS.find(({ title }) => title === "Guides")!.pages.map(({ href }) => href)

/** The link of the menu that a page without its own belongs to. */
const parentOf = (path: string) =>
  GUIDES.includes(path) ? "/docs" : path.endsWith("-functions") ? "/docs/npm" : path

export function DocsSidebar() {
  return (
    <Sidebar className="top-(--header) h-[calc(100svh-var(--header))]!">
      <SetupInAddress />
      <SetupSelect className="border-b px-4 pt-3 pb-4 max-md:hidden" />
      <SidebarContent className="scroll-fade-y py-3">
        <DocsNav />
      </SidebarContent>
    </Sidebar>
  )
}

/** On a phone this is only there while the menu is open. */
function DocsNav() {
  const path = usePathname()
  const { setOpenMobile } = useSidebar()
  const navRef = React.useRef<HTMLElement>(null)
  const close = () => setOpenMobile(false)

  // Brings the current page into view, unless it can be seen already.
  React.useEffect(() => {
    const list = navRef.current?.parentElement
    const link = navRef.current?.querySelector("[aria-current]")
    if (!list || !link) return
    const { top, bottom, height } = list.getBoundingClientRect()
    const at = link.getBoundingClientRect()
    if (at.top < top || at.bottom > bottom) {
      list.scrollTop += at.top - top - (height - at.height) / 2
    }
  }, [path])

  const links = (pages: DocsEntry[]) => (
    <ul>
      {pages.map((page) => (
        <DocsLink key={page.href} page={page} path={path} onClick={close} />
      ))}
    </ul>
  )
  return (
    <nav ref={navRef} aria-label="Docs" className="space-y-3 px-2">
      {links(MENU_TOP)}
      <div className="border-y py-3">
        {GROUPS.map((group) => (
          <DocsNavGroup key={group.title} group={group} path={path}>
            {links(group.pages)}
          </DocsNavGroup>
        ))}
      </div>
      {links(MENU_END)}
    </nav>
  )
}

function DocsLink({
  page,
  path,
  onClick,
}: {
  page: DocsEntry
  path: string
  onClick: () => void
}) {
  const { href, title } = page
  const isHere = path === href
  const props = {
    className: "docs-link",
    onClick,
    "aria-current": isHere ? ("page" as const) : parentOf(path) === href ? ("true" as const) : undefined,
    children: title,
  }
  return (
    // Nobody should be on a page that their menu lacks.
    <li data-for={isReactOnly(page) && !isHere ? "react none" : undefined}>
      {href === "/docs" ? <GuideLink {...props} /> : <Link href={href} {...props} />}
    </li>
  )
}

/** Closed, unless it has the page that is being read. The first one is open to begin with. */
function DocsNavGroup({
  group,
  path,
  children,
}: {
  group: (typeof DOCS)[number]
  path: string
  children: React.ReactNode
}) {
  const id = React.useId()
  const [chosen, setChosen] = React.useState<boolean>()
  const has = ({ pages }: typeof group) => pages.some(({ href }) => href === path)
  const open = chosen ?? (has(group) || (group === GROUPS[0] && !GROUPS.some(has)))
  return (
    <div data-for={group.pages.every(isReactOnly) && !has(group) ? "react none" : undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setChosen(!open)}
        className="docs-link w-full cursor-pointer justify-between font-medium text-foreground"
      >
        {group.title}
        <ChevronRightIcon
          aria-hidden
          className={`size-4 text-muted-foreground transition-[rotate] duration-200 ease-out motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
        />
      </button>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  )
}
