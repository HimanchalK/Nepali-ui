"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { CheckIcon, CodeXmlIcon, RotateCcwIcon, SquareIcon } from "lucide-react"

import { playForm, tidy, type Stage } from "@/components/home/play-form"
import { useReducedMotion } from "@/components/scenes/use-step"
import { useLanguage } from "@/lib/language"
import type { Sample } from "@/lib/samples"
import { cn } from "@/lib/utils"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAddressSearch } from "@/registry/nepali/ui/nepali-address-search"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import {
  NepaliNameInput,
  type NepaliName,
} from "@/registry/nepali/ui/nepali-name-input"
import { NepaliPostalCodeInput } from "@/registry/nepali/ui/nepali-postal-code-input"

const FormCalendar = dynamic(
  () =>
    import("@/components/home/form-calendar").then(
      (module) => module.FormCalendar
    ),
  // It starts on today, which is only known in the browser.
  { ssr: false, loading: () => <div className="h-[16.25rem]" /> }
)

const loadReceipt = () => import("@/components/home/form-receipt")
const FormReceipt = dynamic(
  () => loadReceipt().then((module) => module.FormReceipt),
  { ssr: false }
)

interface Values {
  name: NepaliName
  date: Date | "today" | undefined
  address: NepaliAddress
  amount: number | undefined
}

const label = "mb-2 block text-sm leading-snug font-medium"

const EMPTY: Values = {
  name: { en: "", ne: "" },
  date: undefined,
  address: {},
  amount: undefined,
}
const FILLED: Values = {
  name: { en: "Sita Shrestha", ne: "सीता श्रेष्ठ" },
  date: "today",
  address: { province: 4, district: 38, municipality: 414, ward: 6 },
  amount: 150000,
}

/** What is still to fill in, and where. */
function findMissing({ name, date, address, amount }: Values) {
  const missing: { label: Sample; field: string }[] = []
  if (!name.en.trim() || !name.ne.trim())
    missing.push({
      label: name.en.trim() ? "In Nepali" : "Full name",
      field: `[data-part=name] input[lang=${name.en.trim() ? "ne" : "en"}]`,
    })
  if (!date)
    missing.push({
      label: "Joined on",
      field: "[data-part=date] td button[tabindex='0']",
    })
  if (!address.municipality)
    missing.push({ label: "Address", field: "[data-part=address] input" })
  else if (!address.ward)
    missing.push({
      label: "Ward",
      field: "[data-part=places] > * > :last-child select",
    })
  if (!amount)
    missing.push({ label: "Savings", field: "[data-part=amount] input" })
  return missing
}

/**
 * A form of real fields that a pointer fills in once, when it comes into view.
 * It stops, filled in, as soon as someone uses it. With reduced motion it is
 * filled in from the start, and only plays when asked. Sending it, by the film
 * or by hand, prints a receipt in its place, with a way back.
 */
export function SelfFillingForm() {
  const reduced = useReducedMotion()
  const { locale, say } = useLanguage()
  const [values, setValues] = React.useState(FILLED)
  /** By whom it was sent. The receipt is there as long as it is. */
  const [sent, setSent] = React.useState<"film" | "visitor" | false>(false)
  /** Whether it was sent too early. Says what is missing until it is not. */
  const [asked, setAsked] = React.useState(false)
  const missing = asked ? findMissing(values) : []
  const isMissing = (...labels: Sample[]) =>
    missing.some(({ label }) => labels.includes(label)) || undefined
  const [playing, setPlaying] = React.useState(false)
  const running = React.useRef<AbortController | null>(null)
  /** Whoever is here before it starts does not want it to start. */
  const touched = React.useRef(false)

  const back = React.useRef<HTMLButtonElement>(null)

  const root = React.useRef<HTMLDivElement>(null)
  const across = React.useRef<HTMLDivElement>(null)
  const pointer = React.useRef<HTMLDivElement>(null)
  const ripple = React.useRef<HTMLSpanElement>(null)
  const caret = React.useRef<HTMLSpanElement>(null)
  const ruler = React.useRef<HTMLSpanElement>(null)

  const getStage = React.useCallback(
    (): Stage => ({
      root: root.current!,
      across: across.current!,
      pointer: pointer.current!,
      ripple: ripple.current!,
      caret: caret.current!,
      ruler: ruler.current!,
    }),
    []
  )

  const play = React.useCallback(async () => {
    touched.current = true
    const controller = new AbortController()
    running.current = controller
    setPlaying(true)
    loadReceipt()
    try {
      await playForm(getStage(), {
        signal: controller.signal,
        still: reduced,
        empty: () => {
          setSent(false)
          setAsked(false)
          setValues(EMPTY)
        },
      })
    } catch {
      // Stopped, or a field is missing. Either way, show the finished form.
      if (root.current) {
        tidy(getStage())
        setSent(false)
        setAsked(false)
        setValues(FILLED)
      }
    }
    if (running.current === controller) running.current = null
    if (across.current) across.current.style.opacity = "0"
    setPlaying(false)
  }, [getStage, reduced])

  const stop = () => {
    touched.current = true
    running.current?.abort()
  }

  /** Whether the press now going on is the one that stopped it. */
  const interrupted = React.useRef(false)

  /** That press met fields that were still inert. Pass it on. */
  const passOn = (event: React.MouseEvent) => {
    if (!interrupted.current) return
    interrupted.current = false
    const field = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("input, select, button")
    if (!field || !event.currentTarget.contains(field)) return
    field.focus()
    if (field instanceof HTMLButtonElement) field.click()
  }

  React.useEffect(() => {
    if (reduced) return
    let timer: ReturnType<typeof setTimeout>
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer)
        if (!entry.isIntersecting) running.current?.abort()
        else if (!touched.current)
          timer = setTimeout(() => {
            if (!touched.current) play()
          }, 700)
      },
      // On a phone it is below the first screen. Wait until it can be seen.
      { rootMargin: "0px 0px -45% 0px" }
    )
    observer.observe(root.current!)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [reduced, play])

  React.useEffect(() => () => running.current?.abort(), [])

  // Whoever sent it by hand was on a button that is now gone.
  React.useEffect(() => {
    if (sent === "visitor") back.current?.focus({ preventScroll: true })
  }, [sent])

  /** From the receipt to the form, as it was sent. */
  const goBack = () => {
    stop()
    setSent(false)
    // The fields can be reached again once this is drawn.
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>("[data-part=name] input")
        ?.focus({ preventScroll: true })
    )
  }

  const set = (change: Partial<Values>) => {
    setSent(false)
    setValues((before) => ({ ...before, ...change }))
  }

  const Icon = playing ? SquareIcon : RotateCcwIcon

  return (
    <div ref={root} lang={locale} className="self-filling relative">
      {/* The bar the form hangs from, a little wider than the form. */}
      <div
        aria-hidden
        className="draw-line absolute -inset-x-3 -top-2 h-2 bg-brand sm:-inset-x-5"
      />
      <form
        data-follows-language
        aria-labelledby="form-title"
        onSubmit={(event) => {
          event.preventDefault()
          const [first] = findMissing(values)
          setAsked(!!first)
          setSent(first ? false : running.current ? "film" : "visitor")
          if (first)
            root.current?.querySelector<HTMLElement>(first.field)?.focus()
        }}
        className="@container rounded-b-xl border border-t-0 bg-card px-4 pt-3 pb-4 text-card-foreground shadow-[0_1.25rem_3rem_-1rem_rgb(28_59_102/0.25)] sm:px-6 dark:shadow-none"
      >
        <div className="-mr-2 flex items-center justify-between gap-4">
          <h2 id="form-title" className="text-xl font-semibold">
            {say("Membership Form")}
          </h2>
          <button
            type="button"
            onClick={playing ? stop : play}
            lang="en"
            className="press inline-flex h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon aria-hidden className="size-4" />
            <span className="leading-none">
              {playing ? "Stop" : "Play Again"}
            </span>
          </button>
        </div>
        {/* While it plays the fields are inert, so nothing is read out and no
            keyboard opens. The first touch gives them back. */}
        <div className="relative">
          <div
            inert={!!sent}
            data-sent={sent || undefined}
            // It can be seen at once when it comes back, or it could not be focused.
            className="transition-opacity duration-300 ease-out data-sent:invisible data-sent:transition-[opacity,visibility] data-sent:opacity-0 data-sent:delay-300 motion-reduce:transition-none"
            onPointerDownCapture={() => {
              interrupted.current = running.current !== null
              stop()
            }}
            onClick={passOn}
            onFocusCapture={() => {
              touched.current = true
              loadReceipt()
            }}
          >
            <Part id="name" item="name-input" title="Name Input" inert={playing} narrow>
              <NepaliNameInput
                locale={locale}
                labels={{ en: say("Full name"), ne: say("In Nepali") }}
                autoComplete="off"
                aria-invalid={isMissing("Full name", "In Nepali")}
                value={values.name}
                onValueChange={(name) => set({ name })}
                className="min-[22rem]:grid-cols-2"
              />
            </Part>
            <Part id="date" item="calendar" title="Calendar" inert={playing}>
              <div role="group" aria-label={say("Joined on")}>
                <p aria-hidden className="mb-1.5 text-sm font-medium">
                  {say("Joined on")}
                </p>
                <FormCalendar
                  value={values.date}
                  onValueChange={(date) => set({ date })}
                />
              </div>
            </Part>
            {/* The place by its name or by its code. Each fills in the other. */}
            <div className="grid grid-cols-[1.2fr_1fr] gap-x-3 sm:grid-cols-2 sm:gap-x-4">
              <Part
                id="address"
                item="address-picker"
                title="Address Picker"
                inert={playing}
                narrow
              >
                <p aria-hidden className={label}>
                  {say("Address")}
                </p>
                <NepaliAddressSearch
                  locale={locale}
                  value={values.address}
                  onSelect={(address) => set({ address })}
                  // On a phone the list is wider than the field.
                  className="max-sm:[&>.absolute]:right-auto max-sm:[&>.absolute]:w-72"
                />
              </Part>
              <Part
                id="postal"
                item="postal-code-input"
                title="Postal Code Input"
                inert={playing}
                narrow
              >
                <label htmlFor="form-postal-code" className={label}>
                  {say("Postal code")}
                </label>
                <NepaliPostalCodeInput
                  id="form-postal-code"
                  locale={locale}
                  value={values.address}
                  onValueChange={(address) => set({ address })}
                />
              </Part>
            </div>
            <div data-part="places" inert={playing} className="pt-1 pb-1.5">
              <NepaliAddressPicker
                locale={locale}
                aria-label={say("Address")}
                aria-invalid={isMissing("Address")}
                value={values.address}
                onValueChange={(address) => set({ address })}
                className="grid-cols-[1.2fr_1fr] gap-x-3 gap-y-2.5 sm:grid-cols-2 sm:gap-x-4"
              />
            </div>
            <Part
              id="amount"
              item="amount-input"
              title="Amount Input"
              inert={playing}
            >
              <label
                htmlFor="form-amount"
                className={label}
              >
                {say("Savings")}
              </label>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                <NepaliAmountInput
                  id="form-amount"
                  locale={locale}
                  words
                  aria-invalid={isMissing("Savings")}
                  value={values.amount}
                  onValueChange={(amount) => set({ amount })}
                />
                  <button
                    type="submit"
                    className="press inline-flex h-9 min-w-26 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-primary px-4 font-medium text-primary-foreground outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                  >
                    <span
                      key={String(!!sent)}
                      className="inline-flex items-center gap-1.5 transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none starting:translate-y-1 starting:opacity-0"
                    >
                      {sent && <CheckIcon aria-hidden className="size-4" />}
                      <span className="leading-none">
                        {say(sent ? "Sent" : "Send")}
                      </span>
                    </span>
                  </button>
              </div>
            </Part>
          </div>
          {sent && values.date && values.amount && (
            <div className="absolute inset-0 flex flex-col items-center overflow-y-auto rounded-lg bg-tint py-3 transition-opacity sm:px-3 delay-300 duration-200 starting:opacity-0 motion-reduce:transition-none">
              <DocsTag item="receipt" title="Receipt" className="shrink-0 self-end max-sm:mr-2" />
              <div className="my-auto flex w-full flex-col items-center gap-3 pb-6">
                <FormReceipt
                  name={values.name}
                  date={values.date}
                  address={values.address}
                  amount={values.amount}
                />
                <button
                  ref={back}
                  type="button"
                  lang="en"
                  onClick={goBack}
                  className="press inline-flex h-11 shrink-0 cursor-pointer items-center rounded-lg border bg-card px-4 font-medium outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="leading-none">
                    {sent === "film" ? "Try It Yourself" : "Back to the Form"}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
        <p role="alert" className="text-sm leading-snug text-destructive">
          {missing.length > 0 &&
            `${say("Still missing:")} ${missing.map(({ label }) => say(label)).join(", ")}`}
        </p>
        <p role="status" lang="en" className="sr-only">
          {sent && !playing && "This is a demo. Nothing was sent."}
        </p>
      </form>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[60]"
      >
        <span
          ref={ruler}
          className="invisible absolute top-0 left-0 whitespace-pre"
        />
        <span
          ref={caret}
          hidden
          className="form-caret absolute top-0 left-0 -mt-2.5 h-5 w-0.5 bg-primary"
        />
        <div
          ref={across}
          className="absolute top-0 left-0 opacity-0 transition-opacity duration-300 ease-out motion-reduce:transition-none"
        >
          <div ref={pointer}>
            <Pointer />
            <span
              ref={ripple}
              className="absolute -top-5 -left-5 size-10 rounded-full bg-primary opacity-0"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/** An arrow, or a fingertip where there is no mouse. The tip is at 0, 0. */
function Pointer() {
  return (
    <div className="origin-top-left drop-shadow-md pointer-coarse:origin-center">
      <svg
        viewBox="0 0 24 24"
        className="absolute -top-0.5 -left-0.5 size-7 pointer-coarse:hidden"
      >
        <path
          d="M3 2.2 20 11.4l-7.4 2.1L8.9 20.4z"
          strokeWidth={1.8}
          strokeLinejoin="round"
          className="fill-foreground stroke-background"
        />
      </svg>
      <span className="absolute -top-4 -left-4 hidden size-8 rounded-full border-2 border-background bg-foreground/45 pointer-coarse:block" />
    </div>
  )
}

/** One field, with a tag in the corner that leads to its page. */
function Part({
  id,
  item,
  title,
  inert,
  narrow,
  children,
}: {
  id: string
  item: string
  title: string
  inert: boolean
  /** Beside a label in half of the form. On a phone the tag is then only an icon. */
  narrow?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="relative pt-2 pb-1.5">
      <div data-part={id} inert={inert}>
        {children}
      </div>
      <DocsTag
        item={item}
        title={title}
        narrow={narrow}
        className="absolute top-0 right-0"
      />
    </div>
  )
}

/** Leads to the page of a component. */
function DocsTag({
  item,
  title,
  narrow,
  className,
}: {
  item: string
  title: string
  narrow?: boolean
  className?: string
}) {
  return (
    <Link
      href={`/docs/components/${item}`}
      lang="en"
      title={`${title} in the docs`}
      className={cn(
        "group inline-flex h-8 min-w-8 items-center justify-end outline-none",
        className
      )}
    >
      <span className="inline-flex h-5.5 items-center gap-1 rounded-full border bg-muted/50 px-1.5 text-xs leading-none text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary group-focus-visible:ring-2 group-focus-visible:ring-ring">
        <CodeXmlIcon aria-hidden className="size-3.5" />
        <span className={narrow ? "@max-[27rem]:sr-only" : undefined}>
          {title}
        </span>
      </span>
    </Link>
  )
}
