import { fireEvent, render, screen, within } from "@testing-library/react"

import { convertBSToAD } from "@/registry/nepali/lib/nepali-date"
import { joinDays } from "@/registry/nepali/lib/nepali-day-info"
import { festivalEvents, festivalInfo } from "@/registry/nepali/lib/nepali-festivals"
import { holidayEvents, holidayInfo, holidayStatus } from "@/registry/nepali/lib/nepali-holidays"
import { tithiInfo } from "@/registry/nepali/lib/nepali-tithi"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliDayNotes } from "@/registry/nepali/ui/nepali-day-notes"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { NepaliUpcomingDays } from "@/registry/nepali/ui/nepali-upcoming-days"

const bs = (month: number, day: number, year = 2083) => convertBSToAD({ year, month: month - 1, day })!
const all = joinDays(holidayInfo({ audience: "all" }), festivalInfo, tithiInfo)
const texts = (date: Date, info = all, locale: "en" | "ne" = "en") => info(date, locale)?.notes?.map(({ text }) => text)

describe("joinDays", () => {
  it("says a festival that is also a holiday once, in both languages", () => {
    expect(texts(bs(5, 29))).toEqual(["Haritalika Teej", "Ganesh Chaturthi", "Bhadra Shukla Tritiya"])
    expect(texts(bs(1, 1), all, "ne")!.filter((text) => text.includes("वर्ष"))).toEqual(["नव वर्ष"])
  })
  it("keeps the names of the days inside a holiday", () => {
    expect(texts(bs(7, 22))).toEqual(["Tihar holiday", "Kukur Tihar", "Laxmi Puja", "Kartik Krishna Chaturdashi"])
  })
  it("shows a festival whose holiday isn't for everyone, but not as a holiday", () => {
    const info = joinDays(holidayInfo(), festivalInfo)(bs(5, 29), "en")
    expect(info).toMatchObject({ isFestival: true, label: "Haritalika Teej, Ganesh Chaturthi" })
    expect(info!.isHoliday).toBeFalsy()
  })
  it("says who a holiday is for", () => {
    expect(all(bs(5, 29), "en")).toMatchObject({ isHoliday: true, label: "Haritalika Teej, Holiday: Women employees only, Ganesh Chaturthi, Bhadra Shukla Tritiya" })
  })
  it("takes a source of your own", () => {
    const own = joinDays(() => ({ label: "Payday", isFestival: true }), tithiInfo)(bs(7, 22), "en")
    expect(own).toMatchObject({ label: "Kartik Krishna Chaturdashi, Payday", isFestival: true, tithi: "Chaturdashi" })
  })
  it("says that a year isn't published, but not on every day of it", () => {
    expect(all(bs(1, 1, 2084), "en")!.isHoliday).toBeUndefined()
    expect(texts(bs(1, 1, 2084))![0]).toBe("The holidays of 2084 are not published yet.")
    expect(all(bs(1, 1, 2084), "en")!.label).not.toContain("published")
    expect(texts(bs(1, 1, 2070))![0]).toBe("The holidays of 2070 are not in this list.")
  })
})

it("says when a tithi ends, is skipped or repeated", () => {
  const detail = (month: number, day: number, locale: "en" | "ne" = "en") => tithiInfo(bs(month, day), locale)!.notes![0].detail
  expect(detail(7, 22)).toMatch(/^until 10:5\d AM, then Aunsi$/)
  expect(detail(7, 22, "ne")).toMatch(/^१०:५\S सम्म, त्यसपछि औंसी$/)
  expect(detail(7, 1)).toBe("all day, and tomorrow too")
  expect(texts(bs(7, 11), tithiInfo)).toEqual(["Kartik Krishna Dwitiya", "Tritiya is skipped: it is over before the next sunrise."])
})

it("tells how far the list of holidays can be trusted", () => {
  expect(holidayStatus(2083)).toBe("Holidays of 2083, checked on Poush 12, 2083. No date yet: Eid al-Fitr.")
  expect(holidayStatus(2084, { locale: "ne" })).toBe("२०८४ का सार्वजनिक बिदा प्रकाशित भएका छैनन्।")
})

describe("NepaliCalendar", () => {
  it("shows nothing of it without dayInfo", () => {
    const { container } = render(<NepaliCalendar mode="single" defaultMonth={bs(7, 1)} />)
    expect(container.querySelector("[data-slot=tithi], [data-slot=festival]")).toBeNull()
    expect(container.innerHTML).not.toMatch(/tithi|festival/)
    expect(screen.getByRole("button", { name: "Sunday, Kartik 22nd, 2083" })).not.toHaveClass("text-saturday")
  })
  it("draws the tithi, a dot and red days, and says them", () => {
    render(<NepaliCalendar mode="single" defaultMonth={bs(7, 1)} dayInfo={all} />)
    const day = screen.getByRole("button", { name: "Sunday, Kartik 22nd, 2083, Tihar holiday, Public holiday, Kukur Tihar, Laxmi Puja, Kartik Krishna Chaturdashi" })
    expect(day).toHaveClass("text-saturday")
    expect(within(day).getByText("Chaturdashi")).toHaveAttribute("aria-hidden")
    expect(day.querySelector("[data-slot=festival]")).not.toBeNull()
  })
  it("leaves the days of other months plain", () => {
    render(<NepaliCalendar mode="single" defaultMonth={bs(7, 1)} dayInfo={tithiInfo} />)
    expect(screen.getByRole("button", { name: "Tuesday, Mangsir 1st, 2083" }).querySelector("[data-slot=tithi]")).toBeNull()
  })
  it("reaches the calendar of a picker", () => {
    render(<NepaliDatePicker value={bs(7, 22)} dayInfo={tithiInfo} />)
    fireEvent.click(screen.getByRole("button"))
    expect(screen.getByRole("button", { name: /Kartik 23rd, 2083, Kartik Krishna Aunsi/ })).toBeInTheDocument()
  })
})

it("NepaliDayNotes names what is on a day, and nothing without one", () => {
  const { container, rerender } = render(<NepaliDayNotes date={undefined} dayInfo={all} />)
  expect(container).toBeEmptyDOMElement()
  rerender(<NepaliDayNotes date={bs(7, 22)} dayInfo={all} />)
  expect(container).toHaveTextContent("Kartik 22 Sunday, November 8")
  rerender(<NepaliDayNotes date={bs(7, 22)} dayInfo={all} locale="ne" />)
  expect(container).toHaveTextContent("कार्तिक २२ आइतबार, नोभेम्बर ८")
  expect(screen.getAllByRole("listitem")).toHaveLength(4)
})

it("the event calendar writes the tithi, and its end once a day is chosen", () => {
  render(<NepaliEventCalendar events={holidayEvents(2083)} dayInfo={tithiInfo} defaultMonth={bs(7, 1)} />)
  fireEvent.click(screen.getByRole("button", { name: "Sunday, Kartik 22nd, 2083, 1 event, Kartik Krishna Chaturdashi" }))
  expect(screen.getByText(/^· until 10:5\d AM, then Aunsi$/)).toBeInTheDocument()
})

describe("festivalEvents", () => {
  it("leaves out what the holidays name already", () => {
    const names = festivalEvents(2083, { besides: holidayEvents(2083) }).map(({ title }) => title)
    expect(names).toEqual(expect.arrayContaining(["Laxmi Puja", "Haritalika Teej", "Janai Purnima"]))
    expect(names).not.toContain("Chhath")
  })
})

describe("NepaliUpcomingDays", () => {
  const rows = () => screen.getAllByRole("listitem").map(({ textContent }) => textContent)
  beforeEach(() => void jest.useFakeTimers({ now: new Date(2026, 11, 28, 12) }))
  afterEach(() => void jest.useRealTimers())

  it("puts long weekends in one row, and leaves out what is over", () => {
    render(<NepaliUpcomingDays events={holidayEvents(2083)} limit={3} />)
    expect(rows()).toEqual([
      "15PoushTamu LhosarWednesday, in 2 days",
      "25–27PoushPrithvi JayantiSaturday to Monday, in 12 days3 days off",
      "1–3MaghMaghe Sankranti, MaghiFriday to Sunday, in 18 days3 days off",
    ])
  })
  it("follows the weekend you give it", () => {
    render(<NepaliUpcomingDays events={holidayEvents(2083, { locale: "ne" })} weekend={[6]} limit={2} locale="ne" />)
    expect(rows()[1]).toBe("२७पौषपृथ्वी जयन्तीसोमबार, १४ दिन पछि")
  })
  it("says who a holiday is for, and what is going on now", () => {
    render(<NepaliUpcomingDays events={[
      { id: 1, title: "Camp", from: "2026-12-27", to: "2026-12-29" },
      { id: 2, title: "Teej", from: "2026-12-30", holiday: true, description: "Women employees only" },
    ]} />)
    expect(rows()).toEqual(["12–14PoushCampSunday to Tuesday, now", "15PoushTeejWomen employees onlyWednesday, in 2 days"])
  })
  it("says so when nothing is coming", () => {
    render(<NepaliUpcomingDays events={[]} title={null} note="Checked today" />)
    expect(screen.getByText("Nothing is coming up.")).toBeInTheDocument()
    expect(screen.queryByRole("heading")).toBeNull()
  })
})

describe("a calendar with a list of years", () => {
  const years = () => within(screen.getAllByRole("combobox").at(-1)!).getAllByRole("option").map(({ textContent }) => textContent)
  it("reaches every year that the arrows reach, unless told otherwise", () => {
    for (const captionLayout of ["dropdown", "dropdown-years"] as const) {
      const { unmount } = render(<NepaliCalendar mode="single" captionLayout={captionLayout} startMonth={undefined} />)
      expect([years()[0], years().at(-1), years().length]).toEqual(["1975", "2100", 126])
      unmount()
    }
    render(<NepaliCalendar mode="single" captionLayout="dropdown" defaultMonth={bs(7, 1)} endMonth={bs(12, 1)} />)
    expect([years()[0], years().at(-1)]).toEqual(["1975", "2083"])
  })
  it("names its parts in Nepali", () => {
    render(<NepaliCalendar mode="single" locale="ne" showWeekNumber defaultMonth={bs(1, 1)} />)
    expect(screen.getByRole("navigation")).toHaveAccessibleName("महिना बदल्नुहोस्")
    expect(screen.getByRole("rowheader", { name: "हप्ता १" })).toBeInTheDocument()
    expect(screen.queryByLabelText(/[a-z]/i)).toBeNull()
  })
})
