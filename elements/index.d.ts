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
    "nui-upcoming-days": HTMLElement & { events: unknown }
    "nui-amount": HTMLElement & { value: string }
    "nui-relative-time": HTMLElement & { value: string }
    "nui-countdown": HTMLElement
    "nui-receipt": HTMLElement & { bill: unknown; print(paper?: string): void }
    "nui-date-converter": HTMLElement
    "nui-timeline": HTMLElement & { items: unknown }
    "nui-opening-hours": HTMLElement & { hours: unknown; seasons: unknown; specialDays: unknown }
    "nui-exchange-rates": HTMLElement & { rates: unknown }
    "nui-activity-graph": HTMLElement & { days: unknown; legend: unknown }
    "nui-data-table": HTMLElement & { columns: unknown; rows: unknown }
    "nui-data-map": HTMLElement & { values: unknown }
    "nui-avatar": HTMLElement
  }
}
