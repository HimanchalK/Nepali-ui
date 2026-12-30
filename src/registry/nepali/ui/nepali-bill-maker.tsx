"use client"

import * as React from "react"
import { cn } from "cn"
import { PlusIcon, Trash2Icon, Undo2Icon } from "lucide-react"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import {
  MAX_AMOUNT,
  RUPEE_SIGN,
  amountInWords,
  groupDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-amount"
import {
  getItemProblem,
  isDiscountWrong,
  isPanFormat,
  type BillCustomer,
  type NepaliBill,
} from "@/registry/nepali/lib/nepali-bill"
import {
  fromDevanagariDigits,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-digits"
import {
  getDiscountPercent,
  getReceiptTotals,
  type ReceiptItem,
} from "@/registry/nepali/lib/nepali-receipt"
import { putBack } from "@/registry/nepali/lib/put-back"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"

export interface NepaliBillMakerProps {
  /** Controls the bill. Pass null for an empty one. */
  value?: NepaliBill | null
  defaultValue?: NepaliBill
  onValueChange?: (bill: NepaliBill) => void
  /** Such as 13. Without it there is no VAT. */
  vatPercent?: number
  /** The rates have VAT in them already, as the price on a packet does. */
  ratesIncludeVat?: boolean
  /** Name in a form, which receives the bill as JSON. */
  name?: string
  /** Stops a form from submitting without an item. */
  required?: boolean
  disabled?: boolean
  /** Language of the words and digits: English or Nepali. */
  locale?: NepaliLocale
  id?: string
  className?: string
  "aria-describedby"?: string
}

const TEXT = {
  en: {
    bill: "Bill",
    customer: "Buyer’s name",
    pan: "Buyer’s PAN",
    panHint: "9 digits, if there is one",
    item: "Item",
    quantity: "Quantity",
    rate: "Rate",
    noVat: "No VAT",
    add: "Add item",
    remove: "Remove",
    removed: "Removed",
    undo: "Undo",
    discount: "Discount",
    discountIn: "Discount in",
    subtotal: "Subtotal",
    exempt: "Exempt amount",
    taxable: "Taxable amount",
    vat: "VAT",
    total: "Total",
    included: "In this total",
    words: "In words",
    needs: { name: "Write a name.", quantity: "Write a quantity above 0.", rate: "Write a rate above 0." },
    discountWrong: "The discount is more than the bill.",
    tooMuch: "This is too much for one bill.",
  },
  ne: {
    bill: "बिल",
    customer: "क्रेताको नाम",
    pan: "क्रेताको प्यान नं.",
    panHint: "भएमा, ९ अङ्कको",
    item: "विवरण",
    quantity: "परिमाण",
    rate: "दर",
    noVat: "कर नलाग्ने",
    add: "सामान थप्नुहोस्",
    remove: "हटाउनुहोस्",
    removed: "हटाइयो",
    undo: "फिर्ता ल्याउनुहोस्",
    discount: "छुट",
    discountIn: "छुटको एकाइ",
    subtotal: "जम्मा",
    exempt: "कर नलाग्ने रकम",
    taxable: "कर लाग्ने रकम",
    vat: "मू.अ.कर",
    total: "कुल जम्मा",
    included: "यसमा समावेश",
    words: "अक्षरेपी",
    needs: { name: "नाम लेख्नुहोस्।", quantity: "० भन्दा बढी परिमाण लेख्नुहोस्।", rate: "० भन्दा बढी दर लेख्नुहोस्।" },
    discountWrong: "छुट बिलको रकमभन्दा बढी भयो।",
    tooMuch: "एउटा बिलका लागि यो रकम धेरै भयो।",
  },
}

/** An item while it is being written. Without a rate, it may still be blank. */
type DraftItem = Omit<ReceiptItem, "rate"> & { rate?: number }

interface Row {
  id: number
  item: DraftItem
}

/** All that is in the fields, with the blank rows that the bill leaves out. */
interface Draft {
  rows: Row[]
  /** For undo, the last one at the end. */
  removed: { row: Row; index: number }[]
  isPercent: boolean
  discount?: number
  customer: BillCustomer
}

const isBlank = ({ item }: Row) =>
  !item.name.trim() && item.rate === undefined && item.quantity === undefined

function toDraft(bill: NepaliBill): Draft {
  const { discount, customer } = bill
  const items: DraftItem[] = bill.items.length ? bill.items : [{ name: "" }]
  return {
    rows: items.map((item, id) => ({
      id,
      item: { ...item, rate: item.rate || undefined },
    })),
    removed: [],
    isPercent: typeof discount === "string",
    discount: getDiscountPercent(discount) ?? ((discount as number) || undefined),
    // The receipt takes a name alone too.
    customer:
      typeof customer === "string"
        ? { name: customer }
        : { ...customer, name: customer?.name ?? "" },
  }
}

function toBill({ rows, isPercent, discount, customer }: Draft): NepaliBill {
  const { pan, ...buyer } = customer
  const name = buyer.name.trim()
  return {
    items: rows
      .filter((row) => !isBlank(row))
      .map(({ item }) => ({
        ...item,
        name: item.name.trim(),
        rate: item.rate ?? 0,
      })),
    ...(discount && { discount: isPercent ? (`${discount}%` as const) : discount }),
    ...((name || pan) && { customer: { ...buyer, name, ...(pan && { pan }) } }),
  }
}

const isSame = (a: NepaliBill, b: NepaliBill) =>
  JSON.stringify(a) === JSON.stringify(b)

/** Digits in either script to plain ones, or null: "१.५" gives "1.5". */
const cleanDecimal = (decimals: number) => {
  const pattern = new RegExp(`^\\d{0,7}(\\.\\d{0,${decimals}})?$`)
  return (text: string) => {
    const plain = fromDevanagariDigits(text).replace(/[,\s]/g, "")
    if (!pattern.test(plain)) return null
    return plain.replace(/^0+(?=\d)/, "").replace(/^\./, "0.")
  }
}
const cleanQuantity = cleanDecimal(3)
const cleanPercent = cleanDecimal(2)

function cleanPan(text: string) {
  const plain = fromDevanagariDigits(text).replace(/[\s-]/g, "")
  return /^\d{0,9}$/.test(plain) ? plain : null
}

/**
 * A form to write a bill in: items with a quantity and rate, a discount, VAT,
 * and the buyer. It adds up as `NepaliReceipt` does, which draws its value.
 */
export function NepaliBillMaker(props: NepaliBillMakerProps) {
  const {
    value,
    defaultValue,
    onValueChange,
    vatPercent,
    ratesIncludeVat = false,
    name,
    required,
    disabled,
    locale = "en",
    id,
    className,
    "aria-describedby": ariaDescribedby,
  } = props
  const text = TEXT[locale]
  const uid = React.useId()
  const rootRef = React.useRef<HTMLFieldSetElement>(null)
  const [internal, setInternal] = React.useState(defaultValue)
  const [stored, setStored] = React.useState<Draft | null>(null)
  /** The row or field with the focus, which is not told what it lacks yet. */
  const [active, setActive] = React.useState<string>()
  useFormReset(rootRef, () => {
    setInternal(defaultValue)
    setStored(null)
  })

  // The draft counts until another bill comes from outside. By its contents,
  // since a form library may hand back a copy.
  const given = toDraft(("value" in props ? value : internal) ?? { items: [] })
  const draft = stored && isSame(toBill(stored), toBill(given)) ? stored : given
  const { rows, removed, isPercent, customer } = draft
  const bill = toBill(draft)

  function update(part: Partial<Draft>) {
    const next = { ...draft, ...part }
    const nextBill = toBill(next)
    setStored(next)
    if (isSame(nextBill, bill)) return
    setInternal(nextBill)
    onValueChange?.(nextBill)
  }

  const digits = (value: string | number) =>
    locale === "ne" ? toDevanagariDigits(value) : String(value)
  const money = (value: number) =>
    value <= MAX_AMOUNT ? groupDigits(value.toFixed(2), locale) : "—"

  const hasVat = vatPercent !== undefined
  const totals = getReceiptTotals(bill.items, {
    discount: bill.discount,
    vatPercent,
    ratesIncludeVat,
  })
  const vatLines = hasVat && (
    <>
      {totals.exempt > 0 && (
        <Sum name={text.exempt}>{money(totals.exempt)}</Sum>
      )}
      <Sum name={text.taxable}>{money(totals.taxable)}</Sum>
      <Sum name={`${text.vat} ${digits(vatPercent)}%`}>{money(totals.vat)}</Sum>
    </>
  )

  // By the id of the field. Told by the browser when a form is submitted.
  const problems: Record<string, string | undefined> = {}
  const isTooMuch = Math.max(totals.subtotal, totals.total) > MAX_AMOUNT
  const wrongSum = isTooMuch
    ? text.tooMuch
    : isDiscountWrong(bill)
      ? text.discountWrong
      : undefined
  problems[`${uid}-discount`] = wrongSum
  if (bill.customer && !bill.customer.name)
    problems[`${uid}-customer`] = text.needs.name
  if (customer.pan && !isPanFormat(customer.pan))
    problems[`${uid}-pan`] = text.panHint
  rows.forEach((row, i) => {
    if (isBlank(row) && !(required && i === 0 && !bill.items.length)) return
    const problem = getItemProblem({ ...row.item, rate: row.item.rate ?? 0 })
    if (problem) problems[`${uid}-${problem}-${row.id}`] = text.needs[problem]
  })
  React.useEffect(() => {
    for (const input of rootRef.current!.querySelectorAll("input"))
      input.setCustomValidity(problems[input.id] ?? "")
  })

  /** The id of a field, and whether to show that something is wrong with it. */
  const field = (key: string, isShown = true) => ({
    id: `${uid}-${key}`,
    "aria-invalid": (isShown && !!problems[`${uid}-${key}`]) || undefined,
  })
  // Not from the document, which can't see into a shadow root.
  const fieldAt = (key: string) =>
    rootRef.current!.querySelector<HTMLElement>(`[id="${uid}-${key}"]`)
  const changeItem = (row: Row, item: DraftItem) =>
    update({ rows: rows.map((other) => (other === row ? { ...row, item } : other)) })

  const newId =
    Math.max(...[...rows, ...removed.map(({ row }) => row)].map(({ id }) => id)) + 1

  function add() {
    const id = newId
    // On the page before the focus goes there.
    flushSync(() => update({ rows: [...rows, { id, item: { name: "" } }] }))
    fieldAt(`name-${id}`)?.focus()
  }

  function remove(row: Row) {
    const index = rows.indexOf(row)
    const left = rows.filter((other) => other !== row)
    const next = left[index] ?? left[index - 1]
    flushSync(() =>
      update({
        rows: next ? left : [{ id: newId, item: { name: "" } }],
        removed: isBlank(row) ? removed : [...removed, { row, index }],
      })
    )
    // Not to a text field, which would bring up the keyboard of a phone.
    fieldAt(next ? `remove-${next.id}` : "add")?.focus()
  }

  function undo() {
    const { row, index } = removed.at(-1)!
    // The blank row that took the place of the last one goes again.
    const kept = rows.length === 1 && isBlank(rows[0]) ? [] : rows
    flushSync(() =>
      update({
        rows: [...kept.slice(0, index), row, ...kept.slice(index)],
        removed: removed.slice(0, -1),
      })
    )
    fieldAt(`remove-${row.id}`)?.focus()
  }

  /** Enter goes on to the next field, and never submits the form around it. */
  function handleKeyDown(event: React.KeyboardEvent) {
    const input = event.target
    if (event.key !== "Enter" || !(input instanceof HTMLInputElement)) return
    event.preventDefault()
    // It only ends a word that is being composed.
    if (event.nativeEvent.isComposing) return
    const last = rows.at(-1)!
    const part = input.closest("[data-part]")?.getAttribute("data-part")
    if (part === `${last.id}`) {
      const isEnd =
        input.type === "checkbox" || input.id === `${uid}-rate-${last.id}`
      if (isBlank(last) && (isEnd || rows.length > 1))
        return fieldAt("discount")?.focus()
      if (isEnd) return add()
    }
    const inputs = [...rootRef.current!.querySelectorAll("input")].filter(
      (other) => other === input || !["hidden", "checkbox"].includes(other.type)
    )
    const next = inputs[inputs.indexOf(input) + 1]
    next?.focus()
    next?.select()
  }

  return (
    <fieldset
      ref={rootRef}
      id={id}
      lang={locale}
      disabled={disabled}
      aria-describedby={ariaDescribedby}
      data-slot="nepali-bill-maker"
      onKeyDown={handleKeyDown}
      onFocus={(event) =>
        setActive(event.target.closest<HTMLElement>("[data-part]")?.dataset.part)
      }
      onBlur={() => setActive(undefined)}
      className={cn(
        "@container w-full min-w-0 text-sm",
        // Room for a finger.
        "pointer-coarse:[&_[data-slot=input-group]]:h-11 pointer-coarse:[&_[data-slot=input-group]>input]:h-full pointer-coarse:[&_[data-slot=input]]:h-11 pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_select]:h-11",
        className
      )}
    >
      <legend className="sr-only">{text.bill}</legend>
      <div data-part="customer" className="grid gap-4 @lg:grid-cols-[1fr_12rem]">
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${uid}-customer`}>{text.customer}</Label>
          <Input
            {...field("customer", active !== "customer")}
            autoComplete="off"
            value={customer.name}
            onChange={({ target }) =>
              // Another buyer has another PAN, address and phone.
              update({
                customer: target.value
                  ? { ...customer, name: target.value }
                  : { name: "" },
              })
            }
          />
        </div>
        <div className="min-w-0 space-y-2">
          <Label htmlFor={`${uid}-pan`}>{text.pan}</Label>
          <DigitsInput
            {...field("pan", active !== "customer")}
            aria-describedby={`${uid}-pan-hint`}
            className="peer tabular-nums"
            inputMode="numeric"
            locale={locale}
            clean={cleanPan}
            text={customer.pan ?? ""}
            onTextChange={(pan) => update({ customer: { ...customer, pan } })}
          />
          <p
            id={`${uid}-pan-hint`}
            className="text-muted-foreground peer-aria-invalid:text-destructive"
          >
            {text.panHint}
          </p>
        </div>
      </div>

      <div className="mt-5 divide-y border-y @lg:mt-6">
        {rows.map((row, i) => {
          const { item } = row
          const part = String(row.id)
          const isShown = active !== part && !isBlank(row)
          const problem =
            isShown &&
            getItemProblem({ ...item, rate: item.rate ?? 0 })
          // On a wide screen the labels of the first row stand above them all.
          const label = cn("text-muted-foreground", i > 0 && "@min-[40rem]:sr-only")
          return (
            <div
              key={row.id}
              role="group"
              aria-label={`${text.item} ${digits(i + 1)}${problem ? `. ${text.needs[problem]}` : ""}`}
              data-part={part}
              data-slot="bill-item"
              className={cn(
                "relative grid grid-cols-[7rem_minmax(0,1fr)_2.75rem] items-end gap-x-3 gap-y-2.5 py-4 @min-[40rem]:gap-y-1.5 @min-[40rem]:py-2.5",
                hasVat
                  ? "@min-[40rem]:grid-cols-[minmax(0,1fr)_5rem_8rem_auto_6.5rem_auto]"
                  : "@min-[40rem]:grid-cols-[minmax(0,1fr)_5rem_8rem_6.5rem_auto]"
              )}
            >
              <div className="col-span-2 space-y-1.5 @min-[40rem]:col-span-1">
                <Label htmlFor={`${uid}-name-${part}`} className={label}>
                  {text.item}
                </Label>
                <Input
                  {...field(`name-${part}`, isShown)}
                  autoComplete="off"
                  enterKeyHint="next"
                  value={item.name}
                  onChange={({ target }) =>
                    // Its HS code, unit and details are not those of another item.
                    changeItem(
                      row,
                      target.value
                        ? { ...item, name: target.value }
                        : {
                            name: "",
                            rate: item.rate,
                            quantity: item.quantity,
                            exempt: item.exempt,
                          }
                    )
                  }
                />
              </div>
              <div className="col-start-1 space-y-1.5 @min-[40rem]:col-start-auto">
                <Label htmlFor={`${uid}-quantity-${part}`} className={label}>
                  {text.quantity}
                </Label>
                <DigitsInput
                  {...field(`quantity-${part}`, isShown)}
                  inputMode="decimal"
                  enterKeyHint="next"
                  locale={locale}
                  placeholder={digits(1)}
                  clean={cleanQuantity}
                  text={String(item.quantity ?? "")}
                  onTextChange={(quantity) =>
                    changeItem(row, {
                      ...item,
                      quantity: quantity ? Number(quantity) : undefined,
                    })
                  }
                />
              </div>
              <div className="col-span-2 space-y-1.5 @min-[40rem]:col-span-1">
                <Label htmlFor={`${uid}-rate-${part}`} className={label}>
                  {text.rate}
                </Label>
                <NepaliAmountInput
                  {...field(`rate-${part}`, isShown)}
                  locale={locale}
                  value={item.rate}
                  onValueChange={(rate) => changeItem(row, { ...item, rate })}
                />
              </div>
              {hasVat && (
                <label className="flex items-center gap-2 min-h-9 whitespace-nowrap pointer-coarse:min-h-11">
                  <input
                    type="checkbox"
                    checked={item.exempt ?? false}
                    onChange={({ target }) =>
                      changeItem(row, {
                        ...item,
                        exempt: target.checked || undefined,
                      })
                    }
                    className="size-4 rounded-sm accent-primary outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                  {text.noVat}
                </label>
              )}
              <p
                data-slot="bill-item-amount"
                className="col-span-2 col-start-2 flex min-h-9 items-center justify-end font-medium tabular-nums pointer-coarse:min-h-11 @min-[40rem]:col-span-1 @min-[40rem]:col-start-auto"
              >
                {money(
                  getReceiptTotals([{ ...item, rate: item.rate ?? 0 }]).subtotal
                )}
              </p>
              <Button
                id={`${uid}-remove-${part}`}
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${text.remove}: ${item.name || `${text.item} ${digits(i + 1)}`}`}
                disabled={rows.length === 1 && isBlank(row)}
                onClick={() => remove(row)}
                className="col-start-3 row-start-1 justify-self-end text-muted-foreground pointer-coarse:size-11 @min-[40rem]:col-start-auto @min-[40rem]:row-start-auto"
              >
                <Trash2Icon aria-hidden />
              </Button>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button id={`${uid}-add`} type="button" variant="outline" onClick={add}>
          <PlusIcon aria-hidden />
          {text.add}
        </Button>
        {removed.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            onClick={undo}
            className="max-w-full min-w-0 shrink"
          >
            <Undo2Icon aria-hidden />
            <span className="truncate">
              {text.undo}: {removed.at(-1)!.row.item.name || text.item}
            </span>
          </Button>
        )}
        <p role="status" className="sr-only">
          {removed.length > 0 &&
            `${text.removed}: ${removed.at(-1)!.row.item.name || text.item}`}
        </p>
      </div>

      <div className="mt-6 space-y-3 @lg:ml-auto @lg:w-80">
        <div
          className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-2 gap-y-1.5"
        >
          <Label htmlFor={`${uid}-discount`} className="col-span-2">
            {text.discount}
          </Label>
          {isPercent ? (
            <DigitsInput
              {...field("discount")}
              inputMode="decimal"
              locale={locale}
              placeholder={digits(0)}
              clean={cleanPercent}
              text={String(draft.discount ?? "")}
              onTextChange={(percent) =>
                update({ discount: Number(percent) || undefined })
              }
            />
          ) : (
            <NepaliAmountInput
              {...field("discount")}
              locale={locale}
              value={draft.discount}
              onValueChange={(discount) => update({ discount })}
            />
          )}
          <NativeSelect
            aria-label={text.discountIn}
            value={isPercent ? "%" : "Rs"}
            // 500 rupees are not 500 percent.
            onChange={({ target }) =>
              update({ isPercent: target.value === "%", discount: undefined })
            }
            className="text-base md:text-sm"
          >
            <NativeSelectOption value="Rs">{RUPEE_SIGN[locale]}</NativeSelectOption>
            <NativeSelectOption value="%">%</NativeSelectOption>
          </NativeSelect>
        </div>
        {wrongSum && (
          <p role="alert" className="text-destructive">
            {wrongSum}
          </p>
        )}
        <dl data-slot="bill-totals" className="space-y-1.5 tabular-nums">
          {(hasVat || totals.discount > 0) && (
            <Sum name={text.subtotal}>{money(totals.subtotal)}</Sum>
          )}
          {totals.discount > 0 && (
            <Sum name={text.discount}>−{money(totals.discount)}</Sum>
          )}
          {!ratesIncludeVat && vatLines}
          <div className="flex items-baseline justify-between gap-3 border-t pt-2.5 text-lg font-semibold">
            <dt>{text.total}</dt>
            <dd>
              {RUPEE_SIGN[locale]} {money(totals.total)}
            </dd>
          </div>
          <div className="pt-0.5">
            <dt className="sr-only">{text.words}</dt>
            <dd className="text-muted-foreground">
              {amountInWords(totals.total, locale)}
            </dd>
          </div>
        </dl>
        {ratesIncludeVat && hasVat && (
          <div>
            <p className="mb-1.5 font-medium">{text.included}</p>
            <dl className="space-y-1.5 tabular-nums">{vatLines}</dl>
          </div>
        )}
      </div>
      {name && (
        <input
          type="hidden"
          name={name}
          value={bill.items.length ? JSON.stringify(bill) : ""}
        />
      )}
    </fieldset>
  )
}

/** A field for digits in either script, which keeps "1." while it is typed. */
function DigitsInput({
  text,
  onTextChange,
  clean,
  locale,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  /** In plain digits. */
  text: string
  onTextChange: (text: string) => void
  /** The plain digits of what was typed, or null if it can't be right. */
  clean: (typed: string) => string | null
  locale: NepaliLocale
}) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const isCurrent =
    draft !== null &&
    (draft === text || (draft !== "" && Number(draft) === Number(text)))
  const shown = isCurrent ? draft : text
  const inScript = (plain: string) =>
    locale === "ne" ? toDevanagariDigits(plain) : plain

  function handleChange(input: HTMLInputElement) {
    const typed = input.value
    const cleaned = clean(typed)
    if (cleaned === null) {
      putBack(input, inScript(shown))
      return
    }
    // The digits may change script. Keep the caret where it was.
    const after = typed.length - (input.selectionStart ?? typed.length)
    input.value = inScript(cleaned)
    const at = Math.max(0, cleaned.length - after)
    input.setSelectionRange(at, at)
    setDraft(cleaned)
    onTextChange(cleaned)
  }

  return (
    <Input
      autoComplete="off"
      className="tabular-nums"
      {...props}
      value={inScript(shown)}
      onChange={(event) => handleChange(event.currentTarget)}
      onBlur={() => setDraft(null)}
    />
  )
}

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label className={cn("block leading-none font-medium", className)} {...props} />
  )
}

function Sum({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{name}</dt>
      <dd>{children}</dd>
    </div>
  )
}
