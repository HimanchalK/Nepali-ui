import almanac from "./fixtures/panchangam.json"
import { convertBSToAD } from "@/registry/nepali/lib/nepali-date"
import { formatTithi, getTithi, tithiName } from "@/registry/nepali/lib/nepali-tithi"

const bs = (year: number, month: number, day: number) => convertBSToAD({ year, month: month - 1, day })!
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

/** Every day of the committee's almanacs of 2082 and 2083. */
const printed = almanac.rows.flatMap((row) => {
  const [from, paksha, ...rest] = row.split(" ")
  const [year, month, day] = from.split("/").map(Number)
  const start = bs(year, month, day)
  return rest.join(" ").split(",").map((entry, i) => {
    const [tithi, ends] = entry.split(" ")
    const [ghati, pala] = ends.split(".").map(Number)
    const number = Number(tithi) === 30 ? 30 : Number(tithi) + (paksha === "K" ? 15 : 0)
    return { date: addDays(start, i), number, minutes: ends === "*" ? null : ghati * 24 + pala * 0.4 }
  })
})

describe("getTithi", () => {
  it("agrees with every day of the Rashtriya Panchangam of 2082 and 2083", () => {
    expect(printed).toHaveLength(730)
    const wrong = printed.filter(({ date, number }) => getTithi(date)!.number !== number)
    expect(wrong).toEqual([])
  })
  it("ends when the almanac says, to within 4 minutes", () => {
    // Printed as time after sunrise, which itself is printed on some days.
    const sunrises: [Date, number][] = [[bs(2083, 1, 1), 5 * 60 + 43], [bs(2083, 3, 16), 5 * 60 + 13], [bs(2083, 6, 10), 5 * 60 + 54], [bs(2083, 7, 22), 6 * 60 + 20], [bs(2083, 9, 24), 6 * 60 + 58], [bs(2083, 11, 8), 6 * 60 + 39], [bs(2083, 12, 23), 5 * 60 + 52]]
    for (const [date, sunrise] of sunrises) {
      const row = printed.find((day) => day.date.getTime() === date.getTime())!
      if (row.minutes === null) continue
      // Nepal is 345 minutes ahead of UTC.
      const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 60_000 - 345
      expect(Math.abs(getTithi(date)!.endsAt.getTime() / 60_000 - midnight - sunrise - row.minutes)).toBeLessThan(4)
    }
  })
  it("knows a skipped tithi and a repeated one", () => {
    // 9 Baishakh 2083 has पञ्चमी, and षष्ठी is over before the next sunrise.
    expect(getTithi(bs(2083, 1, 9))).toMatchObject({ number: 5, skipped: 6 })
    expect(getTithi(bs(2083, 1, 10))).toMatchObject({ number: 7, isRepeated: false, skipped: undefined })
    // अष्टमी of Dashain lasted over two sunrises.
    expect([1, 2, 3].map((day) => getTithi(bs(2083, 7, day))!).map((tithi) => [tithi.number, tithi.isRepeated])).toEqual([[8, true], [8, true], [9, false]])
  })
  it("never jumps by more than one skipped tithi, over 40 years", () => {
    let date = bs(2060, 1, 1)
    for (let i = 0; i < 14_600; i++) {
      const today = getTithi(date)!
      date = addDays(date, 1)
      const step = (getTithi(date)!.number - today.number + 30) % 30
      expect(step).toBe(today.skipped ? 2 : step === 0 ? 0 : 1)
    }
  })
  it("names the extra month", () => {
    const name = (month: number, day: number) => formatTithi(getTithi(bs(2083, month, day))!, "ne")
    expect(name(2, 2)).toBe("ज्येष्ठ कृष्ण औंसी")
    expect(name(2, 3)).toBe("अधिक ज्येष्ठ शुक्ल प्रतिपदा")
    expect(name(3, 1)).toBe("अधिक ज्येष्ठ कृष्ण औंसी")
    expect(name(3, 2)).toBe("ज्येष्ठ शुक्ल प्रतिपदा")
    expect(name(3, 16)).toBe("आषाढ कृष्ण प्रतिपदा")
  })
  it("has one extra month in 2080 and in 2083, and none between", () => {
    const extra = (year: number) => Array.from({ length: 365 }, (_, i) => getTithi(addDays(bs(year, 1, 1), i))!).filter(({ isAdhik }) => isAdhik).length
    expect([2080, 2081, 2082, 2083].map((year) => Math.round(extra(year) / 29.5))).toEqual([1, 0, 0, 1])
  })
  it("says when it changes close to sunrise", () => {
    // द्वादशी ended 3 minutes after sunrise.
    expect(getTithi(bs(2083, 5, 9))!.isClose).toBe(true)
    expect(getTithi(bs(2083, 7, 22))!.isClose).toBe(false)
  })
  it("goes by the day, whatever the time on it", () => {
    const day = bs(2083, 7, 22)
    const late = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 23, 59)
    expect(getTithi(late)).toEqual(getTithi(day))
    expect(getTithi(new Date(Number.NaN))).toBeNull()
  })
})

it("names tithi in both languages", () => {
  expect([1, 15, 16, 30].map((number) => tithiName(number))).toEqual(["Pratipada", "Purnima", "Pratipada", "Aunsi"])
  expect(tithiName(26, "ne")).toBe("एकादशी")
  expect(formatTithi(getTithi(bs(2083, 7, 22))!)).toBe("Kartik Krishna Chaturdashi")
})
