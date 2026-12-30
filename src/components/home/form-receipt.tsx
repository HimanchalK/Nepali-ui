"use client"

import { useLanguage } from "@/lib/language"
import {
  formatShortAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import type { NepaliName } from "@/registry/nepali/ui/nepali-name-input"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

/** What the form of the home page turns into: a receipt of what was entered. */
export function FormReceipt({
  name,
  date,
  address,
  amount,
}: {
  name: NepaliName
  /** "today" stands for the day it is where the page is read. */
  date: Date | "today"
  address: NepaliAddress
  amount: number
}) {
  const { locale, say } = useLanguage()
  return (
    <NepaliReceipt
      animated
      locale={locale}
      title={say("Receipt")}
      seller={{ name: say("Sample Savings Cooperative") }}
      date={date === "today" ? new Date() : date}
      customer={{
        name: name[locale].trim(),
        address: formatShortAddress(address, locale),
      }}
      items={[{ name: say("Savings"), rate: amount }]}
      note={say("Only a demo")}
      // It comes out of a red bar, like the one the form hangs from.
      className="break-words before:bg-brand"
    />
  )
}
