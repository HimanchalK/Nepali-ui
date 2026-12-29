import { useState } from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"

import { DISTRICTS } from "@/registry/nepali/lib/nepali-address"
import {
  CITIZENSHIP_DISTRICTS,
  CITIZENSHIP_TYPES,
  couldBeCitizenshipNumber,
  getCitizenshipDistrict,
  tidyCitizenshipNumber,
  type NepaliCitizenship,
} from "@/registry/nepali/lib/nepali-citizenship"
import { convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { NepaliCitizenshipInput } from "@/registry/nepali/ui/nepali-citizenship-input"

const number = () => screen.getByLabelText(/Certificate number|नागरिकता नम्बर/) as HTMLInputElement
const district = () => screen.getByLabelText(/District of issue|जारी जिल्ला/) as HTMLInputElement
const date = () => screen.getByLabelText(/Date of issue|जारी मिति/) as HTMLInputElement
const type = () => screen.getByLabelText(/Type of citizenship|नागरिकताको किसिम/) as HTMLSelectElement
const enter = (field: HTMLElement, value: string) => {
  fireEvent.focus(field)
  fireEvent.change(field, { target: { value } })
  fireEvent.blur(field)
}
const pick = (query: string, option: RegExp) => {
  fireEvent.change(district(), { target: { value: query } })
  fireEvent.click(screen.getByRole("option", { name: option }))
}

describe("tidyCitizenshipNumber", () => {
  it.each([
    ["२७ – ०१ – ७० – ०१२३४", "27-01-70-01234"],
    ["  12/34 / 567 ", "12/34/567"],
    ["१२३४।५६", "1234/56"],
    ["12 345", "12 345"],
    ["12345678901", "12345678901"],
    ["का.जि. ४५", "का.जि. 45"],
    ["", ""],
  ])("%s", (text, tidy) => expect(tidyCitizenshipNumber(text)).toBe(tidy))

  it("only turns down what can't be a number", () => {
    for (const text of ["1", "१२-३४", "12/3 45", "का.जि. ४५", "A-12", "123456789012345678"])
      expect(couldBeCitizenshipNumber(text)).toBe(true)
    for (const text of ["", " ", "-/-", "abc", "12@34", "<12>"])
      expect(couldBeCitizenshipNumber(text)).toBe(false)
  })
})

describe("CITIZENSHIP_DISTRICTS", () => {
  it("has every district of today by its id, and three former ones", () => {
    const values = CITIZENSHIP_DISTRICTS.map(({ value }) => value)
    expect(new Set(values).size).toBe(80)
    for (const { id, name } of DISTRICTS) expect(getCitizenshipDistrict(String(id))?.name).toEqual(name)
    expect(CITIZENSHIP_DISTRICTS.filter(({ former }) => former).map(({ value }) => value)).toEqual([
      "former-nawalparasi",
      "former-rukum",
      "former-tibrikot",
    ])
    expect(getCitizenshipDistrict(undefined)).toBeUndefined()
  })
})

describe("NepaliCitizenshipInput", () => {
  it("collects one value from four fields", () => {
    const onValueChange = jest.fn()
    render(<NepaliCitizenshipInput onValueChange={onValueChange} />)
    const group = screen.getByRole("group", { name: "Citizenship certificate" })
    expect(group.tagName).toBe("FIELDSET")
    enter(number(), "१२ - ३४ / ५६७")
    expect(number()).toHaveValue("12-34/567")
    pick("kathm", /Kathmandu/)
    enter(date(), "2060-01-15")
    fireEvent.change(type(), { target: { value: "descent" } })
    expect(onValueChange).toHaveBeenLastCalledWith({
      number: "12-34/567",
      district: "27",
      issuedOn: convertBSToAD({ year: 2060, month: 0, day: 15 }),
      type: "descent",
    }, "2003-04-28")
    expect(within(group).queryByRole("alert")).toBeNull()
    fireEvent.change(type(), { target: { value: "" } })
    enter(number(), "")
    expect(Object.keys(onValueChange.mock.lastCall![0]).sort()).toEqual(["district", "issuedOn"])
  })

  it("keeps the number as typed until the field is left", () => {
    render(<NepaliCitizenshipInput />)
    fireEvent.change(number(), { target: { value: "१२ - " } })
    expect(number()).toHaveValue("१२ - ")
  })

  it("offers a former district before the ones it became, in either script", () => {
    const onValueChange = jest.fn()
    const { rerender } = render(<NepaliCitizenshipInput onValueChange={onValueChange} />)
    for (const query of ["nawalparasi", "नवलपरासी"]) {
      fireEvent.change(district(), { target: { value: query } })
      const options = screen.getAllByRole("option").filter((option) => option.tagName === "LI")
      expect(options).toHaveLength(3)
      expect(options[0]).toHaveTextContent("NawalparasiFormer district, now East and West")
    }
    pick("rukum", /Former/)
    expect(onValueChange).toHaveBeenLastCalledWith({ district: "former-rukum" }, undefined)
    expect(district()).toHaveValue("Rukum")
    rerender(<NepaliCitizenshipInput onValueChange={onValueChange} locale="ne" />)
    expect(district()).toHaveValue("रुकुम")
    pick("tibrikot", /तिब्रिकोट/)
    expect(onValueChange).toHaveBeenLastCalledWith({ district: "former-tibrikot" }, undefined)
    pick("तिब्रीकोट", /तिब्रिकोट/)
  })

  it("finds districts by their other names", () => {
    render(<NepaliCitizenshipInput />)
    for (const [query, name] of [
      ["kavre", "Kavrepalanchok"],
      ["terhathum", "Tehrathum"],
      ["kapilbastu", "Kapilvastu"],
      ["nawalpur", "Nawalparasi East"],
      ["bardaghat susta west", "Nawalparasi West"],
    ]) {
      fireEvent.change(district(), { target: { value: query } })
      expect(screen.getAllByRole("option")[0]).toHaveTextContent(name)
    }
  })

  it("ties each message to its field", () => {
    render(<NepaliCitizenshipInput errors={{ type: "Choose one." }} />)
    enter(number(), "none")
    expect(number()).toBeInvalid()
    expect(number()).toHaveAccessibleDescription(/digits, dashes and slashes/)
    enter(date(), "2060-13-01")
    expect(date()).toHaveAccessibleDescription(/2060-01-15/)
    enter(date(), "2099-01-01")
    expect(date()).toHaveAccessibleDescription(/future/)
    expect(type()).toHaveAccessibleDescription("Choose one.")
    enter(number(), "12")
    expect(number()).toBeValid()
    enter(date(), "2060-01-01")
    expect(date()).not.toHaveAccessibleDescription()
  })

  it("takes today, and not tomorrow", () => {
    jest.useFakeTimers({ now: new Date("2026-12-27T19:00:00Z") }) // the 28th in Nepal
    try {
      const onValueChange = jest.fn()
      render(<NepaliCitizenshipInput onValueChange={onValueChange} />)
      enter(date(), formatBSDate(new Date(2026, 11, 29), "yyyy-MM-dd"))
      expect(date()).toHaveAccessibleDescription(/future/)
      enter(date(), formatBSDate(new Date(2026, 11, 28), "yyyy-MM-dd"))
      expect(onValueChange).toHaveBeenLastCalledWith({ issuedOn: new Date(2026, 11, 28) }, "2026-12-28")
    } finally {
      jest.useRealTimers()
    }
  })

  it("speaks Nepali", () => {
    render(<NepaliCitizenshipInput locale="ne" defaultValue={{ number: "12-34", type: "birth" }} />)
    expect(screen.getByRole("group", { name: "नागरिकताको प्रमाणपत्र" })).toBeInTheDocument()
    expect(number()).toHaveValue("१२-३४")
    expect(type()).toHaveDisplayValue("जन्मको आधारमा")
    expect(within(type()).getAllByRole("option")).toHaveLength(CITIZENSHIP_TYPES.length + 1)
  })

  it("fills a plain form, and is emptied with it", () => {
    jest.useFakeTimers()
    try {
      render(
        <form data-testid="form">
          <NepaliCitizenshipInput name="citizenship" required />
        </form>
      )
      const form = screen.getByTestId("form") as HTMLFormElement
      expect(form.checkValidity()).toBe(false)
      fireEvent.change(number(), { target: { value: "१२-३४" } })
      pick("jhapa", /Jhapa/)
      enter(date(), "2060-01-15")
      fireEvent.change(type(), { target: { value: "naturalized" } })
      expect(form.checkValidity()).toBe(true)
      expect([...new FormData(form)]).toEqual([
        ["citizenship-number", "12-34"],
        ["citizenship-district", "4"],
        ["citizenship-issued-on", "2003-04-28"],
        ["citizenship-type", "naturalized"],
      ])
      form.reset()
      act(() => void jest.runOnlyPendingTimers())
      expect([...new FormData(form)].map(([, value]) => value)).toEqual(["", "", "", ""])
      expect(number()).toHaveValue("")
    } finally {
      jest.useRealTimers()
    }
  })

  it("follows its value, and can be turned off", () => {
    function Controlled() {
      const [value, setValue] = useState<NepaliCitizenship | undefined>({ number: "1", district: "4" })
      return (
        <>
          <NepaliCitizenshipInput value={value} onValueChange={setValue} />
          <button onClick={() => setValue(undefined)}>Empty</button>
        </>
      )
    }
    const { unmount } = render(<Controlled />)
    expect(district()).toHaveValue("Jhapa")
    enter(number(), "2")
    expect(number()).toHaveValue("2")
    fireEvent.click(screen.getByText("Empty"))
    expect(number()).toHaveValue("")
    expect(district()).toHaveValue("")
    unmount()
    render(<NepaliCitizenshipInput disabled />)
    for (const field of [number(), district(), date(), type()]) expect(field).toBeDisabled()
  })
})
