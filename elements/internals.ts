// What a tag needs of the browser, also where it is missing: jsdom and happy-dom, in
// which apps test their own pages, have none of a form field's part, or only `labels`.

/** In place of it, the tag itself remembers what is wrong. The form is not given the value. */
export function internalsOf(host: HTMLElement): ElementInternals {
  const internals = host.attachInternals?.()
  if (internals && "setFormValue" in internals) return internals
  let flags: ValidityStateFlags = {}
  let message = ""
  const check = () => !message || (host.dispatchEvent(new Event("invalid", { cancelable: true })), false)
  return {
    get form() { return host.closest("form") },
    get validity() { return { ...flags, valid: !message } },
    get validationMessage() { return message },
    labels: [],
    setFormValue() {},
    setValidity(next: ValidityStateFlags, text = "") { [flags, message] = [next, text] },
    checkValidity: check,
    reportValidity: check,
  } as unknown as ElementInternals
}

/** A sheet for shadow roots. The jsdom of Jest can't fill one, and draws nothing anyway. */
export function sheetOf(css: string) {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync?.(css)
  return sheet
}
