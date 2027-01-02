// A date field without Preact and without Tailwind: typed or picked. Drawn from the
// days as text in nepali-day.ts. It never touches what is inside the tag in the page,
// so a framework can draw the tag again at any time.
import { adOf, addDays, addMonths, bsOf, getMonthWeeks, tidyDay } from "@/registry/nepali/lib/nepali-day"
import { BS_MAX_YEAR, BS_MIN_YEAR, BS_MONTHS } from "@/registry/nepali/lib/nepali-date"
import { fromDevanagariDigits, toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import { addDashes, isWhole } from "@/registry/nepali/lib/nepali-typed-date"
import { isPaste, putBack } from "@/registry/nepali/lib/put-back"

import { BaseElement, calendarOf, define, localeOf, upgrade } from "../base"
import { dayOf } from "../day"
import css from "./date-field.css"

const WORDS = {
  en: {
    pick: "Select date", previous: "Go to the Previous Month", next: "Go to the Next Month",
    month: "Choose the Month", year: "Choose the Year", today: "Today", clear: "Clear", chosen: ", selected",
    missing: "Please enter a date.", wrong: "Enter a valid date.",
    early: (day: string) => `Enter a date from ${day} on.`, late: (day: string) => `Enter a date up to ${day}.`,
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    short: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], hint: "YYYY-MM-DD",
  },
  ne: {
    pick: "मिति छान्नुहोस्", previous: "अघिल्लो महिना", next: "अर्को महिना",
    month: "महिना छान्नुहोस्", year: "वर्ष छान्नुहोस्", today: "आज", clear: "हटाउनुहोस्", chosen: ", चयन गरिएको",
    missing: "मिति लेख्नुहोस्", wrong: "मान्य मिति लेख्नुहोस्",
    early: (day: string) => `${day} देखिको मिति लेख्नुहोस्`, late: (day: string) => `${day} सम्मको मिति लेख्नुहोस्`,
    days: ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहिबार", "शुक्रबार", "शनिबार"],
    short: ["आ", "सो", "मं", "बु", "बि", "शु", "श"], hint: "साल-महिना-गते",
  },
}
const AD_MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")
/** The inputs that "block implicit submission", in the words of the standard. */
const TYPED = /^(text|search|tel|url|email|password|date|month|week|time|datetime-local|number)$/
const LIFT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M8 3v4m8-4v4M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>'

type Attributes = Record<string, string | number | boolean | null | undefined>
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Attributes = {}, ...children: (Node | string)[]) {
  const node = document.createElement(tag)
  for (const [name, value] of Object.entries(attributes))
    if (value != null && value !== false) node.setAttribute(name, value === true ? "" : String(value))
  node.append(...children)
  return node
}

let sheet: CSSStyleSheet | undefined

class DateField extends BaseElement {
  static formAssociated = true
  static observedAttributes = ["value", "value-calendar", "min", "max", "required", "locale", "aria-label", "aria-labelledby", "aria-describedby", "aria-invalid"]

  /** Missing or incomplete in jsdom and happy-dom, where the apps that use it run their tests. */
  private internals = this.attachInternals?.() as Partial<ElementInternals> | undefined
  private root = this.attachShadow({ mode: "open", delegatesFocus: true })
  private input = el("input", { part: "input", inputmode: "numeric", autocomplete: "off" })
  private button = el("button", { part: "button", type: "button", "aria-haspopup": "dialog" })
  private popup = el("div", { part: "calendar", role: "dialog" })
  private current = ""
  private committed = ""
  private dirty = false
  private off = false
  /** What is typed is no day, and the field was left. */
  private wrong = false
  /** The day the keyboard is on; its month is shown. */
  private at = ""

  constructor() {
    super()
    if (!sheet) (sheet = new CSSStyleSheet()).replaceSync(css)
    this.root.adoptedStyleSheets = [sheet]
    this.button.innerHTML = LIFT
    if ("popover" in this.popup) this.popup.popover = "auto"
    this.root.append(el("div", { part: "field" }, this.input, this.button), this.popup)

    this.input.addEventListener("input", (event) => {
      event.stopPropagation()
      this.typing(event as InputEvent)
    })
    this.input.addEventListener("blur", () => this.leave())
    this.input.addEventListener("keydown", (event) => this.key(event))
    this.button.addEventListener("click", () => (this.isOpen ? this.close() : this.open()))
    // The press closes the browser's popover before the click would open it again.
    this.button.addEventListener("pointerdown", (event) => this.isOpen && event.preventDefault())
    this.popup.addEventListener("toggle", (event) => (event as ToggleEvent).newState === "closed" && this.closed())
    this.popup.addEventListener("click", (event) => this.pressed(event))
    this.popup.addEventListener("change", (event) => this.choose(event))
    this.popup.addEventListener("keydown", (event) => this.move(event))
    this.root.addEventListener("focusout", (event) => {
      const next = (event as FocusEvent).relatedTarget as Node | null
      if (next && !this.root.contains(next)) this.close()
    })
  }

  connectedCallback() {
    upgrade(this, ["value", "required", "disabled", "name", "locale", "min", "max"])
    this.draw()
    queueMicrotask(() => this.draw())
  }
  disconnectedCallback() {
    this.close()
  }
  attributeChangedCallback(name: string) {
    if (name === "value") {
      if (this.dirty) return
      this.put(this.getAttribute("value") ?? "")
    } else if (name === "value-calendar") this.put(this.current)
    else {
      if (name === "locale") this.input.value = this.digits(fromDevanagariDigits(this.input.value))
      this.draw()
    }
  }
  formDisabledCallback(off: boolean) {
    this.off = off
    if (off) this.close()
    this.draw()
  }
  formResetCallback() {
    this.dirty = false
    this.put(this.getAttribute("value") ?? "")
  }

  /** The browser's "Back" brings what was in the form, as for an input. */
  formStateRestoreCallback(value: unknown) {
    if (typeof value === "string") this.value = value
  }

  get value(): string {
    return this.current
  }
  set value(value: unknown) {
    this.dirty = true
    const text = value == null ? "" : String(value)
    // A framework writes back what it was told. That is no order to clear half a date.
    if (text === this.current && (text || this.echo)) return
    this.put(text)
  }
  get form() { return this.internals?.form ?? null }
  get validity() { return this.internals?.validity }
  get validationMessage() { return this.internals?.validationMessage ?? "" }
  checkValidity() { return this.internals?.checkValidity?.() ?? true }
  reportValidity() { return this.internals?.reportValidity?.() ?? true }
  get name() { return this.getAttribute("name") ?? "" }
  set name(name: string) { this.setAttribute("name", name) }
  get min() { return this.getAttribute("min") ?? "" }
  set min(min: string) { this.setAttribute("min", min) }
  get max() { return this.getAttribute("max") ?? "" }
  set max(max: string) { this.setAttribute("max", max) }
  get required() { return this.hasAttribute("required") }
  set required(required: boolean) { this.toggleAttribute("required", Boolean(required)) }
  get disabled() { return this.hasAttribute("disabled") }
  set disabled(disabled: boolean) { this.toggleAttribute("disabled", Boolean(disabled)) }
  get locale(): "en" | "ne" { return localeOf(this) }
  set locale(locale: string) { this.setAttribute("locale", locale) }

  private echo = false
  private get words() { return WORDS[this.locale] }
  private digits(text: string | number) {
    return this.locale === "ne" ? toDevanagariDigits(text) : String(text)
  }

  /** The BS day in a text of the page: a value, or one of the limits. */
  private read(text: string): string {
    if (text === "today") return this.today
    if (calendarOf(this) === "bs") return tidyDay(text) ?? ""
    const ad = dayOf(text)
    return (ad && bsOf(`${ad.getFullYear()}-${two(ad.getMonth() + 1)}-${two(ad.getDate())}`)) || ""
  }
  /** A BS day in the calendar of the value. */
  private out(bs: string) {
    return calendarOf(this) === "bs" ? bs : (adOf(bs) ?? "")
  }
  private get today() {
    const now = new Date()
    return bsOf(`${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`) ?? ""
  }
  /** The chosen day in BS. */
  private get day() {
    return this.current ? this.read(this.current) : ""
  }
  private limit(name: "min" | "max") {
    return this.hasAttribute(name) ? this.read(this.getAttribute(name)!) : ""
  }
  private blocked(bs: string) {
    const [min, max] = [this.limit("min"), this.limit("max")]
    return Boolean((min && bs < min) || (max && bs > max))
  }

  private put(text: string) {
    const bs = text && this.read(text)
    this.current = this.committed = bs ? this.out(bs) : text
    this.wrong = false
    this.input.value = this.digits(bs)
    this.draw()
  }
  /** The user has a new date, or none. */
  private pick(bs: string) {
    const next = bs && this.out(bs)
    if (next === this.current) return
    this.current = next
    this.dirty = true
    this.echo = true
    setTimeout(() => (this.echo = false))
    this.draw()
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
  }
  private commit() {
    if (this.current === this.committed) return
    this.committed = this.current
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }

  /** What is typed, if it is a day that may be chosen. */
  private typed() {
    const bs = tidyDay(this.input.value)
    return bs && !this.blocked(bs) ? bs : ""
  }
  private typing(event: InputEvent) {
    const { input } = this
    if (event.isComposing) return
    const { inputType } = event
    const caret = input.selectionStart ?? input.value.length
    const atEnd = caret === input.value.length
    let text = fromDevanagariDigits(input.value)
    // Refuse a typed letter. Pasted text stays, so that it can be corrected.
    if (inputType === "insertText" && !isPaste(event) && /[^\d\s./-]/.test(text)) {
      putBack(input, this.lastText)
      return
    }
    const isTooLong = isPaste(event) && text.replace(/\D/g, "").length > 8
    // Only at the end, and not while deleting, or a dash could not be removed.
    if (atEnd && !isTooLong && !/^(delete|history)/.test(inputType) && /^[\d\s./-]*$/.test(text)) text = addDashes(text)
    text = this.digits(text)
    if (text !== input.value) {
      input.value = text
      const at = atEnd ? text.length : caret
      input.setSelectionRange(at, at)
    }
    this.lastText = text
    this.wrong = false
    this.dirty = true
    const bs = this.typed()
    // The old date is no answer to a new one that is wrong.
    if (bs || !text.trim() || isWhole(text) || !this.day) this.pick(bs)
    this.validate()
  }
  /** The text before the key, for one that is refused. */
  private lastText = ""

  private leave() {
    const text = this.input.value
    const bs = this.typed()
    if (bs) this.input.value = this.digits(bs)
    // A given day that is out of the limits is still the one shown.
    else if (text.trim() && text !== this.digits(this.day)) {
      this.wrong = true
      this.pick("")
    }
    this.validate()
    this.commit()
  }
  private key(event: KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault()
      this.open()
    }
    if (event.key !== "Enter" || event.isComposing) return
    this.leave()
    // Enter sends the form, which a field inside a tag can't do. After the page's
    // own handlers have had their say.
    setTimeout(() => {
      const { form } = this
      if (event.defaultPrevented || !form) return
      const fields = Array.from(form.elements) as HTMLInputElement[]
      const button =
        fields.find((field) => field.type === "submit") ?? form.querySelector<HTMLInputElement>("input[type=image]")
      if (button) button.click()
      // As the HTML standard has it: without a button, only a single field sends.
      else if (fields.filter((field) => field instanceof DateField || TYPED.test(field.type)).length < 2) form.requestSubmit()
    })
  }

  private draw() {
    this.internals?.setFormValue?.(this.current)
    const { input, button, popup, words } = this
    input.disabled = button.disabled = this.off
    input.required = this.required
    input.placeholder = this.getAttribute("placeholder") ?? words.hint
    this.lastText = input.value
    button.setAttribute("aria-label", words.pick)
    popup.setAttribute("aria-label", words.pick)
    popup.lang = input.lang = this.locale
    // Ids of the page mean nothing in a shadow root, so their text is taken.
    const texts = (nodes: Iterable<Node | null>) =>
      Array.from(nodes, (node) => node?.textContent?.trim()).filter(Boolean).join(", ")
    const textOf = (name: string) =>
      texts((this.getAttribute(name)?.split(/\s+/) ?? []).map((id) => document.getElementById(id)))
    const name = textOf("aria-labelledby") || this.getAttribute("aria-label") || texts(this.internals?.labels ?? [])
    input.setAttribute("aria-label", [name, textOf("aria-describedby")].filter(Boolean).join(", "))
    if (!input.ariaLabel) input.removeAttribute("aria-label")
    this.validate()
  }

  private validate() {
    const { day, words, input } = this
    const [min, max] = [this.limit("min"), this.limit("max")]
    const said = input.value.trim() ? (tidyDay(input.value) ?? "") : day
    const problem: [ValidityStateFlags, string?] =
      said && min && said < min
        ? [{ rangeUnderflow: true }, words.early(this.digits(min))]
        : said && max && said > max
          ? [{ rangeOverflow: true }, words.late(this.digits(max))]
          : input.value.trim() && !said
            ? [{ customError: true }, words.wrong]
            : this.required && !this.current
              ? [{ valueMissing: true }, words.missing]
              : [{}]
    this.internals?.setValidity?.(problem[0], problem[1], input)
    input.ariaInvalid = String(this.getAttribute("aria-invalid") === "true" || this.wrong)
  }

  // The calendar

  private get isOpen() {
    return this.popup.childElementCount > 0
  }
  private open() {
    if (this.isOpen || this.off) return
    this.at = this.near(this.day || this.today)
    const { words, popup } = this
    const go = (way: number, label: string, text: string) =>
      el("button", { type: "button", part: "nav", "data-go": way, "aria-label": label }, text)
    const list = (kind: string, label: string, options: [number, string][]) =>
      el("select", { "data-list": kind, "aria-label": label }, ...options.map(([value, text]) => el("option", { value }, text)))
    const first = Number((this.limit("min") || String(BS_MIN_YEAR)).slice(0, 4))
    const last = Number((this.limit("max") || String(BS_MAX_YEAR)).slice(0, 4))
    popup.append(
      el("header", {},
        go(-1, words.previous, "‹"),
        list("month", words.month, BS_MONTHS[this.locale].map((name, i) => [i, name])),
        list("year", words.year, Array.from({ length: Math.max(1, last - first + 1) }, (_, i) => [first + i, this.digits(first + i)])),
        go(1, words.next, "›")),
      el("p", { "aria-live": "polite" }),
      el("table", { role: "grid" }),
      el("footer", {},
        el("button", { type: "button", part: "now", "data-pick": this.today, disabled: this.blocked(this.today) }, words.today),
        ...(this.current && !this.required ? [el("button", { type: "button", part: "clear", "data-pick": "" }, words.clear)] : []))
    )
    this.month()
    this.button.setAttribute("aria-expanded", "true")
    // Browsers before 2024 have no popover: there the CSS places it.
    if (popup.showPopover) popup.showPopover()
    else document.addEventListener("pointerdown", this.outside)
    this.place()
    addEventListener("resize", this.place)
    addEventListener("scroll", this.place, true)
    this.focusDay()
  }
  private outside = (event: Event) => event.composedPath().includes(this) || this.close()
  private place = () => {
    const { popup } = this
    if (!popup.showPopover) return
    const field = this.input.parentElement!.getBoundingClientRect()
    const { offsetWidth: width, offsetHeight: height } = popup
    const below = field.bottom + 6
    const above = field.top - height - 6
    const top = below + height > innerHeight && above >= 0 ? above : below
    popup.style.top = `${top}px`
    popup.style.left = `${Math.max(4, Math.min(field.left, document.documentElement.clientWidth - width - 4))}px`
  }
  private close() {
    if (!this.isOpen) return
    const { popup } = this
    const held = this.root.activeElement && popup.contains(this.root.activeElement)
    if ("showPopover" in popup && popup.matches(":popover-open")) popup.hidePopover()
    this.closed()
    if (held) this.button.focus()
  }
  private closed() {
    this.popup.replaceChildren()
    this.button.removeAttribute("aria-expanded")
    document.removeEventListener("pointerdown", this.outside)
    removeEventListener("resize", this.place)
    removeEventListener("scroll", this.place, true)
  }
  /** The day itself, or the nearest that may be chosen. */
  private near(bs: string) {
    const [min, max] = [this.limit("min"), this.limit("max")]
    if (max && bs > max) bs = max
    return min && bs < min ? min : bs
  }

  /** Draws the month that `at` is in. */
  private month() {
    const { popup, at, words, day, today } = this
    const weeks = getMonthWeeks(at)!
    const [year, month] = at.split("-").map(Number)
    for (const button of popup.querySelectorAll<HTMLElement>("[data-go]")) button.ariaDisabled = String(!this.turn(Number(button.dataset.go)))
    const [months, years] = popup.querySelectorAll("select")
    months.value = String(month - 1)
    years.value = String(year)
    const caption = `${BS_MONTHS[this.locale][month - 1]} ${this.digits(year)}`
    const days = weeks.flat().filter((cell) => cell?.inMonth)
    const [from, to] = [days[0]!.ad, days.at(-1)!.ad].map((ad) => [AD_MONTHS[Number(ad.slice(5, 7)) - 1], ad.slice(0, 4)])
    popup.querySelector("p")!.replaceChildren(
      el("span", { class: "sr-only" }, `${caption}, `),
      from[1] === to[1] ? `${from[0]}/${to[0]} ${to[1]}` : `${from.join(" ")}/${to.join(" ")}`
    )
    const table = popup.querySelector("table")!
    table.setAttribute("aria-label", caption)
    table.replaceChildren(
      el("thead", {}, el("tr", {}, ...words.short.map((short, i) => el("th", { scope: "col", abbr: words.days[i] }, short)))),
      el("tbody", {}, ...weeks.map((week) => el("tr", {}, ...week.map((cell, weekday) => {
        if (!cell) return el("td", { role: "gridcell" })
        const { bs, ad } = cell
        const number = Number(bs.slice(8))
        const chosen = bs === day
        const button = el("button", {
          type: "button", "data-pick": bs, "data-ad": Number(ad.slice(8)), tabindex: bs === at ? 0 : -1, disabled: this.blocked(bs),
          part: ["day", chosen && "selected", bs === today && "today", weekday === 6 && "holiday", !cell.inMonth && "outside"].filter(Boolean).join(" "),
          "aria-label": `${bs === today ? `${words.today}, ` : ""}${words.days[weekday]}, ${BS_MONTHS[this.locale][Number(bs.slice(5, 7)) - 1]} ${this.digits(number)}, ${this.digits(bs.slice(0, 4))}${chosen ? words.chosen : ""}`,
        }, this.digits(number))
        return el("td", { role: "gridcell", "aria-selected": chosen || null, "data-day": bs }, button)
      }))))
    )
  }
  /** Where the arrows over the calendar lead, or "" at its end. */
  private turn(months: number) {
    const next = addMonths(this.at, months)
    const near = next && this.near(next)
    return near && near.slice(0, 7) !== this.at.slice(0, 7) ? near : ""
  }
  private focusDay() {
    this.popup.querySelector<HTMLElement>('table [tabindex="0"]')?.focus()
  }

  private pressed(event: Event) {
    const { go, pick } = (event.target as HTMLElement).closest("button")?.dataset ?? {}
    if (go) {
      const next = this.turn(Number(go))
      if (!next) return
      this.at = next
      this.month()
    }
    if (pick === undefined) return
    this.input.value = this.digits(pick)
    this.wrong = false
    this.pick(pick)
    this.validate()
    this.close()
    this.commit()
  }
  private choose(event: Event) {
    event.stopPropagation()
    const { list } = (event.target as HTMLElement).dataset
    const value = Number((event.target as HTMLSelectElement).value)
    const [year, month] = this.at.split("-").map(Number)
    const next = addMonths(this.at, list === "year" ? (value - year) * 12 : value + 1 - month)
    if (next) this.at = this.near(next)
    this.month()
  }
  private move(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation()
      event.preventDefault()
      return this.close()
    }
    if (!(event.target as HTMLElement).closest("table")) return
    const weekday = this.popup.querySelector<HTMLTableCellElement>(`[data-day="${this.at}"]`)!.cellIndex
    const days: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday }
    const months: Record<string, number> = { PageUp: event.shiftKey ? -12 : -1, PageDown: event.shiftKey ? 12 : 1 }
    const { key } = event
    if (!(key in days || key in months)) return
    event.preventDefault()
    const next = key in days ? addDays(this.at, days[key]) : addMonths(this.at, months[key])
    if (!next) return
    this.at = this.near(next)
    this.month()
    this.focusDay()
  }
}
const two = (value: number) => String(value).padStart(2, "0")

define("nui-date-field", DateField)
