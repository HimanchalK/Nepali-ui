import { render } from "preact"

import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

import { BaseElement, define, localeOf, shadow, upgrade } from "../field"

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

/** Keeps only the fields the calendar knows, and only web links. */
function cleanEvents(data: unknown): NepaliEvent[] {
  if (data === null || data === undefined) return []
  if (typeof data !== "object") throw new Error("not a list")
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
}

/** The events come as the `events` property, or as JSON in the attribute. */
class EventCalendar extends BaseElement {
  static observedAttributes = ["events", "locale"]
  private root = shadow(this)
  private data: unknown = []

  get events() {
    return this.data
  }
  set events(events: unknown) {
    this.data = events
    this.draw()
  }

  connectedCallback() {
    upgrade(this, ["events"])
    this.draw()
  }

  disconnectedCallback() {
    queueMicrotask(() => {
      if (!this.isConnected) render(null, this.root)
    })
  }

  attributeChangedCallback(name: string, _: string | null, value: string | null) {
    if (name === "events") {
      try {
        this.data = JSON.parse(value ?? "[]")
      } catch (error) {
        this.data = []
        console.error("nui-event-calendar: bad `events` JSON.", error)
      }
    }
    this.draw()
  }

  private draw() {
    if (!this.isConnected) return
    let events: NepaliEvent[] = []
    try {
      events = cleanEvents(this.data)
    } catch (error) {
      console.error("nui-event-calendar: `events` is not a list.", error)
    }
    render(<NepaliEventCalendar events={events} locale={localeOf(this)} />, this.root)
  }
}

define("nui-event-calendar", EventCalendar)
