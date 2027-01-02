"use client"

import * as React from "react"

/** The real tag, from where the page tells people to get it. */
const SCRIPT = "https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/date-field.js"

export function DateFieldDemo() {
  React.useEffect(() => {
    if (customElements.get("nui-date-field")) return
    const script = document.createElement("script")
    script.type = "module"
    script.src = SCRIPT
    document.head.append(script)
  }, [])
  return (
    <div className="grid w-full max-w-60 gap-1.5">
      <label htmlFor="light-date">Date of birth</label>
      {/* Its own height before the script is there, so that nothing moves. */}
      <div className="h-10">
        {React.createElement("nui-date-field", {
          id: "light-date",
          name: "born",
          max: "today",
          style: { "--nui-primary": "var(--primary)", "--nui-primary-text": "var(--primary-foreground)", "--nui-popup": "var(--popover)", "--nui-popup-text": "var(--popover-foreground)" } as React.CSSProperties,
        })}
      </div>
    </div>
  )
}
