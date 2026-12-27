"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import { useToday } from "@/registry/nepali/lib/use-now"
import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"

/** Starts on today, which is only known in the browser. */
export function ConverterDemo() {
  const { locale } = useLanguage()
  const today = useToday("Asia/Kathmandu")
  // Null until something is entered.
  const [date, setDate] = React.useState<Date | null | undefined>(null)
  return (
    <NepaliDateConverter
      value={date === null ? today : date}
      onValueChange={setDate}
      timeZone="Asia/Kathmandu"
      locale={locale}
    />
  )
}
