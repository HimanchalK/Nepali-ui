"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { useLanguage } from "@/lib/language"
import { convertBSToAD, type NepaliDayInfoOf } from "@/registry/nepali/lib/nepali-date"
import { joinDays } from "@/registry/nepali/lib/nepali-day-info"
import { festivalEvents, festivalInfo } from "@/registry/nepali/lib/nepali-festivals"
import { holidayEvents, holidayInfo, holidayStatus } from "@/registry/nepali/lib/nepali-holidays"
import { tithiInfo } from "@/registry/nepali/lib/nepali-tithi"
import { NepaliDayNotes } from "@/registry/nepali/ui/nepali-day-notes"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { NepaliUpcomingDays } from "@/registry/nepali/ui/nepali-upcoming-days"

// As in the demo of the calendar: only a browser knows what day it is.
const NepaliCalendar = dynamic(
  () =>
    import("@/registry/nepali/ui/nepali-calendar").then(
      (module) => module.NepaliCalendar
    ),
  { ssr: false, loading: () => <div className="h-[470px]" /> }
)

/** The month of Tihar, where there is something on most days. */
const TIHAR = convertBSToAD({ year: 2083, month: 6, day: 22 })!

const SOURCES = {
  tithi: tithiInfo,
  holidays: holidayInfo(),
  festivals: festivalInfo,
  all: joinDays(holidayInfo(), festivalInfo, tithiInfo),
} satisfies Record<string, NepaliDayInfoOf>

export function DayInfoDemo({ show }: { show: keyof typeof SOURCES }) {
  const { locale } = useLanguage()
  const [date, setDate] = React.useState<Date | undefined>(TIHAR)
  const dayInfo = SOURCES[show]
  return (
    <NepaliCalendar
      mode="single"
      defaultMonth={TIHAR}
      selected={date}
      onSelect={setDate}
      dayInfo={dayInfo}
      footer={<NepaliDayNotes date={date} dayInfo={dayInfo} locale={locale} />}
      locale={locale}
    />
  )
}

/** The holidays and festivals of 2083, each said once. */
function useDays() {
  const { locale } = useLanguage()
  return React.useMemo(() => {
    const holidays = holidayEvents(2083, { locale })
    return [...holidays, ...festivalEvents(2083, { locale, besides: holidays })]
  }, [locale])
}

export function PatroDemo() {
  const { locale } = useLanguage()
  const events = useDays()
  return (
    <NepaliEventCalendar
      events={events}
      dayInfo={tithiInfo}
      defaultMonth={TIHAR}
      locale={locale}
    />
  )
}

export function UpcomingDaysDemo() {
  const { locale, say } = useLanguage()
  const days = useDays()
  const events = React.useMemo(
    () => [...days, { id: "picnic", title: say("Office picnic"), from: "2027-01-02" }],
    [days, say]
  )
  return (
    <NepaliUpcomingDays
      events={events}
      note={holidayStatus(2083, { locale })}
      locale={locale}
      className="max-w-md"
    />
  )
}
