import Link from "next/link"

import { SetupLink } from "@/components/site/setup"
import { SetupMark } from "@/components/site/setup-mark"
import { GUIDES } from "@/lib/setup-script"
import { cn } from "@/lib/utils"

const DOORS = [
  ["react", "React"],
  ["laravel", "Laravel"],
  ["vue", "Vue"],
  ["html", "HTML, PHP"],
] as const

/** One selector. Each part leads to the guide of what someone builds with, and remembers it. */
export function SetupChoices({ className }: { className?: string }) {
  return (
    <div className={cn("max-w-[33rem]", className)}>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border shadow-[0_0.75rem_1.5rem_-1rem_rgb(28_59_102/0.3)] sm:grid-cols-4">
        {DOORS.map(([setup, title]) => (
          <li key={setup} className="grid bg-card">
            <SetupLink
              setup={setup}
              href={GUIDES[setup]}
              className="group flex items-center gap-3 px-4 py-4 font-medium outline-none transition-colors duration-150 hover:bg-accent active:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:flex-col sm:gap-2.5 sm:px-2 sm:py-5"
            >
              <SetupMark
                setup={setup}
                className="size-6 shrink-0 fill-muted-foreground transition-colors duration-150 group-hover:fill-primary sm:size-7"
              />
              <span className="leading-none whitespace-nowrap">{title}</span>
            </SetupLink>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-muted-foreground">
        Only BS to AD or rupees?{" "}
        <Link
          href="/docs/npm"
          className="rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
        >
          Use the functions
        </Link>
      </p>
    </div>
  )
}
