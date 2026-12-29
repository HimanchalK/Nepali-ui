// What every form tag shares: value, events, form submission, reset, required,
// disabled, labels and validity.
import { options, render, type ComponentChild } from "preact"

declare const __CSS__: string

// A component's effects run right after it draws, not after the next frame, so a
// form sent straight after typing sees what the component says about the text.
;(options as { requestAnimationFrame?: typeof queueMicrotask }).requestAnimationFrame = (run) => queueMicrotask(run)

/** Nuxt, SvelteKit and Next.js import the script on the server too, where it does nothing. */
export const BaseElement = globalThis.HTMLElement ?? (class {} as typeof HTMLElement)

let sheet: CSSStyleSheet | undefined

export function shadow(host: HTMLElement, options?: Partial<ShadowRootInit>) {
  const root = host.attachShadow({ mode: "open", ...options })
  if (!sheet) {
    sheet = new CSSStyleSheet()
    sheet.replaceSync(__CSS__)
  }
  root.adoptedStyleSheets = [sheet]
  return root
}

/**
 * A framework may set a property before the tag is defined. It then hides the
 * real one, so take it off and set it again.
 */
export function upgrade(host: HTMLElement, names: string[]) {
  const element = host as unknown as Record<string, unknown>
  for (const name of names) {
    if (!Object.hasOwn(element, name)) continue
    const value = element[name]
    delete element[name]
    element[name] = value
  }
}

/** The script may be on a page twice. */
export function define(name: string, tag: CustomElementConstructor) {
  if (!globalThis.customElements) return
  if (!customElements.get(name)) customElements.define(name, tag)
}

export const localeOf = (host: HTMLElement): "en" | "ne" =>
  host.getAttribute("locale") === "ne" ? "ne" : "en"

export interface Problem {
  flags: ValidityStateFlags
  message: string
}

/** A form field. The browser sends its value under `name`, as for an input. */
export abstract class Field extends BaseElement {
  static formAssociated = true
  static observedAttributes = ["value", "required", "locale", "aria-label", "aria-describedby", "aria-invalid"]

  /** Typed into: `change` comes when the field is left, not on each key. */
  protected typed = false
  /** Enter in a text field sends the form, also where nothing is typed to the value. */
  protected sendsOnEnter = false
  /** What takes the label, for a component that has no prop for it. */
  protected labels?: string
  /** The message of `required`, in English and Nepali. */
  protected messages: [string, string] = ["Please fill in this field.", "यो विवरण भर्नुहोस्"]
  private labelled = new WeakSet<Element>()
  protected internals = this.attachInternals()
  protected root = shadow(this, { delegatesFocus: true })
  private current = ""
  /** The value at the last `change`. */
  private committed = ""
  private dirty = false
  private off = false
  private version = 0

  constructor() {
    super()
    // The fields inside have events of their own. Only ours may get out.
    this.root.addEventListener("input", (event) => {
      event.stopPropagation()
      // As on an input: once typed in, the `value` attribute no longer shows.
      if (this.typed) this.dirty = true
      this.onTyping()
      this.validate()
      this.validateLater()
    })
    this.root.addEventListener("change", (event) => event.stopPropagation())
    this.root.addEventListener("focusout", (event) => {
      this.validateLater()
      const next = (event as FocusEvent).relatedTarget as Node | null
      // A picker loses a button it removes; only a typed field waits to be left.
      if (this.typed && !this.root.contains(next)) this.commit()
    })
    this.root.addEventListener("keydown", (event) => this.enter(event as KeyboardEvent))
    // A component may find text wrong, and say so to its own field, at any time.
    // The second microtask runs after the component's effects.
    new MutationObserver(() => queueMicrotask(() => this.validate())).observe(this.root, {
      subtree: true,
      childList: true,
      attributes: true,
      characterData: true,
    })
  }

  /** The text to keep for a given one. Text that can't be read stays as it is. */
  protected read(text: string) {
    return text
  }
  protected abstract view(value: string, label: string | undefined): ComponentChild
  /** False for given text that the component shows as empty. */
  protected readable(value: string) {
    return typeof value === "string"
  }
  /** Whether nothing that `required` asks for is missing. */
  protected complete(value: string) {
    return Boolean(value)
  }
  /** Why the field may not be sent. */
  protected problem(value: string): Problem | undefined {
    // What the component told one of its own fields.
    const wrong = Array.from(this.root.querySelectorAll<HTMLInputElement>("input, textarea")).find(
      (field) => field.willValidate && field.validity.customError
    )
    if (wrong) return { flags: { customError: true }, message: wrong.validationMessage }
    if (!this.required || this.complete(value)) return undefined
    return { flags: { valueMissing: true }, message: this.messages[this.locale === "ne" ? 1 : 0] }
  }
  /** Something was typed into a field inside. */
  protected onTyping() {
    // Given text that could not be read gives way to what is typed over it.
    if (this.typed && this.value && !this.readable(this.value)) this.picked("")
  }
  /** The props that every component takes. */
  protected get common() {
    return {
      locale: this.locale,
      required: this.required,
      disabled: this.isDisabled,
      "aria-invalid": this.getAttribute("aria-invalid") === "true",
    }
  }
  /** The text in the field inside, of a tag that is typed into. */
  protected get text() {
    return (this.typed && this.root.querySelector<HTMLInputElement>(TEXT_FIELD)?.value) || ""
  }

  connectedCallback() {
    upgrade(this, ["value", "required", "disabled", "name", "locale"])
    this.draw()
    // A label that comes later in the same piece of page.
    queueMicrotask(() => this.draw())
  }

  disconnectedCallback() {
    // Not yet: a tag that is only moved keeps what is in it.
    queueMicrotask(() => {
      if (!this.isConnected) render(null, this.root)
    })
  }

  attributeChangedCallback(name: string) {
    // As on an input, the attribute is the default: it no longer shows once the
    // value was set by the user or by a script.
    if (name !== "value") this.draw()
    else if (!this.dirty) this.put(this.getAttribute("value") ?? "")
  }

  formDisabledCallback(disabled: boolean) {
    this.off = disabled
    this.draw()
  }

  formResetCallback() {
    this.dirty = false
    // A new key starts the component inside over, without half-typed text.
    this.version++
    const given = this.getAttribute("value")
    this.current = this.committed = given ? this.read(given) : ""
    this.draw()
  }

  get value(): string {
    return this.current
  }
  set value(value: unknown) {
    this.dirty = true
    this.put(value == null ? "" : String(value))
  }
  get name() {
    return this.getAttribute("name") ?? ""
  }
  set name(name: string) {
    this.setAttribute("name", name)
  }
  get required() {
    return this.hasAttribute("required")
  }
  set required(required: boolean) {
    this.toggleAttribute("required", Boolean(required))
  }
  get disabled() {
    return this.hasAttribute("disabled")
  }
  set disabled(disabled: boolean) {
    this.toggleAttribute("disabled", Boolean(disabled))
  }
  get locale(): "en" | "ne" {
    return localeOf(this)
  }
  set locale(locale: string) {
    this.setAttribute("locale", locale)
  }
  get form() {
    return this.internals.form
  }
  get validity() {
    return this.internals.validity
  }
  get validationMessage() {
    return this.internals.validationMessage
  }
  checkValidity() {
    return this.internals.checkValidity()
  }
  reportValidity() {
    return this.internals.reportValidity()
  }

  /** What the form is given. */
  protected formValue(): string | File | null {
    return this.current
  }

  private put(text: string) {
    const next = text ? this.read(text) : ""
    // Half-typed text, which is not in the value, gives way to what is written.
    const halfTyped = !this.current && Boolean(this.text)
    // Otherwise writing the same value again changes nothing.
    if (next === this.current && (next || !halfTyped)) return
    if (halfTyped) this.version++
    this.current = this.committed = next
    this.draw()
  }

  /** So that the same text counts as new: a file may change and keep its name. */
  protected forget() {
    this.current = this.committed = ""
  }

  /** The user chose or typed a new value. */
  protected picked(next: string) {
    if (next === this.current) return
    this.current = next
    this.dirty = true
    this.draw()
    this.dispatchEvent(new Event("input", { bubbles: true, composed: true }))
    if (!this.typed) this.commit()
  }

  private commit() {
    if (this.current === this.committed) return
    this.committed = this.current
    this.dispatchEvent(new Event("change", { bubbles: true }))
  }

  /** Enter in a text field sends the form, which a field inside a tag can't do. */
  private enter(event: KeyboardEvent) {
    if (!(this.typed || this.sendsOnEnter) || event.key !== "Enter" || event.isComposing || event.defaultPrevented) return
    if ((event.target as HTMLElement).tagName !== "INPUT") return
    this.commit()
    const form = this.internals.form
    if (!form) return
    const button = Array.from(form.elements).find(
      (el) => (el as HTMLButtonElement).type === "submit"
    ) as HTMLButtonElement | undefined
    // After the component's own handler has tidied the text.
    setTimeout(() => {
      this.validate()
      if (button) button.click()
      else form.requestSubmit()
    })
  }

  protected draw() {
    this.internals.setFormValue(this.formValue())
    if (this.isConnected) {
      const texts = (nodes: Iterable<Node | null>) => Array.from(nodes, (node) => node?.textContent?.trim())
      const described = this.getAttribute("aria-describedby")?.split(/\s+/) ?? []
      const label =
        [...texts(this.internals.labels), ...texts(described.map((id) => document.getElementById(id)))]
          .filter(Boolean)
          .join(", ") ||
        this.getAttribute("aria-label") ||
        undefined
      render(<Keyed key={this.version}>{this.view(this.current, label)}</Keyed>, this.root)
      // For what has no prop for a label.
      const target = this.labels ?? (this.typed ? TEXT_FIELD : "")
      const element = target && this.root.querySelector(target)
      if (element) {
        if (label) {
          element.setAttribute("aria-label", label)
          this.labelled.add(element)
        } else if (this.labelled.delete(element)) element.removeAttribute("aria-label")
      }
    }
    this.validate()
  }

  protected get isDisabled() {
    return this.off
  }

  private validateLater() {
    setTimeout(() => this.validate())
  }

  protected validate() {
    const problem = this.problem(this.current)
    // Where the browser puts its message, and the focus.
    const anchor =
      // An empty list of an address picker first.
      this.root.querySelector<HTMLElement>(
        "select:invalid:enabled, input:invalid:enabled:not([type=hidden]):not(.sr-only), textarea:invalid:enabled"
      ) ??
      this.root.querySelector<HTMLElement>("select:enabled, input:not([type=hidden]):not(.sr-only), textarea, button")
    this.internals.setValidity(problem?.flags ?? {}, problem?.message, anchor ?? undefined)
  }
}

const TEXT_FIELD = "input:not([type=hidden]), textarea"

function Keyed({ children }: { children?: ComponentChild }) {
  return <>{children}</>
}
