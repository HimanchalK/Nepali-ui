import { act, render, screen } from "@testing-library/react"

import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"

const HOUR = 3_600_000
const NOW = new Date(2026, 11, 26, 22, 0)
const timer = () => screen.getByRole("timer")
const later = (ms: number) => new Date(NOW.getTime() + ms)

describe("NepaliCountdown", () => {
  beforeEach(() => jest.useFakeTimers({ now: NOW }))
  afterEach(() => jest.useRealTimers())

  it("counts days from midnight to midnight", () => {
    const { rerender } = render(<NepaliCountdown until="2027-01-07" label="SEE सुरु हुन" locale="ne" />)
    expect(timer()).toHaveTextContent("SEE सुरु हुन १२ दिन बाँकी")
    rerender(<NepaliCountdown until="2026-12-27" />)
    expect(timer()).toHaveTextContent("1 day left")
    rerender(<NepaliCountdown until="2026-12-26" />)
    expect(timer()).toHaveTextContent("Today")
    rerender(<NepaliCountdown until="2026-12-25" />)
    expect(timer()).toHaveTextContent("Time is up")
  })
  it("counts a moment in its largest unit", () => {
    const { rerender } = render(<NepaliCountdown until={later(49 * HOUR)} />)
    expect(timer()).toHaveTextContent("2 days left")
    rerender(<NepaliCountdown until={later(5 * HOUR)} />)
    expect(timer()).toHaveTextContent("5 hours left")
    rerender(<NepaliCountdown until={later(20_000)} />)
    expect(timer()).toHaveTextContent("1 minute left")
    rerender(<NepaliCountdown until={later(0)} done="It has begun" />)
    expect(timer()).toHaveTextContent("It has begun")
  })
  it("counts seconds in boxes until it is over", () => {
    render(<NepaliCountdown variant="boxes" until={later(26 * HOUR + 65_000)} />)
    expect(timer()).toHaveTextContent("01day02hours01minute05seconds")
    act(() => void jest.advanceTimersByTime(6000))
    expect(timer()).toHaveTextContent("01day02hours00minutes59seconds")
    act(() => void jest.advanceTimersByTime(27 * HOUR))
    expect(timer()).toHaveTextContent("Time is up")
  })
  it("draws nothing for a bad date", () => {
    render(<NepaliCountdown until="soon" />)
    expect(screen.queryByRole("timer")).toBeNull()
  })
})

describe("the clock of a time zone", () => {
  afterEach(() => jest.useRealTimers())
  const boxes = (now: string, until: string, timeZone: string) => {
    jest.useFakeTimers({ now: new Date(now) })
    const { unmount } = render(<NepaliCountdown variant="boxes" until={until} timeZone={timeZone} />)
    const text = timer().querySelector("[aria-hidden]")!.textContent!.replace(/[a-z]+/g, " ").trim()
    const said = timer().querySelector(".sr-only")!.textContent
    unmount()
    return [text, said]
  }
  // Run in New York and Sydney too, where the clocks change in between.
  it("counts the same for every reader", () => {
    // 22:00 in Nepal, before the clocks change in America (March) and Europe.
    expect(boxes("2026-02-10T16:15:00Z", "2026-04-14", "Asia/Kathmandu")).toEqual(["62 02 00 00", "63 days left"])
    expect(boxes("2026-08-10T16:15:00Z", "2026-12-26", "Asia/Kathmandu")).toEqual(["137 02 00 00", "138 days left"])
    // Every hour of the nights in which readers' clocks jump.
    for (const day of ["2026-03-08", "2026-03-29", "2026-10-04"])
      for (let hour = 0; hour < 24; hour++) {
        const now = Date.parse(`${day}T00:00:00Z`) + hour * HOUR
        const left = Date.parse("2026-12-25T18:15:00Z") - now
        const [text] = boxes(new Date(now).toISOString(), "2026-12-26", "Asia/Kathmandu")
        expect(text.split(" ").slice(0, 3).map(Number)).toEqual([Math.floor(left / (24 * HOUR)), Math.floor(left / HOUR) % 24, 15])
      }
  })
  it("follows a zone that changes its own clocks", () => {
    // 10 March 2026, 00:00 in New York is 04:00 UTC; the clocks go on at 2 on the 8th.
    expect(boxes("2026-03-08T05:00:00Z", "2026-03-10", "America/New_York")[0]).toBe("01 23 00 00")
    expect(boxes("2026-11-01T04:00:00Z", "2026-11-02", "America/New_York")[0]).toBe("01 01 00 00")
    // In Sydney on the day itself, and in Santiago, where that day has no midnight.
    expect(boxes("2026-04-04T12:00:00Z", "2026-04-05", "Australia/Sydney")[0]).toBe("00 01 00 00")
    expect(boxes("2026-10-03T12:00:00Z", "2026-10-04", "Australia/Sydney")[0]).toBe("00 02 00 00")
    expect(boxes("2026-09-06T03:30:00Z", "2026-09-06", "America/Santiago")[0]).toBe("00 00 30 00")
  })
  it("is over when the day begins there", () => {
    jest.useFakeTimers({ now: new Date("2026-12-25T18:14:59Z") })
    render(<NepaliCountdown until="2026-12-26" timeZone="Asia/Kathmandu" variant="boxes" locale="ne" />)
    expect(timer()).toHaveAttribute("lang", "ne")
    act(() => void jest.advanceTimersByTime(1000))
    expect(timer()).toHaveTextContent("आज")
  })
})
