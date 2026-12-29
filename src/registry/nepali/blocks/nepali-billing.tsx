"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { isBillReady, type NepaliBill } from "@/registry/nepali/lib/nepali-bill"
import { toDateText } from "@/registry/nepali/lib/nepali-date"
import { printReceipt } from "@/registry/nepali/lib/nepali-receipt-print"
import { NEPAL_TIME_ZONE } from "@/registry/nepali/lib/nepali-relative-time"
import { useToday } from "@/registry/nepali/lib/use-now"
import { NepaliBillMaker } from "@/registry/nepali/ui/nepali-bill-maker"
import {
  NepaliReceipt,
  type NepaliReceiptProps,
} from "@/registry/nepali/ui/nepali-receipt"

const TEXT = {
  en: {
    save: "Save bill",
    print: "Print",
    next: "New bill",
    unready: "Every item needs a name and a rate. Check the discount and the PAN too.",
    failed: "The bill was not saved. Check your connection and try again.",
  },
  ne: {
    save: "बिल सुरक्षित गर्नुहोस्",
    print: "प्रिन्ट गर्नुहोस्",
    next: "नयाँ बिल",
    unready: "हरेक सामानको नाम र दर चाहिन्छ। छुट र प्यान पनि जाँच्नुहोस्।",
    failed: "बिल सुरक्षित भएन। इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।",
  },
}

const EMPTY: NepaliBill = { items: [] }

export interface NepaliBillingProps
  extends Pick<
    NepaliReceiptProps,
    "seller" | "title" | "layout" | "vatPercent" | "ratesIncludeVat" | "locale"
  > {
  /**
   * Saves the bill of a day, "2026-12-29" in AD, and gives its number. Work the
   * total out again on the server. If the reply is lost, the same bill comes
   * again with the same key: give the number it already has.
   */
  saveBill: (
    bill: NepaliBill,
    date: string,
    key: string
  ) => Promise<string | number>
  /** A CSS page size to print on, such as "A5" or "80mm 200mm". */
  paper?: string
  className?: string
}

/**
 * Write a bill, save it, print it, start the next. It can be printed once it
 * has the number that `saveBill` gives, and is not edited after that.
 */
export function NepaliBilling({
  saveBill,
  paper,
  className,
  locale = "en",
  ...receipt
}: NepaliBillingProps) {
  const text = TEXT[locale]
  const { vatPercent, ratesIncludeVat } = receipt
  const today = toDateText(useToday(NEPAL_TIME_ZONE) ?? undefined)
  const [bill, setBill] = React.useState(EMPTY)
  const [saved, setSaved] = React.useState<{ number: string | number; date: string }>()
  const [error, setError] = React.useState<string>()
  const [isBusy, setBusy] = React.useState(false)
  /**
   * The same for every try of one bill, also after midnight. Made on saving, as
   * Next.js takes no random value while it renders.
   */
  const attempt = React.useRef<{ key: string; date: string }>(undefined)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const receiptRef = React.useRef<HTMLElement>(null)
  const date = saved?.date ?? today

  function change(bill: NepaliBill) {
    setBill(bill)
    attempt.current = undefined
    setError(undefined)
  }

  async function save() {
    if (isBusy || !today) return
    if (!isBillReady(bill, { vatPercent, ratesIncludeVat })) {
      return setError(text.unready)
    }
    const { key, date } = (attempt.current ??= {
      key: Date.now().toString(36) + Math.random().toString(36).slice(2),
      date: today,
    })
    setBusy(true)
    setError(undefined)
    try {
      setSaved({ number: await saveBill(bill, date, key), date })
    } catch {
      setError(text.failed)
    }
    setBusy(false)
  }

  return (
    <div ref={rootRef} className={className}>
      <NepaliBillMaker
        locale={locale}
        value={bill}
        onValueChange={change}
        vatPercent={vatPercent}
        ratesIncludeVat={ratesIncludeVat}
        disabled={isBusy || saved !== undefined}
      />
      <div className="flex flex-wrap items-center gap-2 py-6">
        {saved ? (
          <>
            {/* The button that had the focus is gone. */}
            <Button autoFocus onClick={() => printReceipt(receiptRef.current, paper)}>
              {text.print}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                change(EMPTY)
                setSaved(undefined)
                requestAnimationFrame(() =>
                  rootRef.current?.querySelector("input")?.focus()
                )
              }}
            >
              {text.next}
            </Button>
          </>
        ) : (
          <Button aria-disabled={isBusy} onClick={save}>
            {text.save}
          </Button>
        )}
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      </div>
      {date && bill.items.length > 0 && (
        <NepaliReceipt
          {...receipt}
          {...bill}
          ref={receiptRef}
          locale={locale}
          number={saved?.number}
          date={date}
        />
      )}
    </div>
  )
}
