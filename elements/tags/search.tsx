import type { SearchOption } from "@/registry/nepali/lib/nepali-search"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"

import { define, upgrade } from "../base"
import { Field } from "../field"
import { bad } from "../json"

/** Keeps only what the search knows. Throws for what is no list of options. */
function cleanOptions(data: unknown): SearchOption[] {
  if (data === null || data === undefined) return []
  if (typeof data !== "object") throw new Error("not a list")
  // A filtered Laravel Collection arrives as an object. One of names by id would
  // lose the ids, so it is no list.
  return Object.values(data)
    .filter((option) => option !== null && option !== undefined)
    .map((option) => {
      if (typeof option === "string" && Array.isArray(data)) return { value: option, label: option }
      const { value, label, description, keywords, disabled } = option
      if (value === undefined || label === undefined) throw new Error("no value or label")
      return {
        value: String(value),
        label: String(label),
        description: description ? String(description) : undefined,
        keywords: Array.isArray(keywords) ? keywords.map(String) : undefined,
        disabled: Boolean(disabled),
      }
    })
}

/** The options come as the `options` property, or as JSON in the attribute. */
class Search extends Field {
  static observedAttributes = [...Field.observedAttributes, "options"]
  protected sendsOnEnter = true
  protected labels = "input:not([type=hidden])"
  protected messages: [string, string] = ["Please choose one.", "एउटा छान्नुहोस्"]
  private data: unknown
  private list: SearchOption[] | undefined

  get options() {
    return this.data ?? []
  }
  set options(options: unknown) {
    this.data = options
    this.list = undefined
    this.draw()
  }

  connectedCallback() {
    upgrade(this, ["options"])
    super.connectedCallback()
  }

  attributeChangedCallback(name: string) {
    if (name !== "options") return super.attributeChangedCallback(name)
    try {
      this.options = JSON.parse(this.getAttribute("options") ?? "[]")
    } catch {
      this.options = []
      bad(this, "options")
    }
  }

  protected view(value: string, label?: string) {
    if (!this.list) {
      try {
        this.list = cleanOptions(this.data)
      } catch {
        this.list = []
        bad(this, "options")
      }
    }
    return (
      <NepaliSearch
        {...this.common}
        options={this.list}
        value={value || undefined}
        aria-label={label}
        onValueChange={(chosen) => this.picked(chosen ?? "")}
      />
    )
  }
}

define("nui-search", Search)
