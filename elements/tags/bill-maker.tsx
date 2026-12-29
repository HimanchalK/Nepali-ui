import type { NepaliBill } from "@/registry/nepali/lib/nepali-bill"
import { NepaliBillMaker } from "@/registry/nepali/ui/nepali-bill-maker"

import { define } from "../base"
import { Field } from "../field"
import { bad, readObject } from "../json"

const isObject = (data: unknown): data is Record<string, unknown> =>
  typeof data === "object" && data !== null && !Array.isArray(data)

/** Each key that is there must be of its type. Other keys are kept. */
function shaped(data: unknown, types: Record<string, "string" | "number" | "boolean">) {
  if (!isObject(data)) return null
  const clean: Record<string, unknown> = { ...data }
  for (const [key, type] of Object.entries(types)) {
    if (clean[key] === null) delete clean[key]
    // Databases and forms give numbers as text.
    else if (type === "number" && typeof clean[key] === "string" && Number.isFinite(Number(clean[key])))
      clean[key] = Number(clean[key])
    else if (clean[key] !== undefined && typeof clean[key] !== type) return null
  }
  return clean
}

/** A bill from its JSON, or null if the text is none. */
function readBill(text: string): NepaliBill | null {
  const data = readObject(text)
  if (!data) return null
  const { items: given = [], discount, customer } = data
  if (!Array.isArray(given)) return null
  const items = given.map((item) => {
    const clean = shaped(item, {
      name: "string", detail: "string", hsCode: "string", unit: "string",
      rate: "number", quantity: "number", exempt: "boolean",
    })
    return clean && { ...clean, name: clean.name ?? "", rate: clean.rate ?? 0 }
  })
  const buyer = customer ? shaped(customer, { name: "string", address: "string", phone: "string", pan: "string" }) : null
  if (items.includes(null) || (customer && !buyer)) return null
  if (discount && typeof discount !== "number" && typeof discount !== "string") return null
  return {
    items,
    discount: discount || undefined,
    customer: buyer ? { ...buyer, name: buyer.name ?? "" } : undefined,
  } as NepaliBill
}

/** As the component sends it: "" for a bill with no items. */
const billText = (bill: NepaliBill) => (bill.items.length ? JSON.stringify(bill) : "")

class BillMaker extends Field {
  static observedAttributes = [...Field.observedAttributes, "vat-percent"]
  protected typed = true
  protected labels = "fieldset"
  protected messages: [string, string] = ["Please add an item.", "सामान थप्नुहोस्"]
  /** A buyer may be written before the first item, which the text does not hold. */
  private bill: NepaliBill | undefined

  get value(): string {
    return super.value
  }
  set value(value: unknown) {
    this.bill = undefined
    super.value = value
  }
  formResetCallback() {
    this.bill = undefined
    super.formResetCallback()
  }

  protected read(text: string) {
    const bill = readBill(text)
    if (!bill) bad(this)
    return bill ? billText(bill) : text
  }
  protected readable(value: string) {
    return Boolean(readBill(value))
  }
  protected view(value: string) {
    const bill = this.bill && billText(this.bill) === value ? this.bill : readBill(value)
    const vat = this.getAttribute("vat-percent")
    return (
      <NepaliBillMaker
        {...this.common}
        value={bill ?? { items: [] }}
        vatPercent={vat && Number(vat) >= 0 && Number(vat) <= 100 ? Number(vat) : undefined}
        onValueChange={(bill) => {
          this.bill = bill
          this.picked(billText(bill))
          this.draw()
        }}
      />
    )
  }
}

define("nui-bill-maker", BillMaker)
