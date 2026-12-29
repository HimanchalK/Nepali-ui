import { render } from "preact"

import { readDate } from "@/registry/nepali/lib/nepali-relative-time"
import { convertADToBS, formatBSDate, toDateText } from "@/registry/nepali/lib/nepali-date"
import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { parseAmount } from "@/registry/nepali/lib/nepali-amount"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { parsePhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"

import { Field, localeOf, shadow, upgrade } from "./field"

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

class AmountInput extends Field {
  protected typed = true

  protected read(text: string) {
    return String(parseAmount(text) ?? text)
  }

  protected view(value: string) {
    return (
      <NepaliAmountInput
        value={parseAmount(value)}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(amount) => this.picked(String(amount ?? ""))}
      />
    )
  }

  protected onTyping() {
    // A given text that was no amount gives way to what is typed over it.
    if (this.value && parseAmount(this.value) === null) this.picked("")
  }

  protected problem(value: string) {
    if (!this.required || value) return undefined
    const message = this.locale === "ne" ? "रकम लेख्नुहोस्" : "Please enter an amount."
    return { flags: { valueMissing: true }, message }
  }
}

const readPhone = (text: string) => parsePhone(text, { landline: true })

class PhoneInput extends Field {
  protected typed = true

  protected read(text: string) {
    return readPhone(text) ?? text
  }

  protected view(value: string) {
    return (
      <NepaliPhoneInput
        value={value || undefined}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(phone) => this.picked(phone ?? "")}
      />
    )
  }

  protected onTyping() {
    if (this.value && !readPhone(this.value)) this.picked("")
  }

  protected problem(value: string) {
    if (value) return undefined
    const ne = this.locale === "ne"
    // Half a number is not sent, so it must not pass as no number.
    if (this.text.trim() && !parsePhone(this.text)) {
      const message = ne ? "मान्य मोबाइल नम्बर लेख्नुहोस्" : "Enter a valid Nepali mobile number."
      return { flags: { customError: true }, message }
    }
    if (!this.required) return undefined
    const message = ne ? "फोन नम्बर लेख्नुहोस्" : "Please enter a phone number."
    return { flags: { valueMissing: true }, message }
  }
}

const PARTS = ["province", "district", "municipality", "ward"] as const

/** The ids in the JSON of an address, or null if the text is none. */
function readAddress(text: string): NepaliAddress | null {
  try {
    const data = JSON.parse(text || "{}")
    // What PHP writes for no address: "null" or "[]".
    if (data === null || (Array.isArray(data) && !data.length)) return {}
    if (typeof data !== "object" || Array.isArray(data)) return null
    const address: NepaliAddress = {}
    for (const part of PARTS) {
      // Ids may come back from a form as text.
      const id = Number(data[part])
      if (Number.isInteger(id) && id > 0) address[part] = id
    }
    return address
  } catch {
    return null
  }
}

/** "" for an address with nothing chosen. */
const addressText = (address: NepaliAddress) =>
  Object.keys(address).length ? JSON.stringify(address) : ""

class AddressPicker extends Field {
  protected read(text: string) {
    const address = readAddress(text)
    return address ? addressText(address) : text
  }

  protected view(value: string, label?: string) {
    return (
      <NepaliAddressPicker
        value={readAddress(value) ?? {}}
        locale={this.locale}
        required={this.required}
        disabled={this.isDisabled}
        aria-label={label}
        aria-invalid={this.getAttribute("aria-invalid") === "true"}
        onValueChange={(address) => this.picked(addressText(address))}
      />
    )
  }

  protected problem(value: string) {
    if (!this.required) return undefined
    // Every list must have a choice, as in the component.
    const lists = Array.from(this.root.querySelectorAll("select"))
    if (lists.length ? lists.every((list) => list.value) : value) return undefined
    const message = this.locale === "ne" ? "पूरा ठेगाना छान्नुहोस्" : "Please choose the whole address."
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
class EventCalendar extends HTMLElement {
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

/** A saved AD date, written in BS as text, in the page's own font. */
class DateText extends HTMLElement {
  static observedAttributes = ["value", "locale", "format"]

  get value(): string {
    return this.getAttribute("value") ?? ""
  }
  set value(value: unknown) {
    this.setAttribute("value", value == null ? "" : String(value))
  }

  connectedCallback() {
    upgrade(this, ["value"])
    this.draw()
  }

  attributeChangedCallback() {
    this.draw()
  }

  private draw() {
    const given = this.value
    let text = ""
    try {
      text = formatBSDate(dayOf(given), this.getAttribute("format") || "PPP", localeOf(this))
    } catch {
      // A format with a letter that means nothing.
    }
    if (!text) {
      this.textContent = given
      return
    }
    const span = document.createElement("span")
    span.lang = localeOf(this)
    span.textContent = text
    this.replaceChildren(span)
  }
}

// The script may be on a page twice.
function define(name: string, tag: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, tag)
}

define("nui-date-picker", DatePicker)
define("nui-amount-input", AmountInput)
define("nui-phone-input", PhoneInput)
define("nui-address-picker", AddressPicker)
define("nui-event-calendar", EventCalendar)
define("nui-date", DateText)
