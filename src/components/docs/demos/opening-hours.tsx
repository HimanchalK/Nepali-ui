"use client"

import { useLanguage } from "@/lib/language"
import type { WeekHours } from "@/registry/nepali/lib/nepali-opening-hours"
import { NepaliOpeningHours } from "@/registry/nepali/ui/nepali-opening-hours"

const day = { from: "10:00", to: "17:00" }
const hours: WeekHours = {
  sunday: day,
  monday: day,
  tuesday: day,
  wednesday: day,
  thursday: day,
  friday: { from: "10:00", to: "15:00" },
  saturday: "closed",
}

const winterDay = { from: "10:00", to: "16:00" }
const winter: WeekHours = {
  ...hours,
  sunday: winterDay,
  monday: winterDay,
  tuesday: winterDay,
  wednesday: winterDay,
  thursday: winterDay,
}

const split = [
  { from: "08:00", to: "12:00" },
  { from: "15:00", to: "19:00" },
]
const late = { from: "17:00", to: "02:00" }
const mixed: WeekHours = {
  sunday: split,
  monday: split,
  tuesday: split,
  wednesday: split,
  thursday: late,
  friday: late,
  saturday: "all-day",
}

export function OpeningHoursDemo() {
  const { locale } = useLanguage()
  return <NepaliOpeningHours hours={hours} locale={locale} />
}

export function SpansDemo() {
  const { locale } = useLanguage()
  return <NepaliOpeningHours grouped hours={mixed} locale={locale} />
}

export function DatesDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliOpeningHours
      hours={hours}
      seasons={[{ bs: ["07-16", "10-15"], hours: winter, name: say("Winter hours") }]}
      specialDays={[{ bs: "2083-09-17", hours: "closed", reason: say("Office picnic") }]}
      locale={locale}
    />
  )
}

export function HolidaysDemo() {
  const { locale } = useLanguage()
  return <NepaliOpeningHours hours={hours} holidays locale={locale} />
}
