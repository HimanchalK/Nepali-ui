/** @jest-environment node */
// What a new year has to pass before it is published: the month lengths, the
// holidays and the festivals, which three files hold.
import {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  LAST_PUBLISHED_BS_YEAR,
  convertADToBS,
  convertBSToAD,
  getDaysInBSMonth,
  parseBSDate,
  toDayNumber,
} from "@/registry/nepali/lib/nepali-date"
import { BS_MONTH_DAYS } from "@/registry/nepali/lib/nepali-date-data"
import { getFestivals } from "@/registry/nepali/lib/nepali-festivals"
import { HOLIDAY_YEARS } from "@/registry/nepali/lib/nepali-holidays-data"
import { getHolidays, holidayAudience } from "@/registry/nepali/lib/nepali-holidays"

const years = Array.from({ length: BS_MAX_YEAR - BS_MIN_YEAR + 1 }, (_, i) => BS_MIN_YEAR + i)
const holidayYears = Object.keys(HOLIDAY_YEARS).map(Number)
const festivalYears = years.filter((year) => getFestivals(year).isPublished)

it("has 12 months of 29 to 32 days in every year, one after the other", () => {
  for (const [i, lengths] of BS_MONTH_DAYS.entries()) {
    const year = BS_MIN_YEAR + i
    expect([year, lengths.length, lengths.filter((days) => !(days >= 29 && days <= 32))]).toEqual([year, 12, []])
    const last = convertBSToAD({ year, month: 11, day: getDaysInBSMonth(year, 11)! })!
    const next = convertADToBS(new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1))
    expect([year, next]).toEqual([year, year === BS_MAX_YEAR ? null : { year: year + 1, month: 0, day: 1 }])
  }
  // A month that is a day off moves every year after it.
  for (const year of years) {
    const first = convertBSToAD({ year, month: 0, day: 1 })!
    expect([year, first.getMonth(), first.getDate() >= 13 && first.getDate() <= 15]).toEqual([year, 3, true])
  }
})

it.each(holidayYears)("has holidays of %i that can be right", (year) => {
  const { checked, holidays } = HOLIDAY_YEARS[year]
  expect(checked).toMatch(/^20\d\d-\d\d-\d\d$/)
  expect(Number.isNaN(Date.parse(checked))).toBe(false)
  expect(holidays.length).toBeGreaterThan(20)
  expect(new Set(holidays.map(({ id }) => id)).size).toBe(holidays.length)
  expect(holidays.find(({ id }) => id === "new-year")?.from).toBe(`${year}-01-01`)
  for (const { id, name, from, to, for: only } of holidays) {
    expect([id, Boolean(name.en && name.ne)]).toEqual([id, true])
    for (const day of [from, to].filter((day) => day !== undefined))
      expect([id, day, day.startsWith(`${year}-`), parseBSDate(day) !== null]).toEqual([id, day, true, true])
    if (to) expect([id, toDayNumber(parseBSDate(to)!) > toDayNumber(parseBSDate(from!)!)]).toEqual([id, true])
    // Throws for a group that has no name.
    if (only) expect([id, only.length > 0 && Boolean(holidayAudience({ for: only }))]).toEqual([id, true])
  }
})

it.each(festivalYears)("has festivals of %i that can be right", (year) => {
  const { festivals } = getFestivals(year)
  const { holidays } = getHolidays(year, { audience: "all" })
  expect(festivals.length).toBeGreaterThan(20)
  expect(new Set(festivals.map(({ id }) => id)).size).toBe(festivals.length)
  for (const { id, name, date, holiday } of festivals) {
    expect([id, Boolean(name.en && name.ne), date && convertADToBS(date)?.year]).toEqual([id, true, year])
    if (!holiday) continue
    const found = holidays.find((other) => other.id === holiday)
    expect([id, holiday, Boolean(found && found.from <= date && found.to >= date)]).toEqual([id, holiday, true])
  }
})

it("ends with the same year in all three files", () => {
  expect([Math.max(...holidayYears), Math.max(...festivalYears)]).toEqual([LAST_PUBLISHED_BS_YEAR, LAST_PUBLISHED_BS_YEAR])
})
