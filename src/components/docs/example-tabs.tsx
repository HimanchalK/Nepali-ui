"use client"

import * as React from "react"
import { Tabs } from "radix-ui"

import { useTagCode } from "@/components/docs/tag-code"
import { SetupTabs } from "@/components/site/setup"
import { useLanguage } from "@/lib/language"

const TAB =
  "h-11 w-22 cursor-pointer text-[0.9375rem] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:font-medium data-[state=active]:text-foreground"

const STAGE =
  "squared flex min-h-36 items-center justify-center p-5 outline-none sm:p-8 [&_[data-slot=input-group]]:bg-card dark:[&_[data-slot=input]]:bg-card [&_[data-slot=input]]:bg-card [&_[data-slot=native-select]]:bg-card"

/**
 * Radix moves the focus itself, which on the first click of a page looks like
 * the keyboard to the browser. Say that it was a mouse, so no ring is drawn.
 */
const focusByMouse = (event: React.MouseEvent<HTMLElement>) =>
  event.currentTarget.focus({ focusVisible: false } as FocusOptions)

/**
 * `children` run on the first tab. They stay mounted, and keep their state.
 * Nothing is clipped, so that a list can hang over the edge.
 */
export function ExampleTabs({
  code,
  fixed,
  children,
}: {
  code: React.ReactNode
  /** It stays in Nepali, whatever is chosen at the top of the site. */
  fixed: boolean
  children: React.ReactNode
}) {
  const { locale } = useLanguage()
  const tagCode = useTagCode()
  // The page is in English, and the example may not be.
  const lang = fixed ? "ne" : locale

  // The main example of a component: what it does, and its code in every setup.
  if (tagCode)
    return (
      <div className="rounded-xl border bg-card">
        <div lang={lang} className={`${STAGE} rounded-t-[inherit]`}>
          {children}
        </div>
        <SetupTabs />
        <div className="overflow-hidden rounded-b-[inherit] bg-code">
          <p data-for="none" className="px-4 py-4 text-muted-foreground">
            Choose what you build with to see the code.
          </p>
          <div data-for="react">{code}</div>
          {tagCode}
        </div>
      </div>
    )

  return (
    <Tabs.Root
      defaultValue="preview"
      className="rounded-xl border bg-card"
    >
      <Tabs.List aria-label="Example" className="relative flex border-b px-2 after:absolute after:-bottom-px after:left-2 after:h-0.5 after:w-22 after:bg-brand after:transition-[translate] after:duration-200 after:ease-out motion-reduce:after:transition-none has-[>[data-state=active]:last-child]:after:translate-x-full">
        <Tabs.Trigger value="preview" onMouseDown={focusByMouse} className={TAB}>
          <span className="leading-none">Preview</span>
        </Tabs.Trigger>
        <Tabs.Trigger value="code" onMouseDown={focusByMouse} className={TAB}>
          <span className="leading-none">Code</span>
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content
        value="preview"
        forceMount
        lang={lang}
        tabIndex={-1}
        className={`${STAGE} rounded-b-[inherit] data-[state=inactive]:hidden`}
      >
        {children}
      </Tabs.Content>
      <Tabs.Content
        value="code"
        className="overflow-hidden rounded-b-[inherit] outline-none transition-opacity duration-150 starting:opacity-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {code}
      </Tabs.Content>
    </Tabs.Root>
  )
}
