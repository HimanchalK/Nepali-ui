import Link from "next/link"

import { SetupLink } from "@/components/site/setup"
import { GUIDES, type Setup } from "@/lib/setup-script"
import { cn } from "@/lib/utils"

const door =
  "press flex min-h-13 flex-col justify-center rounded-lg border-[1.5px] border-foreground bg-card px-4 py-2.5 text-lg leading-snug font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const DOORS: [Setup, string][] = [
  ["react", "React"],
  ["laravel", "Laravel"],
  ["vue", "Vue"],
  ["html", "HTML or PHP"],
]

/** Each leads to the guide of what someone builds with, and remembers it. */
export function SetupChoices({ className }: { className?: string }) {
  return (
    <ul className={cn("grid max-w-[33rem] grid-cols-2 gap-2.5", className)}>
      {DOORS.map(([setup, title]) => (
        <li key={setup} className="grid">
          <SetupLink setup={setup} href={GUIDES[setup]} className={door}>
            {title}
          </SetupLink>
        </li>
      ))}
      <li className="col-span-2 grid">
        <Link href="/docs/npm" className={door}>
          Only the Functions
          <span className="text-base leading-snug font-normal text-muted-foreground">
            BS to AD, rupees and phone numbers, in any JavaScript
          </span>
        </Link>
      </li>
    </ul>
  )
}
