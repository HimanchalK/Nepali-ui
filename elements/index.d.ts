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

/** `<nui-date-field>`: a light date field, typed or picked. */
export interface NuiDateField extends NuiField {
  /** The first and the last day that can be chosen, written like the value, or "today". */
  min: string
  max: string
}

declare global {
  interface HTMLElementTagNameMap {
    "nui-date-field": NuiDateField
    "nui-date-picker": NuiField
    "nui-amount-input": NuiField
    "nui-phone-input": NuiField
    "nui-address-picker": NuiField
    "nui-date-input": NuiField
    "nui-time-input": NuiField
    "nui-date-range-picker": NuiField
    "nui-date-filter": NuiField
    "nui-text-input": NuiField
    "nui-preeti-input": NuiField
    "nui-sms-input": NuiField
    "nui-national-id-input": NuiField
    "nui-postal-code-input": NuiField
    "nui-name-input": NuiField
    "nui-fiscal-year-picker": NuiField
    "nui-land-area-input": NuiField
    "nui-wheel-picker": NuiField
    "nui-code-input": NuiField
    "nui-citizenship-input": NuiField
    "nui-bill-maker": NuiField
    "nui-map-picker": NuiField
    "nui-search": NuiField & { options: unknown }
    "nui-photo-input": NuiField & { readonly file: File | null; readonly files: File[] }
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
