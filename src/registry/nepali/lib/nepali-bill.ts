import { MAX_AMOUNT } from "@/registry/nepali/lib/nepali-amount"
import {
  getDiscountPercent,
  getReceiptTotals,
  type ReceiptDiscount,
  type ReceiptItem,
  type ReceiptOptions,
} from "@/registry/nepali/lib/nepali-receipt"

export interface BillCustomer {
  name: string
  address?: string
  phone?: string
  /** PAN or VAT number, in plain digits. */
  pan?: string
}

/** What is written in a bill. `<NepaliReceipt {...bill} />` draws it. */
export interface NepaliBill {
  /** A rate of 0 means that none was written yet. */
  items: ReceiptItem[]
  /** In rupees, or a part of the bill, such as "5%". */
  discount?: ReceiptDiscount
  customer?: BillCustomer
}

/** Nine digits. No rule to tell a real number from a made-up one is published. */
export const isPanFormat = (pan: string) => /^\d{9}$/.test(pan)

/** What is wrong or missing in one item, or undefined. */
export function getItemProblem({ name, rate, quantity = 1 }: ReceiptItem) {
  if (!name.trim()) return "name"
  if (!(quantity > 0)) return "quantity"
  if (!(rate > 0)) return "rate"
}

/** True for a discount below nothing, or above what the items come to. */
export function isDiscountWrong({ items, discount = 0 }: NepaliBill) {
  const percent = getDiscountPercent(discount)
  return percent === undefined
    ? !(Number(discount) >= 0 && Number(discount) <= getReceiptTotals(items).subtotal)
    : !(percent >= 0 && percent <= 100)
}

/** True for a bill with items, where nothing is missing or can't be right. */
export function isBillReady(
  bill: NepaliBill,
  options?: Omit<ReceiptOptions, "discount">
) {
  const { items, discount, customer } = bill
  return (
    items.length > 0 &&
    !items.some(getItemProblem) &&
    !isDiscountWrong(bill) &&
    getReceiptTotals(items, { ...options, discount }).total <= MAX_AMOUNT &&
    (!customer ||
      (customer.name.trim() !== "" &&
        (!customer.pan || isPanFormat(customer.pan))))
  )
}
