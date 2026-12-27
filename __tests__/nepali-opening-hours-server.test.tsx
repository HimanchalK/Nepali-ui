/** @jest-environment node */
import { renderToStaticMarkup } from "react-dom/server"

import type { WeekHours } from "@/registry/nepali/lib/nepali-opening-hours"
import { NepaliOpeningHours } from "@/registry/nepali/ui/nepali-opening-hours"

const day = { from: "10:00", to: "17:00" }
const hours: WeekHours = { sunday: day, monday: day, tuesday: day, wednesday: day, thursday: day, friday: day, saturday: "closed" }

it("gives the week on a server, but nothing about now", () => {
  const html = renderToStaticMarkup(<NepaliOpeningHours hours={hours} />)
  expect(html).toContain("10:00 AM – 5:00 PM")
  expect(html).not.toMatch(/open now|opens|aria-current|data-status/i)
})

it("leaves out hours that a date may change, and keeps the days", () => {
  for (const props of [{ holidays: true }, { specialDays: [{ bs: "2083-09-15", hours: "closed" as const }] }, { seasons: [{ bs: ["07-16", "10-15"] as const, hours }] }]) {
    const html = renderToStaticMarkup(<NepaliOpeningHours hours={hours} {...props} />)
    expect(html).toContain("Wednesday")
    expect(html).not.toMatch(/10:00|Closed/)
  }
})
