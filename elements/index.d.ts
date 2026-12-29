/** What the form tags have in common with an input. `value` is "" for none. */
export interface NuiField extends HTMLElement {
  value: string
  name: string
  required: boolean
  disabled: boolean
  locale: "en" | "ne"
  readonly form: HTMLFormElement | null
  readonly validity: ValidityState
  readonly validationMessage: string
  checkValidity(): boolean
  reportValidity(): boolean
}

declare global {
  interface HTMLElementTagNameMap {
    "nui-date-picker": NuiField
    "nui-amount-input": NuiField
    "nui-phone-input": NuiField
    "nui-address-picker": NuiField
    "nui-date": HTMLElement & { value: string }
    "nui-event-calendar": HTMLElement & { events: unknown }
  }
}
