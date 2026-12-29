import { printReceipt } from "@/registry/nepali/lib/nepali-receipt-print"
import type { ReceiptDiscount } from "@/registry/nepali/lib/nepali-receipt"
import { NepaliReceipt, type ReceiptParty } from "@/registry/nepali/ui/nepali-receipt"

import { date, isObject, list, number, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

const party = (value: Record<string, unknown>): ReceiptParty => ({
  name: text(value.name) ?? "",
  address: text(value.address),
  phone: text(value.phone),
  pan: text(value.pan),
})

/** A bill with a wrong amount is worse than none. */
function amount(value: unknown, name: string) {
  const read = number(value)
  if (read === undefined) throw new Error(`\`${name}\` is not a number`)
  return read
}

const optional = (value: unknown, name: string) =>
  value == null || value === "" ? undefined : amount(value, name)

function discountOf(value: unknown): ReceiptDiscount | undefined {
  if (typeof value !== "string" || !value.trim().endsWith("%")) return optional(value, "discount")
  return `${amount(value.trim().slice(0, -1), "discount")}%`
}

/** The keys are the component's props. */
function billOf(bill: unknown) {
  if (!isObject(bill) || !isObject(bill.seller)) throw new Error("`bill` is not a bill with a `seller`")
  return {
    layout: bill.layout === "sheet" ? ("sheet" as const) : ("roll" as const),
    title: text(bill.title),
    seller: party(bill.seller),
    number: text(bill.number),
    date: date(bill.date) ?? "",
    issueDate: date(bill.issueDate) || undefined,
    customer: isObject(bill.customer) ? party(bill.customer) : text(bill.customer),
    items: list(bill.items, "items").map((item) => ({
      name: text(item.name) ?? "",
      detail: text(item.detail),
      hsCode: text(item.hsCode),
      rate: amount(item.rate, "rate"),
      quantity: optional(item.quantity, "quantity"),
      unit: text(item.unit),
      exempt: Boolean(item.exempt),
    })),
    discount: discountOf(bill.discount),
    vatPercent: optional(bill.vatPercent, "vatPercent"),
    ratesIncludeVat: Boolean(bill.ratesIncludeVat),
    paidBy: text(bill.paidBy),
    received: optional(bill.received, "received"),
    copy: optional(bill.copy, "copy"),
    signature: Boolean(bill.signature),
    note: text(bill.note),
  }
}

const Shown = shown({
  data: ["bill"],
  view: ({ data, locale }) => (data.bill == null ? null : <NepaliReceipt {...billOf(data.bill)} locale={locale} />),
})

define(
  "nui-receipt",
  class extends Shown {
    /** The print dialog for the bill alone. `paper` is a CSS page size, such as "80mm 200mm". */
    print(paper?: string) {
      // The tag, not the bill in it: the page's styles don't reach into a shadow root.
      if (this.shadowRoot!.querySelector("article")) printReceipt(this, paper)
    }
  }
)
