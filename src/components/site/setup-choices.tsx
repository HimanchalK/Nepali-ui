import { ArrowRightIcon } from "lucide-react"

import { SetupLink } from "@/components/site/setup"
import { cn } from "@/lib/utils"

const CHOICES = [
  {
    setup: "react",
    href: "/docs#install",
    title: "React with shadcn/ui",
    command: "npx shadcn add",
    text: "Copies the source into your project. Change anything you like.",
  },
  {
    setup: "tag",
    href: "/docs/html",
    title: "Laravel, Vue, PHP or HTML",
    command: "npm install @himanchal/nepali-ui",
    text: "The same fields as HTML tags. Updates come with the package.",
  },
  {
    setup: undefined,
    href: "/docs/npm",
    title: "Only the functions",
    command: "npm install @himanchal/nepali-ui",
    text: "BS dates, rupees, phone numbers and Preeti, in the browser or on a server.",
  },
] as const

/** The three ways to use the library. */
export function SetupChoices({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      {CHOICES.map(({ setup, href, title, command, text }) => (
        <li key={title} className="grid">
          <SetupLink
            setup={setup}
            href={href}
            className="press group flex flex-col rounded-xl border bg-card px-5 pt-4 pb-4 outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex items-center justify-between gap-3 text-lg leading-snug font-semibold">
              {title}
              <ArrowRightIcon
                aria-hidden
                className="size-4.5 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </span>
            <span className="mt-1 leading-snug text-pretty text-muted-foreground">
              {text}
            </span>
            <code
              translate="no"
              className="mt-auto pt-3 font-mono text-[0.8125rem] text-primary"
            >
              {command}
            </code>
          </SetupLink>
        </li>
      ))}
    </ul>
  )
}
