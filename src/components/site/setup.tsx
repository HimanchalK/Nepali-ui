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
      <div className="inline-flex max-w-full rounded-lg border bg-code p-1">
        {(
          [
            ["react", "React with shadcn/ui"],
            ["tag", "HTML tag"],
          ] as const
        ).map(([value, label]) => (
          <label
            key={value}
            className={cn(
              "flex min-h-9 cursor-pointer items-center rounded-md px-3 text-[0.9375rem] transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
              value === "react"
                ? "bg-primary text-primary-foreground in-data-[setup=tag]:bg-transparent in-data-[setup=tag]:text-muted-foreground in-data-[setup=tag]:hover:text-foreground"
                : "text-muted-foreground hover:text-foreground in-data-[setup=tag]:bg-primary in-data-[setup=tag]:text-primary-foreground"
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
