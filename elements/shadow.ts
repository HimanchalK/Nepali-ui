// The CSS, for the tags that have a look of their own.
declare const __CSS__: string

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
