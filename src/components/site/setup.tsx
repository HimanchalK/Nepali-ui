"use client"

import * as React from "react"
import Link from "next/link"

import { setSetup, useSetup } from "@/lib/setup"
import type { Setup } from "@/lib/setup-script"
import { cn } from "@/lib/utils"

/**
 * shadcn/ui or an HTML tag, for every page of the site. The stylesheet marks
 * the chosen one, so it is right before any script runs.
 */
export function SetupSwitch() {
  const setup = useSetup()
  const name = React.useId()
  return (
    <fieldset>
      <legend className="sr-only">How you use it</legend>
      <div className="relative inline-flex rounded-lg border bg-code p-1 before:absolute before:inset-y-1 before:left-1 before:w-20 before:rounded-md before:bg-primary before:transition-[translate] before:duration-200 before:ease-out motion-reduce:before:transition-none in-data-[setup=tag]:before:translate-x-full">
        {(
          [
            ["react", "shadcn"],
            ["tag", "HTML"],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={cn(
              "relative flex h-9 w-20 cursor-pointer items-center justify-center rounded-md text-[0.9375rem] transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
              // The chosen one keeps its colour under the pointer.
              value === "react"
                ? "text-primary-foreground in-data-[setup=tag]:text-muted-foreground in-data-[setup=tag]:hover:text-foreground"
                : "text-muted-foreground hover:text-foreground in-data-[setup=tag]:text-primary-foreground in-data-[setup=tag]:hover:text-primary-foreground"
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={setup === value}
              onChange={() => setSetup(value)}
              className="sr-only"
            />
            <span className="leading-tight">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** A link that also chooses the setup, so that the next page fits. */
export function SetupLink({
  setup,
  ...props
}: { setup?: Setup } & React.ComponentProps<typeof Link>) {
  return <Link {...props} onClick={() => setup && setSetup(setup)} />
}

/** Goes back to the React component, from a page that shows the tag. */
export function ShowReact({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => setSetup("react")}
      className="cursor-pointer rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </button>
  )
}
