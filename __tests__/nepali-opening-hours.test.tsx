import { act, render, screen, within } from "@testing-library/react"

import {
  getOpeningDays,
  getOpeningState,
  type OpeningOptions,
  type WeekHours,
} from "@/registry/nepali/lib/nepali-opening-hours"
import { NepaliOpeningHours } from "@/registry/nepali/ui/nepali-opening-hours"

const day = { from: "10:00", to: "17:00" }
const hours: WeekHours = { sunday: day, monday: day, tuesday: day, wednesday: day, thursday: day, friday: day, saturday: "closed" }
const winterDay = { from: "10:00", to: "16:00" }
const winter: WeekHours = { ...hours, sunday: winterDay, monday: winterDay, tuesday: winterDay, wednesday: winterDay, thursday: winterDay, friday: winterDay }
const always = Object.fromEntries(Object.keys(hours).map((name) => [name, "all-day"])) as WeekHours

/** "2026-12-28 10:00" on the clock of Nepal. That day is Monday, Poush 13, 2083. */
const at = (text: string) => new Date(`${text.replace(" ", "T")}${text.length < 17 ? ":00" : ""}+05:45`)
const nepal = (date: Date | null) => date && new Date(date.getTime() + 345 * 60_000).toISOString().slice(0, 16).replace("T", " ")
const say = (options: OpeningOptions, moment: string) => {
  const { status, changesAt } = getOpeningState(options, at(moment))
  return [status, nepal(changesAt)]
}

describe("getOpeningState", () => {
  it.each([
    ["2026-12-28 00:00", "closed", "2026-12-28 10:00"],
    ["2026-12-28 09:59:59", "closed", "2026-12-28 10:00"],
    ["2026-12-28 10:00", "open", "2026-12-28 17:00"],
    ["2026-12-28 16:59:59", "open", "2026-12-28 17:00"],
    ["2026-12-28 17:00", "closed", "2026-12-29 10:00"],
    ["2026-12-28 23:59:59", "closed", "2026-12-29 10:00"],
    ["2027-01-01 17:00", "closed", "2027-01-03 10:00"], // over a Saturday
  ])("at %s it is %s until %s", (moment, status, change) => {
    expect(say({ hours }, moment)).toEqual([status, change])
  })

  it("closes for a break", () => {
    const options = { hours: { ...hours, monday: [{ from: "14:00", to: "17:00" }, { from: "10:00", to: "13:00" }] } }
    expect(say(options, "2026-12-28 12:59")).toEqual(["open", "2026-12-28 13:00"])
    expect(say(options, "2026-12-28 13:00")).toEqual(["closed", "2026-12-28 14:00"])
    expect(say(options, "2026-12-28 14:00")).toEqual(["open", "2026-12-28 17:00"])
  })

  it("goes on past midnight, into a closed day too", () => {
    const options = { hours: { ...hours, friday: { from: "18:00", to: "02:00" } } }
    expect(say(options, "2027-01-01 23:59")).toEqual(["open", "2027-01-02 02:00"])
    expect(say(options, "2027-01-02 01:59")).toEqual(["open", "2027-01-02 02:00"])
    expect(say(options, "2027-01-02 02:00")).toEqual(["closed", "2027-01-03 10:00"])
  })

  it("joins days that meet at midnight, and has no end when it is always open", () => {
    const options = { hours: { ...hours, monday: { from: "18:00", to: "24:00" }, tuesday: "all-day" as const } }
    expect(say(options, "2026-12-28 20:00")).toEqual(["open", "2026-12-30 00:00"])
    expect(say({ hours: always }, "2026-12-28 20:00")).toEqual(["open", null])
    const { monday, tuesday } = { monday: { from: "00:00", to: "00:00" }, tuesday: { from: "00:00", to: "24:00" } }
    const days = getOpeningDays({ hours: { ...hours, monday, tuesday } }, at("2026-12-28 12:00"), 2)
    expect(days.map(({ isAllDay }) => isAllDay)).toEqual([true, true])
  })

  describe("a season", () => {
    // Magh 15, 2083 is Friday, January 29, 2027.
    const seasons = [{ bs: ["07-16", "10-15"] as const, hours: winter }]
    it("ends with its last day", () => {
      expect(say({ hours, seasons }, "2027-01-29 15:59")).toEqual(["open", "2027-01-29 16:00"])
      expect(say({ hours, seasons }, "2027-01-29 16:00")).toEqual(["closed", "2027-01-31 10:00"])
      expect(say({ hours, seasons }, "2027-01-31 16:30")).toEqual(["open", "2027-01-31 17:00"])
    })
    it("comes back every year, starting with its first day", () => {
      // Kartik 16 is November 2 in 2026, and November 1 in 2027.
      expect(say({ hours, seasons }, "2026-11-01 16:30")[0]).toBe("open")
      expect(say({ hours, seasons }, "2026-11-02 16:30")[0]).toBe("closed")
      expect(say({ hours, seasons }, "2027-10-31 16:30")[0]).toBe("open")
      expect(say({ hours, seasons }, "2027-11-01 16:30")[0]).toBe("closed")
    })
    it("goes over the new year, and takes AD days and years", () => {
      const over = [{ ad: ["12-01", "01-10"] as const, hours: winter }]
      expect(["2026-11-30", "2026-12-28", "2027-01-10", "2027-01-11"].map((date) => say({ hours, seasons: over }, `${date} 16:30`)[0])).toEqual(["open", "closed", "closed", "open"])
      const once = [{ bs: ["2083-09-01", "2083-09-30"] as const, hours: winter }]
      expect(["2026-12-28", "2027-12-28"].map((date) => say({ hours, seasons: once }, `${date} 16:30`)[0])).toEqual(["closed", "open"])
    })
  })

  it("puts special days before seasons and holidays", () => {
    const options: OpeningOptions = {
      hours,
      holidays: true,
      seasons: [{ bs: ["07-16", "10-15"], hours: winter }],
      specialDays: [
        { bs: "2083-09-13", hours: "closed", reason: "Stocktaking" },
        { bs: "२०८३-०९-१५", hours: { from: "11:00", to: "13:00" } }, // Tamu Lhosar
      ],
    }
    expect(say(options, "2026-12-28 12:00")).toEqual(["closed", "2026-12-29 10:00"])
    expect(say(options, "2026-12-30 12:00")).toEqual(["open", "2026-12-30 13:00"])
  })

  describe("public holidays", () => {
    it("stay out of it unless asked for", () => {
      expect(say({ hours }, "2026-12-30 12:00")[0]).toBe("open")
      expect(say({ hours, holidays: true }, "2026-12-30 12:00")).toEqual(["closed", "2026-12-31 10:00"])
      expect(say({ hours, holidays: true }, "2026-12-29 17:00")).toEqual(["closed", "2026-12-31 10:00"])
    })
    it("can be those of a place", () => {
      // Ghode Jatra, Chaitra 23, 2083, a Tuesday
      expect(say({ hours, holidays: true }, "2027-04-06 12:00")[0]).toBe("open")
      expect(say({ hours, holidays: { audience: ["kathmandu-valley"] } }, "2027-04-06 12:00")[0]).toBe("closed")
    })
    it("are never guessed in a year that is not in the list", () => {
      // Baishakh 1, 2084 is April 14, 2027.
      const options = { hours, holidays: true }
      expect(say(options, "2027-04-13 16:59")).toEqual(["open", "2027-04-13 17:00"])
      expect(say(options, "2027-04-13 17:00")).toEqual(["closed", null])
      expect(say(options, "2027-04-14 09:00")).toEqual(["closed", null])
      expect(say(options, "2027-04-14 10:00")).toEqual(["unknown", null])
      expect(say({ hours: always, holidays: true }, "2027-04-13 23:59")).toEqual(["open", null])
      expect(say({ hours: always, holidays: true }, "2027-04-14 00:00")).toEqual(["unknown", null])
      const special = { ...options, specialDays: [{ bs: "2084-01-01", hours: day }] }
      expect(say(special, "2027-04-14 10:00")).toEqual(["open", "2027-04-14 17:00"])
    })
  })

  it("says that it doesn’t know when hours or dates can’t be read", () => {
    const { monday, ...rest } = hours
    expect(monday).toBe(day)
    expect(say({ hours: rest as WeekHours }, "2026-12-28 12:00")).toEqual(["unknown", null])
    expect(say({ hours: rest as WeekHours }, "2026-12-27 18:00")).toEqual(["closed", null])
    for (const from of ["25:00", "10", "10 AM", "24:00"]) expect(say({ hours: { ...hours, monday: { from, to: "17:00" } } }, "2026-12-28 12:00")[0]).toBe("unknown")
    for (const bs of ["2083-13-01", "2083-09-33", "09-33", "soon", ["2083-09-02", "2083-09-01"], ["2083-09-01", "09-05"]] as const) {
      expect(say({ hours, specialDays: [{ bs, hours: "closed" }] }, "2026-12-28 12:00")).toEqual(["unknown", null])
    }
    expect(say({ hours, specialDays: [{ ad: "2027-02-29", hours: "closed" }] }, "2026-12-28 12:00")[0]).toBe("unknown")
    expect(say({ hours, specialDays: [{ ad: "02-29", hours: "closed" }] }, "2026-12-28 12:00")[0]).toBe("open")
  })

  it("finds a lodge that opens for a season, and one that never does", () => {
    const shut = Object.fromEntries(Object.keys(hours).map((name) => [name, "closed"])) as WeekHours
    expect(say({ hours: shut, seasons: [{ ad: ["10-01", "11-30"], hours }] }, "2026-12-28 12:00")).toEqual(["closed", "2027-10-01 10:00"])
    expect(say({ hours: shut }, "2026-12-28 12:00")).toEqual(["closed", null])
  })

  it("is not thrown off by an hour that a clock elsewhere skips", () => {
    // 2:30 AM on March 14, 2027 doesn’t exist in New York.
    const options = { hours: { ...hours, sunday: { from: "02:15", to: "02:45" } } }
    expect(say(options, "2027-03-14 02:30")).toEqual(["open", "2027-03-14 02:45"])
  })
})

describe("NepaliOpeningHours", () => {
  let offset: jest.SpyInstance
  beforeEach(() => {
    jest.useFakeTimers()
    offset = jest.spyOn(Date.prototype, "getTimezoneOffset").mockReturnValue(-345)
  })
  afterEach(() => {
    offset.mockRestore()
    jest.useRealTimers()
  })
  const status = () => document.querySelector("[data-slot=nepali-opening-hours-status]")!.textContent
  const show = (moment: string, props: Partial<React.ComponentProps<typeof NepaliOpeningHours>> = {}) => {
    jest.setSystemTime(at(moment))
    return render(<NepaliOpeningHours hours={hours} {...props} />)
  }
  const rows = () => screen.getAllByRole("row").slice(1).map((row) => row.textContent)

  it.each([
    ["2026-12-28 12:00", "Open now, closes at 5:00 PM", "अहिले खुला छ, साँझ ५:०० बजे बन्द हुन्छ"],
    ["2026-12-28 08:00", "Closed, opens at 10:00 AM", "अहिले बन्द छ, बिहान १०:०० बजे खुल्छ"],
    ["2026-12-28 18:00", "Closed, opens tomorrow at 10:00 AM", "अहिले बन्द छ, भोलि बिहान १०:०० बजे खुल्छ"],
    ["2027-01-01 18:00", "Closed, opens on Sunday at 10:00 AM", "अहिले बन्द छ, आइतबार बिहान १०:०० बजे खुल्छ"],
  ])("says at %s: %s", (moment, en, ne) => {
    const { unmount } = show(moment)
    expect(status()).toBe(en)
    unmount()
    show(moment, { locale: "ne" })
    expect(status()).toBe(ne)
  })

  it("says midnight, the small hours, and days that are far off", () => {
    const { unmount } = show("2026-12-28 12:00", { hours: { ...hours, monday: { from: "10:00", to: "00:00" } } })
    expect(status()).toBe("Open now, closes at midnight")
    unmount()
    const late = show("2026-12-28 23:00", { hours: { ...hours, monday: { from: "18:00", to: "02:00" } } })
    expect(status()).toBe("Open now, closes at 2:00 AM")
    late.unmount()
    const far = show("2026-12-28 12:00", { specialDays: [{ bs: ["2083-09-13", "2083-09-30"], hours: "closed" }] })
    expect(status()).toBe("Closed, opens on 1 Magh at 10:00 AM")
    far.unmount()
    show("2026-12-28 12:00", { hours: always })
    expect(status()).toBe("Open now")
    expect(rows()[0]).toBe("SundayOpen 24 hours")
  })

  it("changes by itself, within a second of the hour", () => {
    show("2026-12-28 09:59:20")
    expect(status()).toMatch(/^Closed/)
    act(() => void jest.advanceTimersByTime(39_000))
    expect(status()).toMatch(/^Closed/)
    act(() => void jest.advanceTimersByTime(2000))
    expect(status()).toBe("Open now, closes at 5:00 PM")
    act(() => void jest.advanceTimersByTime(7 * 3_600_000))
    expect(status()).toMatch(/^Closed, opens tomorrow/)
  })

  it("marks today by the clock of Nepal, and moves on at midnight", () => {
    show("2026-12-28 23:59:30")
    const today = () => screen.getAllByRole("row").find((row) => row.getAttribute("aria-current") === "date")!
    expect(within(today()).getByRole("rowheader")).toHaveTextContent("Monday")
    act(() => void jest.advanceTimersByTime(60_000))
    expect(within(today()).getByRole("rowheader")).toHaveTextContent("Tuesday")
  })

  it("puts days with the same hours together, except for one that differs", () => {
    const { unmount } = show("2026-12-28 12:00", { grouped: true })
    expect(rows()).toEqual(["Sunday – Friday10:00 AM – 5:00 PM", "SaturdayClosed"])
    unmount()
    show("2026-12-28 12:00", { grouped: true, specialDays: [{ bs: "2083-09-15", hours: "closed", reason: "Picnic" }] })
    expect(rows()).toEqual(["Sunday – Tuesday10:00 AM – 5:00 PM", "WednesdayClosedPicnic, 15 Poush", "Thursday – Friday10:00 AM – 5:00 PM", "SaturdayClosed"])
  })

  it("names holidays, and says when they are not known", () => {
    const { unmount } = show("2026-12-28 12:00", { holidays: true })
    expect(rows()[3]).toBe("WednesdayClosedTamu Lhosar, 15 Poush")
    expect(document.body).toHaveTextContent("No date yet: Eid al-Fitr")
    unmount()
    show("2027-04-15 12:00", { holidays: true })
    expect(status()).toBe("10:00 AM to 5:00 PM, unless it is a holiday")
    expect(document.body).not.toHaveTextContent("Open now")
    expect(document.body).toHaveTextContent("The holidays of 2084 are not published yet.")
    expect(rows()[6]).toBe("SaturdayClosed")
  })

  it("names the season", () => {
    show("2026-12-28 12:00", { seasons: [{ bs: ["07-16", "10-15"], hours: winter, name: "Winter hours" }] })
    expect(rows()[1]).toBe("Monday10:00 AM – 4:00 PM")
    expect(document.body).toHaveTextContent("Winter hours.")
  })

  it("tells a visitor elsewhere that the times are those of Nepal", () => {
    const { unmount } = show("2026-12-28 12:00")
    expect(document.body).not.toHaveTextContent("times in Nepal")
    unmount()
    offset.mockReturnValue(300) // New York
    show("2026-12-28 12:00")
    expect(status()).toBe("Open now, closes at 5:00 PM")
    expect(document.body).toHaveTextContent("These are times in Nepal, where it is 12:00 PM now.")
  })
})
