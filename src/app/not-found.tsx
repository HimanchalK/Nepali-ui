import type { Metadata } from "next"
import Link from "next/link"

import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { START_HERE } from "@/lib/docs"

export const metadata: Metadata = {
  title: "Page Not Found",
  alternates: { canonical: null },
}

const link =
  "press inline-flex h-12 items-center rounded-lg px-5 font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/** Part of every page's download, so keep it to plain links. */
export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <Header />
      <main id="content" tabIndex={-1} className="sky flex-1 outline-none">
        <div className="settle mx-auto w-full max-w-6xl px-5 pt-14 pb-24 sm:px-8 sm:pt-24">
          <p
            aria-hidden
            lang="ne"
            className="text-8xl leading-none font-semibold text-primary sm:text-9xl"
          >
            ४०४
          </p>
          <h1 className="mt-4 text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
            There Is No Such Page
          </h1>
          <p className="mt-3 max-w-prose text-lg leading-normal text-muted-foreground">
            Asar 2083 does have a day 32, but nothing is at this address. It may
            have moved, or the link may have a typing mistake.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/docs/components"
              className={`${link} bg-primary text-primary-foreground hover:bg-primary/90`}
            >
              <span className="leading-none">Browse Components</span>
            </Link>
            <Link
              href="/"
              className={`${link} border-[1.5px] border-foreground hover:bg-card/70`}
            >
              <span className="leading-none">Go to the Home Page</span>
            </Link>
          </div>
          <p className="mt-10 text-muted-foreground">
            Most people look for{" "}
            {START_HERE.map((page, i) => (
              <span key={page.href}>
                {i > 0 && (i === START_HERE.length - 1 ? " or " : ", ")}
                <Link
                  href={page.href}
                  className="rounded-sm text-foreground underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {page.title}
                </Link>
              </span>
            ))}
            .
          </p>
        </div>
      </main>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Footer />
      </div>
    </div>
  )
}
