import Link from "next/link"

import { Comparison } from "@/components/home/comparison"
import { SelfFillingForm } from "@/components/home/self-filling-form"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { PageSample } from "@/components/site/sample"
import { SetupChoices } from "@/components/site/setup-choices"
import { HomeData } from "@/components/site/structured-data"
import { START_HERE } from "@/lib/docs"
import { NAMESPACE, NPM_URL, PACKAGE } from "@/lib/site"

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8"

const textLink =
  "rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"

function SectionHeading({ id, title }: { id: string; title: string }) {
  return (
    <h2
      id={id}
      className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
    >
      {title}
    </h2>
  )
}

export default function HomePage() {
  return (
    <>
      <HomeData />
      <Header />
      <main id="content" tabIndex={-1} className="outline-none">
        <div className="sky">
          <div
            className={`${wrap} grid items-center gap-x-16 gap-y-12 pt-10 pb-16 sm:pt-12 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]`}
          >
            <div className="settle">
              <h1 className="text-[2.6rem] leading-[1.06] font-semibold tracking-tight text-balance sm:text-6xl">
                Form Fields and Dates for Nepal
              </h1>
              <p className="mt-4 max-w-[33rem] text-lg leading-normal text-muted-foreground sm:text-xl sm:leading-normal">
                Bikram Sambat dates, Nepali typing, addresses down to the ward,
                lakh and crore.
              </p>
              <h2 id="setup" className="mt-8 mb-3 text-lg font-medium">
                What Do You Build With?
              </h2>
              <SetupChoices />
              <p className="mt-2 text-muted-foreground">
                Not a developer?{" "}
                <Link href="/docs/components/date-converter" className={`${textLink} text-foreground`}>
                  Convert a date
                </Link>
              </p>
              <p className="mt-2 flex max-w-[33rem] flex-wrap gap-x-6 text-muted-foreground">
                <span>
                  On npm:{" "}
                  <a href={NPM_URL} translate="no" className={`${textLink} font-mono text-[0.875rem] text-foreground`}>
                    {PACKAGE}
                  </a>
                </span>
                <span>
                  On shadcn:{" "}
                  <span translate="no" className="font-mono text-[0.875rem] text-foreground">
                    {NAMESPACE}
                  </span>
                </span>
              </p>
            </div>
            <SelfFillingForm />
          </div>
        </div>

        <section aria-labelledby="compare" className={`reveal ${wrap} pt-20 sm:pt-28`}>
          <SectionHeading id="compare" title="What a Normal Input Gets Wrong" />
          <div className="mt-6">
            <Comparison />
          </div>
        </section>

        <section aria-labelledby="start" className={`reveal ${wrap} pt-20 pb-20 sm:pt-28 sm:pb-24`}>
          <SectionHeading id="start" title="Start with These Four" />
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {START_HERE.map((page) => (
              <li key={page.href} className="grid">
                <Link
                  href={page.href}
                  className="press flex flex-col rounded-xl border bg-card px-5 pt-4 pb-4 outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    aria-hidden
                    lang="ne"
                    className="text-2xl leading-snug whitespace-nowrap text-primary"
                  >
                    <PageSample page={page} />
                  </span>
                  <span className="mt-1 text-lg font-semibold">{page.title}</span>
                  <span className="mt-0.5 leading-snug text-pretty text-muted-foreground">
                    {page.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/docs/components" className={`${textLink} text-lg font-medium`}>
              See all components
            </Link>
          </p>
          <p className="mt-10 max-w-prose text-muted-foreground">
            BS dates up to 2083 and all 753 local levels were compared with
            published sources. Later years are worked out ahead, until their
            official calendar is out.{" "}
            <Link href="/docs/sources" className={`${textLink} text-foreground`}>
              See which ones
            </Link>
            .
          </p>
        </section>
      </main>
      <div className={wrap}>
        <Footer />
      </div>
    </>
  )
}
