// What every tag needs, also one that writes plain text.
import type { DateCalendar } from "@/registry/nepali/lib/nepali-date"

/** Nuxt, SvelteKit and Next.js import the script on the server too, where it does nothing. */
export const BaseElement = globalThis.HTMLElement ?? (class {} as typeof HTMLElement)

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

/** What the dates in `value` are written in: AD, or BS with value-calendar="bs". */
export const calendarOf = (host: HTMLElement): DateCalendar =>
  host.getAttribute("value-calendar")?.toLowerCase() === "bs" ? "bs" : "ad"
