import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import {
  LAND_SYSTEMS,
  LAND_UNITS,
  convertLandArea,
  formatLandArea,
  formatSquareFeet,
  formatSquareMetres,
  joinLandArea,
  landAreaInWords,
  splitLandArea,
} from "@/registry/nepali/lib/nepali-land-area"
import { NepaliLandAreaInput } from "@/registry/nepali/ui/nepali-land-area-input"

const PLOT = 12470.734375 // 2-4-1-3

describe("the functions", () => {
  it("know the units", () => {
    expect(convertLandArea(1, "ropani", "aana")).toBe(16)
    expect(convertLandArea(1, "ropani", "paisa")).toBe(64)
    expect(convertLandArea(1, "ropani", "daam")).toBe(256)
    expect(convertLandArea(1, "ropani", "square-feet")).toBe(74 * 74)
    expect(convertLandArea(1, "bigha", "kattha")).toBe(20)
    expect(convertLandArea(1, "bigha", "dhur")).toBe(400)
    expect(convertLandArea(1, "bigha", "square-feet")).toBe(72900)
    // As in the table of Hamro Patro.
    expect(convertLandArea(1, "ropani", "square-metres")).toBeCloseTo(508.737, 3)
    expect(convertLandArea(1, "kattha", "square-metres")).toBeCloseTo(338.6316, 4)
    expect(convertLandArea(1, "bigha", "ropani")).toBeCloseTo(13.3126, 4)
    expect(convertLandArea(508.73704704, "square-metres", "ropani")).toBeCloseTo(1, 10)
  })

  it("split every daam and dhur back into what it was joined from", () => {
    for (const system of ["hills", "terai"] as const) {
      const size = LAND_UNITS[LAND_SYSTEMS[system].at(-1)!].squareFeet
      const wrong = []
      for (let hundredths = 0; hundredths < 100_000; hundredths += 7) {
        const area = Number(((hundredths / 100) * size).toFixed(8))
        if (joinLandArea(splitLandArea(area, system)) !== area) wrong.push(area)
      }
      expect(wrong).toEqual([])
    }
  })

  it("carry over", () => {
    expect(splitLandArea(joinLandArea({ aana: 20 }))).toEqual({ ropani: 1, aana: 4, paisa: 0, daam: 0 })
    // Rounded up, 19.999 dhur are a kattha.
    expect(splitLandArea(19.999 * 182.25, "terai")).toEqual({ bigha: 0, kattha: 1, dhur: 0 })
  })

  it("write an area", () => {
    expect(joinLandArea({ ropani: 2, aana: 4, paisa: 1, daam: 3 })).toBe(PLOT)
    expect(formatLandArea(PLOT)).toBe("2-4-1-3")
    expect(formatLandArea(PLOT, "terai", "ne")).toBe("०-३-८.४३")
    expect(landAreaInWords(PLOT)).toBe("2 ropani 4 aana 1 paisa 3 daam")
    expect(landAreaInWords(PLOT, "hills", "ne")).toBe("२ रोपनी ४ आना १ पैसा ३ दाम")
    expect(landAreaInWords(72900, "terai")).toBe("1 bigha")
    expect(landAreaInWords(0)).toBe("0 ropani")
    expect(formatSquareFeet(PLOT)).toBe("12,470.73 sq ft")
    expect(formatSquareMetres(PLOT)).toBe("1,158.57 sq m")
    expect(formatSquareMetres(PLOT, "ne")).toBe("१,१५८.५७ वर्ग मिटर")
    for (const none of [undefined, null, -1, NaN, Infinity]) {
      expect(formatLandArea(none)).toBe("")
      expect(landAreaInWords(none)).toBe("")
      expect(formatSquareFeet(none)).toBe("")
      expect(formatSquareMetres(none)).toBe("")
    }
  })
})

const field = (name: string) => screen.getByRole("textbox", { name }) as HTMLInputElement
const values = () => screen.getAllByRole("textbox").map((input) => (input as HTMLInputElement).value)
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } })
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

describe("NepaliLandAreaInput", () => {
  it("carries over on blur, not while typing", () => {
    const onValueChange = jest.fn()
    render(<NepaliLandAreaInput onValueChange={onValueChange} />)
    expect(screen.getByRole("status")).toHaveTextContent("0 sq ft 0 sq m")
    expect(screen.getByText("1 ropani = 16 aana = 64 paisa = 256 daam")).toBeInTheDocument()
    type("aana", "20")
    expect(values()).toEqual(["", "20", "", ""])
    expect(onValueChange).toHaveBeenLastCalledWith(6845)
    expect(screen.getByRole("status")).toHaveTextContent("6,845 sq ft 635.92 sq m")
    fireEvent.blur(field("aana"))
    expect(values()).toEqual(["1", "4", "", ""])
    expect(onValueChange).toHaveBeenCalledTimes(1)
  })

  it("keeps the area when the units are switched", () => {
    const onValueChange = jest.fn()
    const onSystemChange = jest.fn()
    render(<NepaliLandAreaInput defaultValue={PLOT} onValueChange={onValueChange} onSystemChange={onSystemChange} />)
    press("Terai")
    expect(onSystemChange).toHaveBeenCalledWith("terai")
    expect(values()).toEqual(["", "3", "8.43"])
    // What two decimals of a dhur don't show stays when another unit is typed.
    type("bigha", "1")
    type("bigha", "")
    fireEvent.blur(field("bigha"))
    expect(onValueChange).toHaveBeenLastCalledWith(PLOT)
    press("Hills")
    expect(values()).toEqual(["2", "4", "1", "3"])
  })

  it("takes decimals in the smallest unit only, two of them", () => {
    render(<NepaliLandAreaInput />)
    type("ropani", "1.5")
    expect(field("ropani")).toHaveValue("")
    type("daam", "2.")
    expect(field("daam")).toHaveValue("2.")
    type("daam", "2.25")
    type("daam", "2.255")
    expect(field("daam")).toHaveValue("2.25")
    for (const wrong of ["-1", "abc", "12345678"]) {
      type("aana", wrong)
      expect(field("aana")).toHaveValue("")
    }
  })

  it("keeps the caret where a digit is typed", () => {
    render(<NepaliLandAreaInput locale="ne" defaultValue={12 * 5476} />)
    const input = field("रोपनी")
    input.focus()
    fireEvent.change(input, { target: { value: "१3२", selectionStart: 2, selectionEnd: 2 } })
    expect(input).toHaveValue("१३२")
    expect(input.selectionStart).toBe(2)
  })

  it("is empty once every field is, and 0 if that was typed", () => {
    const onValueChange = jest.fn()
    render(<NepaliLandAreaInput onValueChange={onValueChange} />)
    type("paisa", "0")
    expect(onValueChange).toHaveBeenLastCalledWith(0)
    type("paisa", "")
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
  })

  it("speaks Nepali", () => {
    render(<NepaliLandAreaInput locale="ne" defaultSystem="terai" defaultValue={3645} />)
    expect(screen.getByRole("group", { name: "जग्गाको क्षेत्रफल" })).toBeInTheDocument()
    expect(field("कठ्ठा")).toHaveValue("१")
    type("धुर", "१०")
    expect(screen.getByRole("status")).toHaveTextContent("५,४६७.५ वर्ग फिट")
    expect(screen.getByText("१ बिघा = २० कठ्ठा = ४०० धुर")).toBeInTheDocument()
  })

  it("can be controlled", () => {
    function Controlled() {
      const [area, setArea] = useState<number>()
      return (
        <>
          <NepaliLandAreaInput value={area} onValueChange={setArea} />
          <button onClick={() => setArea(5476)}>One</button>
          <button onClick={() => setArea(undefined)}>None</button>
        </>
      )
    }
    render(<Controlled />)
    type("aana", "18")
    expect(field("aana")).toHaveValue("18")
    press("One")
    expect(values()).toEqual(["1", "", "", ""])
    press("None")
    expect(values()).toEqual(["", "", "", ""])
  })

  it("lets its parent choose the units", () => {
    const { rerender } = render(<NepaliLandAreaInput system="hills" defaultValue={72900} />)
    press("Terai")
    expect(values()).toHaveLength(4)
    rerender(<NepaliLandAreaInput system="terai" defaultValue={72900} />)
    expect(values()).toEqual(["1", "", ""])
  })

  it("works in a form", async () => {
    const { container } = render(
      <form>
        <label htmlFor="plot">Plot</label>
        <NepaliLandAreaInput id="plot" name="area" required />
        <button type="reset">Reset</button>
      </form>
    )
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    type("aana", "4")
    expect(form.checkValidity()).toBe(true)
    expect(new FormData(form).get("area")).toBe("1369")
    expect(screen.getByLabelText(/Plot/)).toHaveAttribute("id", "plot")
    press("Reset")
    await screen.findByText("0 sq ft")
    expect(values()).toEqual(["", "", "", ""])
  })
})
