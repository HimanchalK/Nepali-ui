import { render } from "preact"

import { readDate } from "@/registry/nepali/lib/nepali-relative-time"
import { convertADToBS, toDateText } from "@/registry/nepali/lib/nepali-date"
import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

import { Field, shadow } from "./field"

/** "2026-12-29" for a date or a moment in text, or undefined. */
function dayOf(text: string) {
  const date = readDate(text)?.local
  // A year the calendar doesn't have counts as unreadable.
  return date && convertADToBS(date) ? date : undefined
}

class DatePicker extends Field {
  protected read(text: string) {
    return toDateText(dayOf(text)) ?? text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliDatePicker
        value={dayOf(value)}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-label={label}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(_, text) => this.picked(text ?? "")}
      />
    )
  }

  protected problem(value: string) {
    if (!this.required || value) return undefined
    const message = this.locale === "ne" ? "मिति छान्नुहोस्" : "Please pick a date."
    return { flags: { valueMissing: true }, message }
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
function define(name: string, tag: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, tag)
}

define("nui-date-picker", DatePicker)
define("nui-event-calendar", EventCalendar)
