// Writes the calendar, holidays and festivals as JSON, for other languages, from
// what the built library gives. Dates are BS, as "2083-01-18", and months count from 1.
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

export async function writeData(out) {
  const from = (name) => import(path.join(out, `lib/${name}.js`))
  const { BS_MAX_YEAR, BS_MIN_YEAR, LAST_PUBLISHED_BS_YEAR, convertBSToAD, formatBSDate, getDaysInBSMonth, toDateText } = await from("nepali-date")
  const { getHolidays } = await from("nepali-holidays")
  const { getFestivals } = await from("nepali-festivals")

  const years = Array.from({ length: BS_MAX_YEAR - BS_MIN_YEAR + 1 }, (_, i) => BS_MIN_YEAR + i)
  const months = [...Array(12).keys()]
  const ad = (year, month, day) => toDateText(convertBSToAD({ year, month, day }))
  const bs = (date) => formatBSDate(date, "yyyy-MM-dd")
  /** { "2083": … } for the years that are published. */
  const byYear = (read) => Object.fromEntries(years.map((year) => [year, read(year)]).filter(([, list]) => list.isPublished).map(([year, list]) => [year, { ...list, isPublished: undefined }]))

  const calendar = {
    firstYear: BS_MIN_YEAR,
    lastYear: BS_MAX_YEAR,
    // The years after it are worked out ahead. A month may still move by a day.
    lastPublishedYear: LAST_PUBLISHED_BS_YEAR,
    // 1 Baishakh of the first year, in AD.
    firstDay: ad(BS_MIN_YEAR, 0, 1),
    monthLengths: Object.fromEntries(years.map((year) => [year, months.map((month) => getDaysInBSMonth(year, month))])),
  }
  const holidays = byYear((year) => {
    const list = getHolidays(year, { audience: "all" })
    return { ...list, holidays: list.holidays.map((day) => ({ ...day, from: bs(day.from), to: bs(day.to) })) }
  })
  const festivals = byYear((year) => {
    const list = getFestivals(year)
    return { ...list, festivals: list.festivals.map((day) => ({ ...day, date: bs(day.date) })) }
  })

  // To test a converter with: what it has to answer, and what it has to refuse.
  const first = years.flatMap((year) => months.map((month) => [year, month, 1]))
  const last = [BS_MAX_YEAR, 11, getDaysInBSMonth(BS_MAX_YEAR, 11)]
  const text = (year, month, day) => [year, month + 1, day].map((part) => String(part).padStart(2, "0")).join("-")
  const leapDays = []
  for (let year = 1920; year <= 2040; year += 4) leapDays.push(new Date(year, 1, 29))
  const cases = {
    dates: [
      ...[...first, last].map((day) => ({ bs: text(...day), ad: ad(...day) })),
      ...leapDays.map((day) => ({ bs: bs(day), ad: toDateText(day) })),
    ],
    notDates: [
      "", "2083", "2083-01", "2083-00-01", "2083-13-01", "2083-01-00", "01-01-2083", "2083-01-01-01", "hello",
      `${BS_MIN_YEAR - 1}-12-30`, `${BS_MAX_YEAR + 1}-01-01`,
      ...months.map((month) => text(2083, month, getDaysInBSMonth(2083, month) + 1)),
    ],
  }

  mkdirSync(path.join(out, "data"))
  for (const [name, data] of Object.entries({ calendar, holidays, festivals, cases }))
    writeFileSync(path.join(out, `data/${name}.json`), JSON.stringify(data) + "\n")
}
