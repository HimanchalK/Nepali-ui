"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { SetupMark } from "@/components/site/setup-mark"
import { GUIDES, setSetup, SETUPS, showInAddress, useSetup, type Setup } from "@/lib/setup"

const NAMES = ["react", "laravel", "vue", "html"] as const
const isGuide = (path: string) => Object.values(GUIDES).includes(path)

/** Chooses, and on a guide opens the other one in its place. */
function useChoose() {
  const path = usePathname()
  const router = useRouter()
  return (setup: Setup) => {
    setSetup(setup)
    if (isGuide(path)) router.push(GUIDES[setup])
  }
}

/** The names, of which one is chosen. The stylesheet marks it before any script runs. */
function SetupRadios({ children }: { children: (name: (typeof NAMES)[number]) => React.ReactNode }) {
  const setup = useSetup()
  const choose = useChoose()
  const group = React.useId()
  return NAMES.map((name) => (
    <label
      key={name}
      data-setup-tab={name}
      className="relative flex cursor-pointer items-center justify-center text-muted-foreground transition-colors duration-150 before:absolute before:inset-x-0 before:bottom-0 before:h-0.5 hover:text-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset"
    >
      <input
        type="radio"
        name={group}
        value={name}
        checked={setup === name || (name === "react" && setup === "plain")}
        onChange={() => choose(name)}
        className="sr-only"
      />
      {children(name)}
    </label>
  ))
}

const textButton =
  "cursor-pointer rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:py-1.5"

/** The one place to choose, on every page of the docs. A small copy of the selector on the home page. */
export function SetupPicker({ className }: { className?: string }) {
  const choose = useChoose()
  return (
    <div className={className}>
      <fieldset>
        <legend className="mb-2 text-sm text-muted-foreground max-md:sr-only">You build with</legend>
        <div className="grid grid-cols-4 gap-px overflow-hidden rounded-lg border bg-border *:bg-card *:hover:bg-accent *:max-md:h-11 *:md:py-2.5">
          <SetupRadios>
            {(name) => (
              <span className="flex items-center gap-1.5 text-[0.8125rem] leading-none md:flex-col md:gap-2">
                <SetupMark setup={name} className="size-4 fill-current md:size-5" />
                {SETUPS[name]}
              </span>
            )}
          </SetupRadios>
        </div>
      </fieldset>
      {/* React has two ways, and the second is for few. */}
      <p data-for="react" className="mt-2 text-sm text-muted-foreground max-md:hidden">
        With shadcn/ui.{" "}
        <button type="button" onClick={() => choose("plain")} className={textButton}>
          I don’t use it
        </button>
      </p>
      <p data-for="plain" className="mt-2 text-sm text-muted-foreground">
        Without shadcn/ui.{" "}
        <button type="button" onClick={() => choose("react")} className={textButton}>
          I use it
        </button>
      </p>
    </div>
  )
}

/** The same choice, above the code it changes. */
export function SetupTabs() {
  return (
    <fieldset className="scroll-fade-x flex overflow-x-auto border-y px-2 *:h-11 *:rounded-md *:px-3">
      <legend className="sr-only">You build with</legend>
      <SetupRadios>
        {(name) => <span className="text-[0.9375rem] leading-none">{SETUPS[name]}</span>}
      </SetupRadios>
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
      className={textButton}
    >
      {children}
    </button>
  )
}
