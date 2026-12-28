"use client"

import type { DateRange } from "react-day-picker"

import { useLanguage } from "@/lib/language"
import { parseBSDate } from "@/registry/nepali/lib/nepali-date"
import type { LeavePolicy } from "@/registry/nepali/lib/nepali-leave"
import { NepaliLeaveRequest } from "@/registry/nepali/ui/nepali-leave-request"

const days = (from: string, to: string): DateRange => ({
  from: parseBSDate(from)!,
  to: parseBSDate(to)!,
})

const policy: LeavePolicy = { weeklyOff: [6], holidays: true }

const ownList: LeavePolicy = {
  weeklyOff: [6],
  holidays: {
    years: {
      2084: [
        { id: "new-year", name: { en: "Nepali New Year", ne: "नव वर्ष" }, from: "2084-01-01" },
        { id: "labour-day", name: { en: "Labour Day", ne: "विश्व मजदुर दिवस" }, from: "2084-01-18" },
      ],
    },
  },
}

export function LeaveRequestDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliLeaveRequest
      policy={policy}
      defaultValue={days("2083-09-20", "2083-10-02")}
      reason
      locale={locale}
    />
  )
}

export function UnknownYearDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliLeaveRequest
      policy={policy}
      defaultValue={days("2084-01-01", "2084-01-07")}
      locale={locale}
    />
  )
}

export function OwnListDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliLeaveRequest
      policy={ownList}
      defaultValue={days("2084-01-01", "2084-01-07")}
      locale={locale}
    />
  )
}
