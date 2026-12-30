import * as React from "react"

/** English with some Nepali in it, which a screen reader then reads as Nepali. */
export function WithNepali({ children }: { children: string }) {
  return children
    .split(/([\u0900-\u097f]+(?:\s+[\u0900-\u097f]+)*)/)
    .map((part, i) =>
      i % 2 ? (
        <span key={i} lang="ne">
          {part}
        </span>
      ) : (
        part
      )
    )
}
