import { act, fireEvent, render, screen } from "@testing-library/react"

import { formatBSDate, parseBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliCalendar } from "@/registry/nepali/ui/nepali-calendar"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"
import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"

const OLD = parseBSDate("2083-01-01")!
const write = (input: HTMLElement, value: string) => fireEvent.change(input, { target: { value } })
const days = (change: jest.Mock) => change.mock.calls.map(([date]) => date && formatBSDate(date, "yyyy-MM-dd"))

// Popovers are positioned asynchronously; let that finish before teardown.
afterEach(() => act(async () => {}))

describe("a whole date that is wrong", () => {
  const change = jest.fn()
  beforeEach(() => change.mockClear())
  const field = (props: Partial<React.ComponentProps<typeof NepaliDateInput>> = {}) => {
    const { container } = render(<form><NepaliDateInput name="date" defaultValue={OLD} onValueChange={change} {...props} /></form>)
    return { input: screen.getByRole("textbox"), sent: () => new FormData(container.querySelector("form")!).get("date") }
  }

  it.each(["2083-03-33", "2083-13-01", "2083-00-10", "2083-01-00", "२०८३-०३-३३", "2083/3/33", "2083 3 33", "2101-01-01", "20830333"])("%s takes the old date away at once, and once only", (text) => {
    const { input, sent } = field()
    expect(sent()).toBe("2026-04-14")
    write(input, text)
    expect(change.mock.calls).toEqual([[undefined, undefined]])
    expect(sent()).toBe("")
    // It is only marked when the field is left.
    expect(input).not.toHaveAttribute("aria-invalid", "true")
    fireEvent.blur(input)
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).not.toHaveValue("")
    expect(change).toHaveBeenCalledTimes(1)
  })

  it("is also a pasted one with a digit too many", () => {
    const { input } = field()
    fireEvent.input(input, { target: { value: "2083-01-155" }, inputType: "insertFromPaste" })
    expect(change.mock.calls).toEqual([[undefined, undefined]])
    expect(input).toHaveValue("2083-01-155")
  })

  it.each(["2083-", "2083-0", "2083-03-", "2083-13-", "2083-3"])("%s is half a date, and keeps it", (text) => {
    const { input, sent } = field()
    write(input, text)
    expect(change).not.toHaveBeenCalled()
    expect(sent()).toBe("2026-04-14")
  })

  it("has no gap on the way to a good one", () => {
    const { input } = field()
    for (const text of ["2083-03-", "2083-03-3", "2083-03-30"]) write(input, text)
    expect(days(change)).toEqual(["2083-03-03", "2083-03-30"])
  })

  it("is also one that is disabled, but not its first digit", () => {
    const { input } = field({ disabled: [parseBSDate("2083-03-03")!, parseBSDate("2083-03-31")!] })
    write(input, "2083-03-3")
    expect(change).not.toHaveBeenCalled()
    write(input, "2083-03-31")
    expect(days(change)).toEqual([undefined])
  })

  it("leaves no answer in the converter", () => {
    render(<NepaliDateConverter defaultValue={OLD} onValueChange={change} />)
    const input = screen.getByLabelText("Date in BS")
    write(input, "2083-03-33")
    expect(screen.getByRole("status")).toHaveTextContent("Enter a date on either side.")
    expect(screen.getByLabelText("Date in AD")).toHaveValue("")
    expect(input).toHaveValue("2083-03-33")
    fireEvent.blur(input)
    expect(screen.getByRole("status")).toHaveTextContent("There is no such day.")
    write(input, "2083-03-31")
    expect(screen.getByRole("status")).toHaveTextContent("31 Asar 2083")
    expect(days(change)).toEqual([undefined, "2083-03-31"])
  })

  it("leaves no day of issue in a citizenship number", () => {
    const { container } = render(<form><NepaliCitizenshipInput name="c" defaultValue={{ issuedOn: OLD }} onValueChange={change} /></form>)
    const issued = [...container.querySelectorAll("input")].find((input) => input.value === "2083-01-01")!
    write(issued, "2083-03-33")
    expect(change.mock.calls.at(-1)![1]).toBeUndefined()
    expect(new FormData(container.querySelector("form")!).get("c-issued-on")).toBe("")
  })
})

describe("a year whose calendar is not published", () => {
  const on = (date: string, locale?: "ne") => render(<NepaliDateConverter locale={locale} defaultValue={parseBSDate(date)!} />).unmount
  it("is estimated in the converter, in both languages", () => {
    for (const [date, isEstimated] of [["2083-12-30", false], ["2084-01-01", true], ["2100-12-30", true], ["1975-01-01", false]] as const) {
      for (const [locale, word] of [[undefined, "Estimated"], ["ne", "अनुमानित"]] as const) {
        const unmount = on(date, locale)
        // In the live region, so that it is read with the result.
        expect([date, word, screen.getByRole("status").textContent!.includes(word)]).toEqual([date, word, isEstimated])
        unmount()
      }
    }
  })

  it("is estimated in the calendar, once for a month, and said when it comes up", () => {
    const { container } = render(<NepaliCalendar mode="single" numberOfMonths={2} defaultMonth={parseBSDate("2083-11-01")!} />)
    const notes = () => [...container.querySelectorAll("[data-slot=estimated]")].map((note) => note.textContent)
    expect(notes()).toEqual(["", ""])
    // A live region is only read if it was there before its text.
    for (const note of container.querySelectorAll("[data-slot=estimated]")) expect(note).toHaveAttribute("role", "status")
    fireEvent.click(screen.getByRole("button", { name: /next month/i }))
    expect(notes()).toEqual(["", "Estimated"])
    fireEvent.click(screen.getByRole("button", { name: /next month/i }))
    expect(notes()).toEqual(["Estimated", "Estimated"])
  })

  it("is estimated in the Nepali calendar, and without the AD dates", () => {
    render(<NepaliCalendar locale="ne" showGregorian={false} defaultMonth={parseBSDate("2100-12-01")!} />)
    expect(screen.getByText("अनुमानित")).toBeVisible()
  })

  it("is estimated in the calendar of a field", () => {
    render(<NepaliDateInput defaultValue={parseBSDate("2084-05-05")!} />)
    fireEvent.click(screen.getByRole("button"))
    expect(screen.getByText("Estimated")).toBeInTheDocument()
  })
})
