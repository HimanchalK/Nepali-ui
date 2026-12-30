/** The colours of code, light and dark. `globals.css` has each as `.c1` to `.c7`. */
export const CODE_COLOURS = [
  ["#CF222E", "#FF7B72"],
  ["#0550AE", "#79C0FF"],
  ["#0A3069", "#A5D6FF"],
  ["#0550AE", "#7EE787"],
  ["#6639BA", "#D2A8FF"],
  ["#59636E", "#9198A1"],
  ["#953800", "#FFA657"],
] as const

const CLASSES = new Map(
  CODE_COLOURS.map(([light, dark], i) => [`--shiki-light:${light};--shiki-dark:${dark}`, `c${i + 1}`])
)

/**
 * Shiki writes both colours on every word, which was a fifth of a page. A short
 * class does the same. A colour that is not in the list stays as it was.
 */
export const shorter = (html: string) =>
  html
    .replace(/<pre class="shiki[^"]*" style="[^"]*"/, '<pre class="shiki"')
    .replaceAll('<span class="line">', "<span>")
    .replace(/<span style="([^"]*)">([^<]*)<\/span>/g, (span, style: string, text: string) => {
      if (style === "--shiki-light:#1F2328;--shiki-dark:#F0F6FC") return text
      const name = CLASSES.get(style)
      return name ? `<span class="${name}">${text}</span>` : span
    })
    .replace(/<span>((?:[^<]|<span (?:class|style)="[^"]*">[^<]*<\/span>)*)<\/span>(?=\n|<\/code>)/g, "$1")
