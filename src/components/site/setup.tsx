"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ChevronDownIcon } from "lucide-react"

import { GUIDES, setSetup, SETUPS, showInAddress, useSetup, type Setup } from "@/lib/setup"
import { cn } from "@/lib/utils"

const ALL = Object.keys(SETUPS) as Setup[]
const isGuide = (path: string) => Object.values(GUIDES).includes(path)

/** The one place to choose, on every page of the docs. */
export function SetupSelect({ className }: { className?: string }) {
  const setup = useSetup()
  const path = usePathname()
  const router = useRouter()
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-sm text-muted-foreground">You build with</span>
      <span className="relative flex h-11 items-center justify-between rounded-lg border border-input bg-card px-3 font-medium text-foreground transition-colors hover:bg-accent has-focus-visible:ring-2 has-focus-visible:ring-ring">
        {/* Written by the stylesheet, so it is right before any script runs. */}
        <span aria-hidden className="truncate">
          <span data-for="none">Choose…</span>
          {ALL.map((name) => (
            <span key={name} data-for={name}>
              {SETUPS[name]}
            </span>
          ))}
        </span>
        <ChevronDownIcon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
        <select
          value={setup ?? ""}
          onChange={(event) => {
            const next = event.target.value as Setup
            setSetup(next)
            // One guide takes the place of the other.
            if (isGuide(path)) router.push(GUIDES[next])
          }}
          className="absolute inset-0 w-full cursor-pointer bg-popover text-base text-popover-foreground opacity-0"
        >
          <option value="" disabled>
            Choose…
          </option>
          {ALL.map((name) => (
            <option key={name} value={name}>
              {SETUPS[name]}
            </option>
          ))}
        </select>
      </span>
    </label>
  )
}

const TABS = ["react", "laravel", "vue", "html"] as const

/** The same choice, above the code it changes. */
export function SetupTabs() {
  const setup = useSetup()
  const name = React.useId()
  return (
    <fieldset className="scroll-fade-x flex overflow-x-auto border-y px-2">
      <legend className="sr-only">You build with</legend>
      {TABS.map((value) => (
        <label
          key={value}
          data-setup-tab={value}
          className="relative flex h-11 cursor-pointer items-center rounded-md px-3 before:absolute before:inset-x-0 before:bottom-0 before:h-0.5 text-[0.9375rem] text-muted-foreground transition-colors hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset"
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={setup === value || (value === "react" && setup === "plain")}
            onChange={() => setSetup(value)}
            className="sr-only"
          />
          <span className="leading-none">{SETUPS[value]}</span>
        </label>
      ))}
    </fieldset>
  )
}

/** Keeps the address of a component up to date with the choice. */
export function SetupInAddress() {
  const path = usePathname()
  const setup = useSetup()
  React.useEffect(() => showInAddress(path), [path, setup])
  return null
}

/** On a guide: it is what is built with, however someone came here. */
export function SetupIs({ setup }: { setup: Setup }) {
  React.useEffect(() => setSetup(setup, { keep: false }), [setup])
  return null
}

/** A link that also chooses the setup, so that the next page fits. */
export function SetupLink({
  setup,
  ...props
}: { setup?: Setup } & React.ComponentProps<typeof Link>) {
  return <Link {...props} onClick={() => setup && setSetup(setup)} />
}

/** To the first page of the docs, which is the guide for what was chosen. */
export function GuideLink(props: Omit<React.ComponentProps<typeof Link>, "href">) {
  return <Link {...props} href={GUIDES[useSetup() ?? "react"]} />
}

/** Shows the React version for once, from a page that has no other. */
export function ShowReact({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => setSetup("react", { keep: false })}
      className="cursor-pointer rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  )
}
