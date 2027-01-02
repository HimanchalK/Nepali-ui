import { formatBSDate } from "@/registry/nepali/lib/nepali-date"

import { dayOf } from "../day"
import { BaseElement, calendarOf, define, localeOf, upgrade } from "../base"

/** A saved date, written in BS as text, in the page's own font. */
class DateText extends BaseElement {
  static observedAttributes = ["value", "value-calendar", "locale", "format"]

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
      text = formatBSDate(dayOf(given, calendarOf(this)), this.getAttribute("format") || "PPP", localeOf(this))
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

define("nui-date", DateText)
