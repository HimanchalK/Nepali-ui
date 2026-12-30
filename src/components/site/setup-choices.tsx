import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { SetupLink } from "@/components/site/setup"
import { cn } from "@/lib/utils"

const card = "rounded-xl border bg-card px-5 pt-4 pb-4"
const whole =
  "press group flex flex-col outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"

const GUIDES = [
  ["Laravel", "/docs/laravel"],
  ["Vue", "/docs/vue"],
  ["HTML and PHP", "/docs/html"],
  ["React", "/docs/react"],
]

function Title({ children }: { children: string }) {
  return (
    <span className="flex items-center justify-between gap-3 text-lg leading-snug font-semibold">
      {children}
      <ArrowRightIcon
        aria-hidden
        className="size-4.5 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </span>
  )
}

function About({ children }: { children: string }) {
  return (
    <span className="mt-1 block leading-snug text-pretty text-muted-foreground">
      {children}
    </span>
  )
}

function Command({ children }: { children: string }) {
  return (
    <code translate="no" className="mt-auto pt-3 font-mono text-[0.8125rem] text-primary">
      {children}
    </code>
  )
}

/** The three ways to use the library. */
export function SetupChoices({ className }: { className?: string }) {
  return (
    <ul className={cn("grid gap-3", className)}>
      <li className="grid">
        <SetupLink setup="react" href="/docs#install" className={cn(card, whole)}>
          <Title>React with shadcn/ui</Title>
          <About>Copies the source into your project. Change anything you like.</About>
          <Command>npx shadcn add</Command>
        </SetupLink>
      </li>
      <li className={cn(card, "flex flex-col")}>
        <span className="text-lg leading-snug font-semibold">Laravel, Vue, PHP or HTML</span>
        <About>Nearly all of the same fields, as HTML tags from npm. Choose your guide:</About>
        <span className="mt-auto flex flex-wrap gap-2 pt-3">
          {GUIDES.map(([name, href]) => (
            <SetupLink
              key={href}
              setup="tag"
              href={href}
              className="press inline-flex h-9 items-center rounded-lg border px-3 text-[0.9375rem] font-medium outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:h-11"
            >
              {name}
            </SetupLink>
          ))}
        </span>
      </li>
      <li className="grid">
        <Link href="/docs/npm" className={cn(card, whole)}>
          <Title>Only the functions</Title>
          <About>BS dates, rupees, phone numbers and Preeti, in the browser or on a server.</About>
          <Command>npm install @himanchal/nepali-ui</Command>
        </Link>
      </li>
    </ul>
  )
}
