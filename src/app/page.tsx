import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Comparison } from "@/components/home/comparison"
import { SelfFillingForm } from "@/components/home/self-filling-form"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { InstallCommand } from "@/components/site/install-command"
import { PageSample } from "@/components/site/sample"
import { SetupLink } from "@/components/site/setup"
import { SetupChoices } from "@/components/site/setup-choices"
import { HomeData } from "@/components/site/structured-data"
import { START_HERE } from "@/lib/docs"

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8"

const button =
  "press group inline-flex h-12 items-center rounded-lg px-4 font-medium sm:px-5 sm:text-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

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
              <h1 className="text-[2.6rem] leading-[1.06] font-semibold tracking-tight sm:text-6xl">
                React Components for Nepal
              </h1>
              <p className="mt-4 max-w-[33rem] text-lg leading-normal text-muted-foreground sm:text-xl sm:leading-normal">
                Bikram Sambat dates, Nepali typing, addresses down to the ward,
                lakh and crore.
              </p>
              <p className="mt-3 text-lg text-muted-foreground">
                Also for{" "}
                <SetupLink setup="tag" href="/docs/laravel" className={`${textLink} text-foreground`}>
                  Laravel
                </SetupLink>
                ,{" "}
                <SetupLink setup="tag" href="/docs/vue" className={`${textLink} text-foreground`}>
                  Vue
                </SetupLink>{" "}
                and{" "}
                <SetupLink setup="tag" href="/docs/html" className={`${textLink} text-foreground`}>
                  plain HTML
                </SetupLink>
                .
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/docs/components"
                  className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  <span className="leading-none">Browse Components</span>
                  <ArrowRightIcon
                    aria-hidden
                    className="ml-2 size-4.5 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
                <Link
                  href="/docs"
                  className={`${button} border-[1.5px] border-foreground hover:bg-card/70`}
                >
                  <span className="leading-none">Read the Docs</span>
                </Link>
              </div>
              <div className="mt-7 max-w-[33rem]">
                <InstallCommand item="nepali-date-picker" />
              </div>
            </div>
            <SelfFillingForm />
          </div>
        </div>

        <section aria-labelledby="setup" className={`reveal ${wrap} pt-12 sm:pt-16`}>
          <SectionHeading id="setup" title="Use It Your Way" />
          <SetupChoices className="mt-6 md:grid-cols-3" />
        </section>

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
