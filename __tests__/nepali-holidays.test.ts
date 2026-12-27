import { convertBSToAD, formatBSDate, parseBSDate } from "@/registry/nepali/lib/nepali-date"
import { festivalEvents, getFestivals } from "@/registry/nepali/lib/nepali-festivals"
import { getHolidays, holidayAudience, holidayEvents } from "@/registry/nepali/lib/nepali-holidays"
import { HOLIDAY_YEARS } from "@/registry/nepali/lib/nepali-holidays-data"
import { findLongWeekends } from "@/registry/nepali/lib/nepali-long-weekends"
import { getTithi } from "@/registry/nepali/lib/nepali-tithi"

const day = (date: Date) => formatBSDate(date, "yyyy-MM-dd")

describe("holidays", () => {
  const all = getHolidays(2083, { audience: "all" })
  const find = (id: string) => all.holidays.find((holiday) => holiday.id === id)!

  it("has ids that are used once, and days that exist", () => {
    const { holidays } = HOLIDAY_YEARS[2083]
    expect(new Set(holidays.map(({ id }) => id)).size).toBe(holidays.length)
    for (const { from, to } of holidays) {
      if (from) expect(parseBSDate(from)).not.toBeNull()
      if (to) expect(parseBSDate(to)!.getTime()).toBeGreaterThan(parseBSDate(from!)!.getTime())
    }
  })
  it("falls on the weekdays the Gazette prints", () => {
    // Sunday is 0.
    const printed: Record<string, number> = { "new-year": 2, "buddha-jayanti": 5, "raksha-bandhan": 5, janmashtami: 5, ghatasthapana: 0, dashain: 6, tihar: 0, chhath: 0, udhauli: 4, christmas: 5, "tamu-lhosar": 3, "maghe-sankranti": 5, "sonam-lhosar": 0, "maha-shivaratri": 6, "gyalpo-lhosar": 2, "holi-hills": 0, "holi-terai": 1, "gai-jatra": 6, teej: 1, jitiya: 0, "basanta-panchami": 4, "indra-jatra": 5, "ghode-jatra": 2, "labour-day": 5, "republic-day": 5, "constitution-day": 6, "martyrs-day": 6, "democracy-day": 5, "womens-day": 1, "disability-day": 4, "prithvi-jayanti": 1, "falgunanda-jayanti": 3, "gen-z-martyrs-day": 2 }
    for (const [id, weekday] of Object.entries(printed)) expect([id, find(id).from.getDay()]).toEqual([id, weekday])
    expect([find("dashain").to.getDay(), find("tihar").to.getDay()]).toEqual([5, 4])
  })
  it("leaves out what is only for some, unless asked", () => {
    const ids = (audience?: Parameters<typeof getHolidays>[1]) => getHolidays(2083, audience).holidays.map(({ id }) => id)
    expect(ids()).toContain("womens-day")
    expect(ids()).not.toContain("teej")
    expect(ids({ audience: ["women"] })).toContain("teej")
    expect(ids({ audience: ["newar"] })).toContain("gai-jatra")
    expect(holidayAudience(find("teej"))).toBe("Women employees only")
    expect(holidayAudience(find("womens-day"))).toBeUndefined()
  })
  it("has no day for what is not announced", () => {
    expect(getHolidays(2083).undated.map(({ id }) => id)).toEqual(["eid-al-fitr"])
    expect(all.undated.map(({ id }) => id)).toEqual(["siruwa", "eid-al-fitr"])
  })
  it("never guesses a year", () => {
    expect(getHolidays(2084)).toEqual({ isPublished: false, checked: undefined, holidays: [], undated: [] })
    expect(getFestivals(2084)).toEqual({ isPublished: false, festivals: [] })
  })
  it("takes changes: a day that is announced, moved, removed or new", () => {
    const { holidays, undated } = getHolidays(2083, {
      changes: [
        { id: "eid-al-fitr", from: "2083-11-26" },
        { id: "dashain", from: "2083-07-01" },
        { id: "christmas", removed: true },
        { id: "office-day", name: { en: "Office day", ne: "अफिस दिवस" }, from: "2083-04-02" },
        { id: "next-year", name: { en: "x", ne: "x" }, from: "2084-01-02" },
        { id: "nameless", from: "2083-01-05" },
      ],
    })
    const at = (id: string) => holidays.find((holiday) => holiday.id === id)
    expect(undated).toEqual([])
    expect(day(at("eid-al-fitr")!.from)).toBe("2083-11-26")
    expect(day(at("dashain")!.to)).toBe("2083-07-01")
    expect(at("christmas")).toBeUndefined()
    expect(day(at("office-day")!.from)).toBe("2083-04-02")
    expect([at("next-year"), at("nameless")]).toEqual([undefined, undefined])
    expect(holidays.map(({ from }) => from.getTime())).toEqual(holidays.map(({ from }) => from.getTime()).sort((a, b) => a - b))
  })
})

describe("festivals", () => {
  const { festivals } = getFestivals(2083)
  const at = (id: string) => festivals.find((festival) => festival.id === id)!.date

  it("has ids that are used once, days that exist, in order", () => {
    expect(new Set(festivals.map(({ id }) => id)).size).toBe(festivals.length)
    const times = festivals.map(({ date }) => date.getTime())
    expect(times.every(Number.isFinite)).toBe(true)
    expect(times).toEqual([...times].sort((a, b) => a - b))
  })
  it("falls within the holiday it names", () => {
    const { holidays } = getHolidays(2083, { audience: "all" })
    for (const { id, date, holiday } of festivals) {
      if (!holiday) continue
      const found = holidays.find((other) => other.id === holiday)
      expect([id, found !== undefined && found.from <= date && found.to >= date]).toEqual([id, true])
    }
  })
  it("agrees with the committee's notice for Dashain", () => {
    expect(["ghatasthapana", "fulpati", "maha-ashtami", "maha-navami", "vijaya-dashami", "kojagrat-purnima"].map((id) => day(at(id)))).toEqual(["2083-06-25", "2083-06-31", "2083-07-01", "2083-07-03", "2083-07-04", "2083-07-08"])
  })
  it("is not simply the tithi at sunrise", () => {
    expect(getTithi(at("haribodhini-ekadashi"))!.number).toBe(11)
    expect(getTithi(at("vijaya-dashami"))!.number).toBe(10)
    // Kept in the evening of Aunsi, and at midnight of Chaturdashi.
    expect(getTithi(at("laxmi-puja"))!.number).toBe(29)
    expect(getTithi(at("maha-shivaratri"))!.number).toBe(28)
  })
})

describe("findLongWeekends", () => {
  const runs = (options?: Parameters<typeof findLongWeekends>[1]) => findLongWeekends(holidayEvents(2083), options).map(({ from, to, days }) => `${day(from)} ${day(to)} ${days}`)

  it("finds those of 2083 for a weekend of two days", () => {
    expect(runs().filter((run) => run > "2083-09")).toEqual(["2083-09-09 2083-09-12 4", "2083-09-25 2083-09-27 3", "2083-10-01 2083-10-03 3", "2083-11-07 2083-11-09 3", "2083-11-22 2083-11-25 4"])
    // Eid on Thursday, Republic Day on Friday.
    expect(runs()).toContain("2083-02-14 2083-02-17 4")
    // Dashain from Saturday to Friday, and the weekend after it.
    expect(runs()).toContain("2083-06-31 2083-07-08 9")
  })
  it("finds fewer when only Saturday is off", () => {
    expect(runs({ weekend: [6] }).filter((run) => run > "2083-09")).toEqual(["2083-09-09 2083-09-11 3"])
  })
  it("doesn't count a holiday on a weekend, or one in the middle of the week", () => {
    const on = (from: string) => findLongWeekends([{ id: 1, title: "", from, holiday: true }])
    expect(on("2026-12-26")).toEqual([])
    expect(on("2026-12-30")).toEqual([])
    expect(on("2026-12-28")).toHaveLength(1)
    expect(findLongWeekends([{ id: 1, title: "", from: "2026-12-28" }])).toEqual([])
  })
  it("ends, even if every day is off", () => {
    expect(findLongWeekends([{ id: 1, title: "", from: "2026-12-28", holiday: true }], { weekend: [0, 1, 2, 3, 4, 5, 6] })).toEqual([])
  })
  it("survives a change of clocks", () => {
    const [run] = findLongWeekends([{ id: 1, title: "", from: "2027-03-15", holiday: true }])
    expect([run.from, run.to].map((date) => [date.getMonth(), date.getDate(), date.getHours()])).toEqual([[2, 13, 0], [2, 15, 0]])
  })
})

it("gives events in both languages", () => {
  expect(holidayEvents([2083, 2084], { locale: "ne", audience: ["women"] }).find(({ title }) => title === "हरितालिका तीज")).toMatchObject({ holiday: true, description: "महिला कर्मचारी मात्र", from: convertBSToAD({ year: 2083, month: 4, day: 29 }) })
  expect(festivalEvents(2083, { locale: "ne" })[0]).toMatchObject({ title: "नयाँ वर्ष" })
})
