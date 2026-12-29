import { useState } from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import type { DateRange } from "react-day-picker"

import { formatBSDate, parseBSDate } from "@/registry/nepali/lib/nepali-date"
import { countLeaveDays, type LeavePolicy } from "@/registry/nepali/lib/nepali-leave"
import { toFormValue } from "@/registry/nepali/ui/nepali-picker-parts"
import { NepaliLeaveRequest } from "@/registry/nepali/ui/nepali-leave-request"

const policy: LeavePolicy = { weeklyOff: [6], holidays: true }
/** Days in BS, as a form sends them. */
const days = (from: string, to = from) => ({
  from: toFormValue(parseBSDate(from)!),
  to: toFormValue(parseBSDate(to)!),
})
const range = (from: string, to = from): DateRange => ({ from: parseBSDate(from)!, to: parseBSDate(to)! })
const count = (from: string, to?: string, rules = policy) => countLeaveDays(days(from, to), rules)
const day = (date: Date) => formatBSDate(date, "yyyy-MM-dd")

// Popovers are positioned asynchronously; let that finish before teardown.
afterEach(() => act(async () => {}))

describe("countLeaveDays", () => {
  it("leaves out Saturdays and holidays, and says which", () => {
    const result = count("2083-09-08", "2083-09-16")
    expect(result).toMatchObject({ status: "counted", total: 9, days: 5 })
    if (result.status !== "counted") throw new Error()
    expect(result.leftOut.map(({ date, isWeeklyOff, holidays }) => [day(date), isWeeklyOff, holidays.map(({ id }) => id)])).toEqual([
      ["2083-09-09", false, ["udhauli"]],
      ["2083-09-10", false, ["christmas"]],
      ["2083-09-11", true, []],
      ["2083-09-15", false, ["tamu-lhosar"]],
    ])
  })

  it("counts the same from dates and from text", () => {
    expect(countLeaveDays(range("2083-09-08", "2083-09-16"), policy)).toEqual(count("2083-09-08", "2083-09-16"))
  })

  it("takes away a day once, however many reasons it has", () => {
    expect(count("2083-01-18")).toMatchObject({ days: 0, leftOut: [{ holidays: [{ id: "buddha-jayanti" }, { id: "labour-day" }] }] })
    // Dashain has a Saturday in it.
    expect(count("2083-06-31", "2083-07-06")).toMatchObject({ days: 0, total: 7 })
  })

  it("follows the employer in what is left out", () => {
    expect(count("2083-09-08", "2083-09-16", { weeklyOff: [], holidays: false })).toMatchObject({ days: 9, leftOut: [] })
    expect(count("2083-09-08", "2083-09-16", { weeklyOff: [6, 0], holidays: false })).toMatchObject({ days: 7 })
  })

  it("leaves out holidays of a group only for that group", () => {
    expect(count("2083-05-29")).toMatchObject({ days: 1 })
    expect(count("2083-05-29", undefined, { weeklyOff: [6], holidays: { audience: ["women"] } })).toMatchObject({ days: 0 })
  })

  it("has no sure number where the holidays are not known", () => {
    const result = count("2083-12-28", "2084-01-05")
    expect(result).toMatchObject({ status: "unknown", years: [2084], total: 8 })
    expect(result).not.toHaveProperty("days")
    // One day added doesn't make the list complete.
    const one = { id: "new-year", name: { en: "New Year", ne: "नव वर्ष" }, from: "2084-01-01" }
    expect(count("2084-01-01", "2084-01-05", { weeklyOff: [6], holidays: { changes: [one] } }).status).toBe("unknown")
    // Holidays make no difference to these.
    expect(count("2084-01-01", "2084-01-05", { weeklyOff: [6], holidays: false }).status).toBe("counted")
    expect(count("2084-01-04", undefined, { weeklyOff: [parseBSDate("2084-01-04")!.getDay()], holidays: true })).toMatchObject({ status: "counted", days: 0 })
  })

  it("takes the employer's own list in place of the government's", () => {
    const name = { en: "Ours", ne: "हाम्रो" }
    const own: LeavePolicy = {
      weeklyOff: [],
      holidays: { years: { 2083: [{ id: "christmas", name, from: "2083-09-08" }], 2084: [{ id: "a", name, from: "2084-01-01", to: "2084-01-02" }] } },
    }
    expect(count("2083-09-08", "2083-09-16", own)).toMatchObject({ status: "counted", days: 8, undated: [], leftOut: [{ holidays: [{ name }] }] })
    expect(count("2083-12-30", "2084-01-05", own)).toMatchObject({ status: "counted", days: 4 })
    expect(count("2085-01-01", undefined, own)).toMatchObject({ status: "unknown", years: [2085] })
  })

  it("names holidays without a date, and those with a wrong one", () => {
    expect(count("2083-11-20")).toMatchObject({ undated: [{ id: "eid-al-fitr" }] })
    const name = { en: "Ours", ne: "हाम्रो" }
    const years = { 2084: [{ id: "a", name, from: "2084-13-01" }, { id: "b", name, from: "2083-01-01" }, { id: "c", name }] }
    expect(count("2084-01-01", undefined, { weeklyOff: [], holidays: { years } })).toMatchObject({ days: 1, undated: [{ id: "a" }, { id: "b" }, { id: "c" }] })
  })

  it.each([
    ["", ""],
    [undefined, "2026-12-28"],
    ["2026-12-29", "2026-12-28"],
    ["2026-02-30", "2026-03-02"],
    ["0080-01-01", "2026-12-28"],
    ["0001-01-01", "9999-12-31"],
    ["2026-12-28T00:00:00Z", "2026-12-28"],
    ["28/12/2026", "28/12/2026"],
    [new Date(NaN), new Date(NaN)],
  ])("does not count %s to %s", (from, to) => {
    expect(countLeaveDays({ from, to }, policy)).toEqual({ status: "invalid" })
  })
})

describe("NepaliLeaveRequest", () => {
  const status = () => screen.getByRole("status")
  const rows = () => screen.queryAllByRole("listitem").map((row) => row.textContent)

  it("shows the working days, and the days that are not", () => {
    render(<NepaliLeaveRequest policy={policy} defaultValue={range("2083-09-08", "2083-09-16")} />)
    expect(status()).toHaveTextContent("5 working days 9 days in all")
    expect(rows()).toEqual(["Dhanya Purnima, Udhauli, Yomari Punhi 9 Poush", "Christmas 10 Poush", "Saturday 11 Poush", "Tamu Lhosar 15 Poush"])
    expect(screen.getByRole("list")).toHaveAccessibleName("Not counted")
    expect(screen.getByLabelText("First and last day")).toHaveAccessibleDescription(/5 working days/)
  })

  it("speaks Nepali", () => {
    render(<NepaliLeaveRequest locale="ne" policy={policy} defaultValue={range("2083-06-30", "2083-07-06")} />)
    expect(status()).toHaveTextContent("१ कार्यदिन जम्मा ८ दिन")
    // Seven days of Dashain are one row, with the Saturday in them.
    expect(rows()).toEqual(["दसैँ बिदा असोज ३१ – कार्तिक ६"])
  })

  it("says that the holidays are not known, and that the number may be lower", () => {
    render(<NepaliLeaveRequest policy={policy} value={range("2084-01-01", "2084-01-03")} />)
    expect(status()).toHaveTextContent(/^At most \d working days/)
    expect(status()).toHaveTextContent("The holidays of 2084 are not published yet. It may be fewer.")
  })

  it("says who a holiday is for", () => {
    render(<NepaliLeaveRequest policy={{ weeklyOff: [6], holidays: { audience: ["women"] } }} value={range("2083-05-29")} />)
    expect(status()).toHaveTextContent("No working days 1 day in all")
    expect(rows()[0]).toContain("Women employees only")
  })

  it("picks days in a calendar that knows the policy", () => {
    const onValueChange = jest.fn()
    render(<NepaliLeaveRequest policy={policy} defaultValue={range("2083-09-08")} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByLabelText("First and last day"))
    expect(screen.getByRole("button", { name: /10 Poush|Poush 10.*Christmas/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Poush 12/ }))
    expect(onValueChange).toHaveBeenLastCalledWith(range("2083-09-08", "2083-09-12"), expect.objectContaining({ status: "counted", days: 2 }), { from: "2026-12-23", to: "2026-12-27" })
    expect(screen.getByText("2 working days")).toBeInTheDocument()
  })

  it("sends the days and the reason, and forgets both on a reset", async () => {
    jest.useFakeTimers()
    render(
      <form data-testid="form">
        <NepaliLeaveRequest policy={policy} name="leave" reason defaultValue={range("2083-09-08")} />
      </form>
    )
    const form = screen.getByTestId("form") as HTMLFormElement
    fireEvent.change(screen.getByLabelText("Reason (optional)"), { target: { value: "Fever" } })
    fireEvent.click(screen.getByLabelText("First and last day"))
    fireEvent.click(screen.getByRole("button", { name: /Poush 12/ }))
    expect(Object.fromEntries(new FormData(form))).toEqual({ "leave-from": "2026-12-23", "leave-to": "2026-12-27", "leave-reason": "Fever" })
    act(() => {
      form.reset()
      jest.runAllTimers()
    })
    expect(Object.fromEntries(new FormData(form))).toEqual({ "leave-from": "2026-12-23", "leave-to": "2026-12-23", "leave-reason": "" })
    jest.useRealTimers()
  })

  it("has no reason field unless asked, and can be disabled", () => {
    const { rerender } = render(<NepaliLeaveRequest policy={policy} />)
    expect(screen.queryByRole("textbox")).toBeNull()
    expect(status()).toHaveTextContent("Choose the first and the last day")
    rerender(<NepaliLeaveRequest policy={policy} disabled reason={{ required: true, maxLength: 100 }} />)
    expect(screen.getByLabelText("First and last day")).toBeDisabled()
    expect(within(screen.getByRole("group")).getByRole("textbox")).toBeDisabled()
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "100")
  })

  it("can be controlled", () => {
    function Controlled() {
      const [value, setValue] = useState<DateRange | null>(range("2083-09-08"))
      return (
        <>
          <NepaliLeaveRequest policy={policy} value={value} onValueChange={(next) => setValue(next ?? null)} />
          <button onClick={() => setValue(null)}>Empty</button>
        </>
      )
    }
    render(<Controlled />)
    expect(status()).toHaveTextContent("1 working day 1 day in all")
    fireEvent.click(screen.getByText("Empty"))
    expect(status()).toHaveTextContent("Choose the first and the last day")
  })
})
