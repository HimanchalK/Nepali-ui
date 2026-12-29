import { render } from "preact"

import { convertADToBS } from "@/registry/nepali/lib/nepali-date"
import { readDate } from "@/registry/nepali/lib/nepali-relative-time"
import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { toFormValue } from "@/registry/nepali/ui/nepali-picker-parts"

declare const __CSS__: string

const sheet = new CSSStyleSheet()
sheet.replaceSync(__CSS__)

function shadow(host: HTMLElement, options?: Partial<ShadowRootInit>) {
  const root = host.attachShadow({ mode: "open", ...options })
  root.adoptedStyleSheets = [sheet]
  return root
}

/** A form field. The browser sends its value under `name`, as for an input. */
class DatePicker extends HTMLElement {
  static formAssociated = true
  private internals = this.attachInternals()
  private root = shadow(this, { delegatesFocus: true })
  private date?: Date
  private disabled = false
  private version = 0

  connectedCallback() {
    // Moved in the page: keep what was picked.
    if (this.version) this.draw()
    else this.formResetCallback()
  }

  disconnectedCallback() {
    render(null, this.root)
  }

  formDisabledCallback(disabled: boolean) {
    this.disabled = disabled
    this.draw()
  }

  formResetCallback() {
    const given = this.getAttribute("value") ?? ""
    const date = readDate(given)?.local
    // A year the calendar doesn't have counts as unreadable.
    this.date = date && convertADToBS(date) ? date : undefined
    this.version++
    this.draw()
    // Text that is no date is sent as it came, so that the server rejects it.
    this.submit(this.date ? toFormValue(this.date) : given)
  }

  private submit(value: string) {
    this.internals.setFormValue(value)
    const button = this.root.querySelector("button")
    this.internals.setValidity(
      { valueMissing: this.hasAttribute("required") && !value },
      "Please pick a date.",
      button ?? undefined
    )
  }

  private draw() {
    const texts = (nodes: Iterable<Node | null>) =>
      Array.from(nodes, (node) => node?.textContent?.trim())
    const described = this.getAttribute("aria-describedby")?.split(/\s+/) ?? []
    const label = [
      ...texts(this.internals.labels),
      ...texts(described.map((id) => document.getElementById(id))),
    ]
      .filter(Boolean)
      .join(", ")

    render(
      <NepaliDatePicker
        // A new key after a reset starts the picker over.
        key={this.version}
        defaultValue={this.date}
        required={this.hasAttribute("required")}
        disabled={this.disabled}
        aria-label={label || this.getAttribute("aria-label") || undefined}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(date) => {
          this.date = date
          this.submit(toFormValue(date))
        }}
      />,
      this.root
    )
  }
}

/** A link from data may be `javascript:`, which Preact would let through. */
function webLink(href: unknown) {
  if (typeof href !== "string") return undefined
  try {
    const { protocol } = new URL(href, location.href)
    return protocol === "http:" || protocol === "https:" ? href : undefined
  } catch {
    return undefined
  }
}

/** Reads the `events` attribute, keeping only the fields the calendar knows. */
function readEvents(json: string | null): NepaliEvent[] {
  try {
    const data: unknown = JSON.parse(json ?? "[]")
    if (data === null || typeof data !== "object") throw new Error("not a list")
    // A filtered Laravel Collection keeps its keys, and arrives as an object.
    return Object.values(data)
      .filter((event) => event !== null && typeof event === "object")
      .map((event, i) => ({
        id: String(event.id ?? `row-${i}`),
        title: String(event.title ?? ""),
        from: event.from,
        to: event.to || undefined,
        description: event.description ? String(event.description) : undefined,
        color: typeof event.color === "string" ? event.color : undefined,
        holiday: Boolean(event.holiday),
        href: webLink(event.href),
      }))
  } catch (error) {
    console.error("nui-event-calendar: bad `events` JSON.", error)
    return []
  }
}

class EventCalendar extends HTMLElement {
  private root = shadow(this)

  connectedCallback() {
    render(
      <NepaliEventCalendar events={readEvents(this.getAttribute("events"))} />,
      this.root
    )
  }

  disconnectedCallback() {
    render(null, this.root)
  }
}

// The script may be on a page twice.
if (!customElements.get("nui-date-picker")) {
  customElements.define("nui-date-picker", DatePicker)
  customElements.define("nui-event-calendar", EventCalendar)
}
