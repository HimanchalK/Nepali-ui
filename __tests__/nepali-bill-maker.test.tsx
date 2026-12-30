import * as React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"

import { isBillReady, type NepaliBill } from "@/registry/nepali/lib/nepali-bill"
import { NepaliBillMaker, type NepaliBillMakerProps } from "@/registry/nepali/ui/nepali-bill-maker"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

const BILL: NepaliBill = {
  items: [
    { name: "Rice", rate: 3000, exempt: true, unit: "kg", hsCode: "1006" },
    { name: "Soap", rate: 1000 },
  ],
}
const type = (field: Element, value: string) => fireEvent.change(field, { target: { value } })
const row = (n: number) => within(screen.getByRole("group", { name: new RegExp(`^Item ${n}\\b`) }))
const rows = () => document.querySelectorAll("[data-slot=bill-item]")
const enter = () => fireEvent.keyDown(document.activeElement!, { key: "Enter" })
const totals = () => document.querySelector("[data-slot=bill-totals]")!.textContent
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }))

/** A parent that hands back a copy, as form libraries do. */
function Controlled({ start = { items: [] }, onChange, ...props }: Omit<NepaliBillMakerProps, "value"> & { start?: NepaliBill; onChange?: (bill: NepaliBill) => void }) {
  const [bill, setBill] = React.useState(start)
  return (
    <>
      <NepaliBillMaker {...props} value={JSON.parse(JSON.stringify(bill))} onValueChange={(next) => { setBill(next); onChange?.(next) }} />
      <button onClick={() => setBill(start)}>Other bill</button>
    </>
  )
}

test("writes a bill, and leaves out the blank rows", () => {
  const onChange = jest.fn()
  render(<Controlled onChange={onChange} />)
  type(row(1).getByLabelText("Item"), "Sugar ")
  expect(onChange).toHaveBeenLastCalledWith({ items: [{ name: "Sugar", rate: 0 }] })
  expect(row(1).getByLabelText("Item")).toHaveValue("Sugar ")
  type(row(1).getByLabelText("Quantity"), "१.५")
  type(row(1).getByLabelText("Rate"), "95")
  press("Add item")
  expect(row(2).getByLabelText("Item")).toHaveFocus()
  type(screen.getByLabelText("Buyer’s name"), "Sita")
  type(screen.getByLabelText("Buyer’s PAN"), "३०० ०००-०००")
  expect(onChange).toHaveBeenLastCalledWith({
    items: [{ name: "Sugar", quantity: 1.5, rate: 95 }],
    customer: { name: "Sita", pan: "300000000" },
  })
  expect(rows()).toHaveLength(2)
  expect(totals()).toContain("Rs. 142.50")
  expect(totals()).toContain("One hundred forty-two rupees and fifty paisa only")
})

test("keeps the field, and its focus, from the first letter on", () => {
  render(<NepaliBillMaker defaultValue={BILL} />)
  const field = row(2).getByLabelText("Quantity")
  act(() => field.focus())
  type(field, "0.")
  expect(field).toHaveValue("0.")
  type(field, "0.25")
  expect(field).toHaveValue("0.25")
  expect(field).toHaveFocus()
  type(field, "-3")
  expect(field).toHaveValue("0.25")
  type(field, "0.2505")
  expect(field).toHaveValue("0.25")
  type(row(2).getByLabelText("Rate"), "-5")
  expect(row(2).getByLabelText("Rate")).toHaveValue("1,000")
})

test.each([{ vatPercent: 13 }, { vatPercent: 13, ratesIncludeVat: true }, {}])("comes to the same total as the receipt with %j", (vat) => {
  for (const discount of [undefined, 400, "10%"] as const) {
    const bill = { ...BILL, discount }
    const { container, unmount } = render(<><NepaliBillMaker value={bill} {...vat} /><NepaliReceipt {...bill} {...vat} seller={{ name: "Shop" }} date="2026-12-28" /></>)
    const words = container.querySelector("[data-slot=bill-totals]")!.textContent!.split("In words")[1]
    expect(words).toMatch(/only$/)
    expect(container.querySelector("article")).toHaveTextContent(words)
    unmount()
  }
})

test("takes the discount off before VAT, and all of it off the taxable amount", () => {
  render(<NepaliBillMaker value={{ ...BILL, discount: "10%" }} vatPercent={13} />)
  expect(totals()).toContain("Exempt amount2,700.00Taxable amount900.00VAT 13%117.00TotalRs. 3,717.00")
})

test("has nothing left to tax after a discount as large as the bill", () => {
  render(<NepaliBillMaker value={{ items: [{ name: "Soap", rate: 1000 }], discount: 1000 }} vatPercent={13} />)
  expect(totals()).toContain("Taxable amount0.00VAT 13%0.00TotalRs. 0.00")
  expect(screen.queryByRole("alert")).toBeNull()
})

test("empties the discount when its kind changes, and tells when it is too much", () => {
  const onChange = jest.fn()
  render(<Controlled start={{ ...BILL, discount: 500 }} onChange={onChange} />)
  fireEvent.change(screen.getByLabelText("Discount in"), { target: { value: "%" } })
  expect(onChange).toHaveBeenLastCalledWith(BILL)
  expect(screen.getByLabelText("Discount")).toHaveValue("")
  type(screen.getByLabelText("Discount"), "१२.५")
  expect(onChange).toHaveBeenLastCalledWith({ ...BILL, discount: "12.5%" })
  type(screen.getByLabelText("Discount"), "150")
  expect(screen.getByRole("alert")).toHaveTextContent("more than the bill")
})

test("Enter goes on, adds a row at the end, and never submits", () => {
  const onSubmit = jest.fn((event: React.FormEvent) => event.preventDefault())
  render(<form onSubmit={onSubmit}><NepaliBillMaker defaultValue={{ items: [{ name: "Soap", rate: 5 }] }} vatPercent={13} /></form>)
  act(() => screen.getByLabelText("Buyer’s name").focus())
  for (const label of ["Buyer’s PAN", "Item", "Quantity", "Rate"]) {
    // False when the browser is kept from doing its own thing.
    expect(enter()).toBe(false)
    expect(screen.getByLabelText(label)).toHaveFocus()
  }
  enter()
  expect(row(2).getByLabelText("Item")).toHaveFocus()
  expect(fireEvent.keyDown(document.activeElement!, { key: "Enter", isComposing: true })).toBe(false)
  expect(row(2).getByLabelText("Item")).toHaveFocus()
  enter()
  expect(screen.getByLabelText("Discount")).toHaveFocus()
  expect(rows()).toHaveLength(2)
  type(row(2).getByLabelText("Item"), "Tea")
  act(() => row(2).getByLabelText("No VAT").focus())
  enter()
  expect(rows()).toHaveLength(3)
  expect(fireEvent.keyDown(screen.getByRole("button", { name: "Add item" }), { key: "Enter" })).toBe(true)
})

test("removes rows, keeps the focus near, and brings them back in order", () => {
  const onChange = jest.fn()
  render(<Controlled start={BILL} onChange={onChange} />)
  press("Remove: Rice")
  expect(screen.getByRole("button", { name: "Remove: Soap" })).toHaveFocus()
  expect(screen.getByRole("status")).toHaveTextContent("Removed: Rice")
  press("Remove: Soap")
  expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus()
  expect(rows()).toHaveLength(1)
  expect(onChange).toHaveBeenLastCalledWith({ items: [] })
  type(row(1).getByLabelText("Item"), "Tea")
  press("Undo: Soap")
  press("Undo: Rice")
  expect(onChange.mock.lastCall[0].items.map(({ name }: { name: string }) => name)).toEqual(["Rice", "Soap", "Tea"])
  expect(onChange.mock.lastCall[0].items[0]).toEqual(BILL.items[0])
  expect(screen.getByRole("button", { name: "Remove: Rice" })).toHaveFocus()
})

test("finds its fields in a shadow root, and in Nepali says so", () => {
  const host = document.body.appendChild(document.createElement("div"))
  const root = host.attachShadow({ mode: "open" })
  const place = root.appendChild(document.createElement("div"))
  const { unmount } = render(<NepaliBillMaker locale="ne" defaultValue={BILL} />, { container: place })
  expect(place.firstElementChild).toHaveAttribute("lang", "ne")
  const button = (text: string) => [...place.querySelectorAll("button")].find((el) => (el.getAttribute("aria-label") ?? el.textContent)!.includes(text))!
  fireEvent.click(button("सामान थप्नुहोस्"))
  expect(root.activeElement!.id).toMatch(/-name-2$/)
  fireEvent.click(button("Rice"))
  expect(root.activeElement!.id).toMatch(/-remove-1$/)
  unmount()
  host.remove()
})

test("a refused letter in the quantity keeps what was selected", () => {
  render(<NepaliBillMaker defaultValue={{ items: [{ name: "Tea", rate: 5, quantity: 12 }] }} />)
  const field = screen.getByLabelText<HTMLInputElement>("Quantity")
  // "x" over the whole text.
  act(() => field.focus())
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, "x")
  field.setSelectionRange(1, 1)
  fireEvent.input(field)
  expect([field.value, field.selectionStart, field.selectionEnd]).toEqual(["12", 0, 2])
})

test("another bill from outside drops the blank rows and the undo", () => {
  render(<Controlled start={BILL} />)
  press("Remove: Rice")
  press("Add item")
  expect(rows()).toHaveLength(2)
  press("Other bill")
  expect(rows()).toHaveLength(2)
  expect(row(1).getByLabelText("Item")).toHaveValue("Rice")
  expect(screen.queryByRole("button", { name: /Undo/ })).toBeNull()
})

test("keeps what has no field, until the name is emptied for another", () => {
  const onChange = jest.fn()
  render(<Controlled start={{ ...BILL, customer: { name: "Sita", pan: "300000000", phone: "9800000000" } }} onChange={onChange} />)
  type(row(1).getByLabelText("Rate"), "3100")
  expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
    items: [{ ...BILL.items[0], rate: 3100 }, BILL.items[1]],
    customer: { name: "Sita", pan: "300000000", phone: "9800000000" },
  }))
  type(row(1).getByLabelText("Item"), "")
  type(screen.getByLabelText("Buyer’s name"), "")
  expect(screen.getByLabelText("Buyer’s PAN")).toHaveValue("")
  type(screen.getByLabelText("Buyer’s name"), "Hari")
  expect(onChange).toHaveBeenLastCalledWith({
    items: [{ name: "", rate: 3100, exempt: true }, BILL.items[1]],
    customer: { name: "Hari" },
  })
})

test("the browser stops a form with an unfinished bill", () => {
  render(<form><NepaliBillMaker name="bill" required /></form>)
  const form = document.querySelector("form")!
  const sent = () => new FormData(form).get("bill")
  expect(form.checkValidity()).toBe(false)
  expect(row(1).getByLabelText("Item")).not.toHaveAttribute("aria-invalid")
  expect(sent()).toBe("")
  type(row(1).getByLabelText("Item"), "Soap")
  expect((row(1).getByLabelText("Rate") as HTMLInputElement).validationMessage).toBe("Write a rate above 0.")
  expect(row(1).getByLabelText("Rate")).toHaveAttribute("aria-invalid", "true")
  type(row(1).getByLabelText("Rate"), "65")
  press("Add item")
  expect(form.checkValidity()).toBe(true)
  type(row(1).getByLabelText("Quantity"), "0")
  expect(form.checkValidity()).toBe(false)
  type(row(1).getByLabelText("Quantity"), "")
  type(screen.getByLabelText("Buyer’s PAN"), "12345678")
  expect(form.checkValidity()).toBe(false)
  type(screen.getByLabelText("Buyer’s PAN"), "123456789")
  expect(form.checkValidity()).toBe(false) // whose is it?
  type(screen.getByLabelText("Buyer’s name"), "Sita")
  expect(form.checkValidity()).toBe(true)
  expect(JSON.parse(sent() as string)).toEqual({ items: [{ name: "Soap", rate: 65 }], customer: { name: "Sita", pan: "123456789" } })
})

test("a reset brings back the first bill", () => {
  jest.useFakeTimers()
  render(<form><NepaliBillMaker defaultValue={BILL} /></form>)
  press("Remove: Rice")
  act(() => {
    document.querySelector("form")!.reset()
    jest.runAllTimers()
  })
  expect(row(1).getByLabelText("Item")).toHaveValue("Rice")
  jest.useRealTimers()
})

test("is written in Nepali, takes a bill of null, and can be disabled", () => {
  const { rerender } = render(<NepaliBillMaker locale="ne" value={BILL} vatPercent={13} />)
  expect(totals()).toContain("रु. ४,१३०.००")
  expect(screen.getAllByLabelText("दर")[1]).toHaveValue("१,०००")
  rerender(<NepaliBillMaker locale="ne" value={null} disabled />)
  expect(rows()).toHaveLength(1)
  for (const field of screen.getAllByRole("textbox")) expect(field).toBeDisabled()
})

test("says when a bill is too much to add up", () => {
  render(<NepaliBillMaker value={{ items: [{ name: "Gold", rate: 9_000_000_000_000, quantity: 9 }] }} />)
  expect(screen.getByRole("alert")).toHaveTextContent("too much")
})

test("isBillReady finds what is missing outside a form", () => {
  expect(isBillReady({ ...BILL, discount: "10%", customer: { name: "Sita" } }, { vatPercent: 13 })).toBe(true)
  const item = BILL.items[0]
  for (const bad of [
    { items: [] },
    { items: [{ ...item, name: " " }] },
    { items: [{ ...item, rate: 0 }] },
    { items: [{ ...item, rate: -1 }] },
    { items: [{ ...item, rate: NaN }] },
    { items: [{ ...item, quantity: -2 }] },
    { items: [{ ...item, rate: 9e12, quantity: 9 }] },
    { ...BILL, discount: 4001 },
    { ...BILL, discount: -1 },
    { ...BILL, discount: "101%" as const },
    { ...BILL, customer: { name: "", pan: "123456789" } },
    { ...BILL, customer: { name: "Sita", pan: "12345678" } },
  ]) expect(isBillReady(bad)).toBe(false)
})
