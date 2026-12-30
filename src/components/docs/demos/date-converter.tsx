"use client"

import * as React from "react"

import { CopyButton } from "@/components/site/copy-button"
import { useLanguage } from "@/lib/language"
import { formatBSDate, toDateText } from "@/registry/nepali/lib/nepali-date"
import { useToday } from "@/registry/nepali/lib/use-now"
import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"

/** Starts on today, which is only known in the browser. */
export function ConverterDemo() {
  const { locale } = useLanguage()
  const today = useToday("Asia/Kathmandu")
  // Null until something is entered.
  const [date, setDate] = React.useState<Date | null | undefined>(null)
  const shown = date === null ? today : date
  return (
    <div className="w-full max-w-lg">
      <NepaliDateConverter
        value={shown}
        onValueChange={setDate}
        timeZone="Asia/Kathmandu"
        locale={locale}
      />
      {shown && (
        <ul className="mt-3 flex flex-wrap gap-x-6">
          {[
            ["BS", formatBSDate(shown, "yyyy-MM-dd")],
            ["AD", toDateText(shown)!],
          ].map(([era, text]) => (
            <li key={era} className="flex items-center gap-1.5">
              <span className="text-muted-foreground">{era}</span> {text}
              <CopyButton text={text} label={`Copy the ${era} date`} className="pointer-coarse:size-11" />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
