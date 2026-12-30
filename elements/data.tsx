// What the tags that only show something have in common: data from attributes or
// properties, which is not trusted, drawn again when it changes.
import { render, type ComponentChild } from "preact"

import type { NepaliLocale } from "@/registry/nepali/lib/nepali-date"

import { BaseElement, localeOf, upgrade } from "./base"
import { readJSON } from "./json"

export const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object"

/** A filtered Laravel Collection keeps its keys, and arrives as an object. */
export function list(value: unknown, name: string) {
  if (value == null) return []
  if (!isObject(value)) throw new Error(`\`${name}\` is not a list`)
  return Object.values(value).filter(isObject)
}

export const text = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value) : undefined

/** A database often sends a decimal as text, such as "1500.00". */
export function number(value: unknown) {
  if (typeof value === "string" && /^-?\d+(\.\d+)?$/.test(value.trim())) return Number(value)
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

export const date = (value: unknown) =>
  typeof value === "string" || typeof value === "number" || value instanceof Date ? value : undefined

/** A link from data may be `javascript:`, which Preact would let through. */
export function webLink(href: unknown) {
  if (typeof href !== "string") return undefined
  try {
    const { protocol } = new URL(href, location.href)
    return protocol === "http:" || protocol === "https:" ? href : undefined
  } catch {
    return undefined
  }
}

export interface Given {
  locale: NepaliLocale
  /** A plain attribute, "" if it isn't there. */
  get(name: string): string
  has(name: string): boolean
  /** What was given as JSON or as a property, by the name of the property. */
  data: Record<string, unknown>
}

export interface Shown {
  /** Attributes with JSON, which are also properties: `special-days`, `specialDays`. */
  data?: string[]
  /** Attributes of plain text. `value` is a property too. */
  attributes?: string[]
  view(given: Given): ComponentChild
}

const propertyOf = (name: string) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())

/**
 * The class of a tag that writes in the page itself, in its font. With `attach`,
 * it draws in the shadow root that gives: see `shown`.
 */
export function written({ data = [], attributes = [], view }: Shown, attach?: (host: HTMLElement) => ShadowRoot) {
  class Shows extends BaseElement {
    static observedAttributes = [...data, ...attributes, "locale"]
    private root: HTMLElement | ShadowRoot = this
    private given: Record<string, unknown> = {}
    private waiting = false
    private drawn = false

    constructor() {
      super()
      if (!attach) return
      this.root = attach(this)
      // A field inside is not a field of the page's form. (`change` stays inside by itself.)
      this.root.addEventListener("input", (event) => event.stopPropagation())
    }

    connectedCallback() {
      upgrade(this, [...data.map(propertyOf), "value"])
      this.later()
    }

    disconnectedCallback() {
      // Not yet: a tag that is only moved keeps what is in it.
      queueMicrotask(() => {
        if (!this.isConnected) render(null, this.root)
      })
    }

    attributeChangedCallback(name: string, _: string | null, value: string | null) {
      if (data.includes(name)) {
        let parsed: unknown
        try {
          if (value !== null) parsed = JSON.parse(value)
        } catch (error) {
          console.error(`${this.localName}: bad \`${name}\` JSON.`, error)
        }
        this.given[propertyOf(name)] = parsed
      }
      this.later()
    }

    /** Once, after all that changes together. */
    private later() {
      if (this.waiting) return
      this.waiting = true
      queueMicrotask(() => {
        this.waiting = false
        if (this.isConnected) this.draw()
      })
    }

    private draw() {
      // What a server or a framework put there first gives way.
      if (!attach && !this.drawn) this.replaceChildren()
      this.drawn = true
      try {
        const given: Given = {
          locale: localeOf(this),
          get: (name) => this.getAttribute(name) ?? "",
          has: (name) => this.hasAttribute(name),
          data: this.given,
        }
        render(view(given), this.root)
      } catch (error) {
        console.error(`${this.localName}: bad data: ${(error as Error).message}`, error)
        render(null, this.root)
      }
    }
  }

  for (const name of data.map(propertyOf)) {
    Object.defineProperty(Shows.prototype, name, {
      get(this: Shows) {
        return this["given"][name]
      },
      set(this: Shows, value: unknown) {
        // Text that is no JSON is no data either, and is reported when it is drawn.
        this["given"][name] = readJSON(value)
        this["later"]()
      },
    })
  }
  if (attributes.includes("value")) {
    Object.defineProperty(Shows.prototype, "value", {
      get(this: Shows) {
        return this.getAttribute("value") ?? ""
      },
      set(this: Shows, value: unknown) {
        this.setAttribute("value", value == null ? "" : String(value))
      },
    })
  }
  return Shows
}
