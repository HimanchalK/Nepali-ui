import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"

const bs = () => screen.getByLabelText(/BS|वि\.सं/) as HTMLInputElement
const ad = () => screen.getByLabelText(/AD|ई\.सं/) as HTMLInputElement
const result = () => screen.getByRole("status")
const type = (field: HTMLElement, value: string) => {
  fireEvent.focus(field)
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}

describe("NepaliDateConverter", () => {
  it("converts from either side", () => {
    const onValueChange = jest.fn()
    render(<NepaliDateConverter onValueChange={onValueChange} />)
    expect(result()).toHaveTextContent("Enter a date on either side.")
    type(bs(), "2083-01-01")
    expect(ad()).toHaveValue("2026-04-14")
    expect(result()).toHaveTextContent("1 Baishakh 2083")
    expect(result()).toHaveTextContent("14 April 2026, Tuesday")
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 3, 14), "2026-04-14")
    type(ad(), "2026-12-27")
    expect(bs()).toHaveValue("2083-09-12")
  })

  it("speaks Nepali", () => {
    render(<NepaliDateConverter locale="ne" defaultValue={new Date(2026, 3, 14)} />)
    expect(bs()).toHaveValue("२०८३-०१-०१")
    expect(result()).toHaveTextContent("२०८३ वैशाख १")
    expect(result()).toHaveTextContent("२०२६ अप्रिल १४, मङ्गलबार")
  })

  it("waits for a whole year before it says that one is unknown", () => {
    render(<NepaliDateConverter defaultValue={new Date(2026, 3, 14)} />)
    fireEvent.change(ad(), { target: { value: "0026-04-14" } })
    expect(ad()).toHaveValue("0026-04-14")
    expect(ad()).not.toHaveAttribute("aria-invalid")
    fireEvent.blur(ad())
    expect(ad()).toHaveAttribute("aria-invalid", "true")
    expect(result()).toHaveTextContent("There is no such day. Enter one from 13 April 1918 to")
    type(bs(), "2083-01-02")
    expect(ad()).toHaveValue("2026-04-15")
    expect(ad()).not.toHaveAttribute("aria-invalid")
  })

  it("says what is wrong with a BS date, until there is one", () => {
    render(<NepaliDateConverter />)
    type(bs(), "2083-01-40")
    expect(bs()).toHaveAccessibleDescription(/^There is no such day\. Enter one from 1 Baishakh 1975 to \d+ Chaitra 2100\.$/)
    type(ad(), "2026-04-14")
    expect(result()).toHaveTextContent("1 Baishakh 2083")
    type(ad(), "")
    expect(bs()).toHaveValue("")
    expect(result()).toHaveTextContent("Enter a date on either side.")
  })

  it("takes its first and last day, and none beyond", () => {
    render(<NepaliDateConverter />)
    type(ad(), ad().min)
    expect(bs()).toHaveValue("1975-01-01")
    type(ad(), ad().max)
    expect(bs().value).toMatch(/^2100-12-(29|30|31)$/)
    type(ad(), "2044-12-31")
    expect(bs()).toHaveValue("")
  })

  it("goes to today on the clock it is given", () => {
    jest.useFakeTimers({ now: new Date("2026-12-27T20:00:00Z") })
    render(<NepaliDateConverter timeZone="Asia/Kathmandu" />)
    fireEvent.click(screen.getByRole("button", { name: "Today" }))
    expect(ad()).toHaveValue("2026-12-28")
    jest.useRealTimers()
  })

  it("can be controlled", () => {
    const { rerender } = render(<NepaliDateConverter value={undefined} />)
    type(ad(), "2026-04-14")
    rerender(<NepaliDateConverter value={new Date(2026, 3, 15)} />)
    expect(ad()).toHaveValue("2026-04-15")
    expect(bs()).toHaveValue("2083-01-02")
    rerender(<NepaliDateConverter value={undefined} />)
    expect(ad()).toHaveValue("")
    expect(bs()).toHaveValue("")
    expect(ad()).not.toHaveAttribute("aria-invalid")
    expect(result()).toHaveTextContent("Enter a date on either side.")
  })

  it("is empty after its date was typed and then taken away", () => {
    function Resettable() {
      const [date, setDate] = useState<Date>()
      return (
        <>
          <NepaliDateConverter value={date} onValueChange={setDate} />
          <button onClick={() => setDate(undefined)}>Reset</button>
        </>
      )
    }
    render(<Resettable />)
    type(bs(), "2083-01-40")
    type(ad(), "2026-04-14")
    expect(bs()).toHaveValue("2083-01-01")
    fireEvent.click(screen.getByText("Reset"))
    expect(ad()).toHaveValue("")
    expect(bs()).toHaveValue("")
    expect(ad()).not.toHaveAttribute("aria-invalid")
    expect(bs()).not.toHaveAttribute("aria-invalid", "true")
    type(bs(), "2083-01-01")
    fireEvent.click(screen.getByText("Reset"))
    expect(bs()).toHaveValue("")
    expect(result()).toHaveTextContent("Enter a date on either side.")
  })
})
