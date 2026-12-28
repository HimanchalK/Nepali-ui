"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import type { Sample } from "@/lib/samples"
import type { NepaliBill } from "@/registry/nepali/lib/nepali-bill"
import { NepaliBillMaker } from "@/registry/nepali/ui/nepali-bill-maker"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

const getBill = (say: (sample: Sample) => string): NepaliBill => ({
  items: [
    { name: say("Basmati rice"), rate: 1850, quantity: 2, unit: say("sacks"), exempt: true },
    { name: say("Pressure cooker"), rate: 2400 },
  ],
  discount: "5%",
  customer: { name: say("Sita Shrestha") },
})

export function BillMakerDemo() {
  const { locale } = useLanguage()
  // In the other language it starts anew, with the names in that one.
  return <WithReceipt key={locale} />
}

function WithReceipt() {
  const { locale, say } = useLanguage()
  const [bill, setBill] = React.useState(() => getBill(say))
  return (
    <div className="flex w-full flex-col items-center gap-10">
      <NepaliBillMaker
        locale={locale}
        value={bill}
        onValueChange={setBill}
        vatPercent={13}
      />
      <NepaliReceipt
        {...bill}
        locale={locale}
        seller={{
          name: say("Shree Ganesh Stores"),
          address: say("Suryabinayak, Bhaktapur"),
          pan: "300000000",
        }}
        date="2026-12-28"
        vatPercent={13}
      />
    </div>
  )
}

export function PlainBillDemo() {
  const { locale } = useLanguage()
  return <NepaliBillMaker locale={locale} />
}
