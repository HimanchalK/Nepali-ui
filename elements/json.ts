// Several values as one JSON text, with the component's own keys.

/** The object in the text, {} for none, or null if it is neither. */
export function readObject(text: string): Record<string, unknown> | null {
  try {
    let data = JSON.parse(text || "{}")
    // Encoded twice, as Laravel does with text saved in an array cast.
    if (typeof data === "string") data = JSON.parse(data || "{}")
    // What PHP writes for nothing: "null" or "[]".
    if (data === null || (Array.isArray(data) && !data.length)) return {}
    return typeof data === "object" && !Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

/** What JSON text says: a framework may set a property to the text of an attribute. */
export function readJSON(data: unknown) {
  if (typeof data !== "string") return data
  try {
    return JSON.parse(data) as unknown
  } catch {
    return data
  }
}

/** "" for an object with nothing in it. */
export function toJSON(data: object | undefined) {
  const text = JSON.stringify(data ?? {}, (_, value) => (value === "" ? undefined : value))
  return text === "{}" ? "" : text
}

/** One line in the console for text that is kept, but can't be shown. */
export function bad(tag: Element, what = "value") {
  console.error(`${tag.localName}: bad \`${what}\`.`)
}
