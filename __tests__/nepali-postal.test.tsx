import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { DISTRICTS, MUNICIPALITIES, type NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { getOldPostalDistricts, getPostalCode, parsePostalCode } from "@/registry/nepali/lib/nepali-postal"
import { OLD_POSTAL_DISTRICTS, POSTAL_ROWS } from "@/registry/nepali/lib/nepali-postal-data"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliPostalCodeInput } from "@/registry/nepali/ui/nepali-postal-code-input"

const kathmandu = { province: 3, district: 27, municipality: 307 }
const codeOf = (name: string) =>
  getPostalCode({ municipality: MUNICIPALITIES.find((place) => place.name.en === name)!.id })

describe("data", () => {
  it("has one code for each municipality, in its own province and district", () => {
    const codes = MUNICIPALITIES.map(({ id }) => getPostalCode({ municipality: id }))
    expect(new Set(codes).size).toBe(753)
    expect(POSTAL_ROWS).toHaveLength(77)
    for (const [prefix, ...ids] of POSTAL_ROWS) {
      const districts = new Set(ids.map((id) => MUNICIPALITIES.find((place) => place.id === id)!.district))
      expect(districts.size).toBe(1)
      const [id] = districts
      expect(DISTRICTS.find((district) => district.id === id)!.province).toBe(Math.floor(prefix / 100))
      // The whole district, and nothing else.
      expect(ids).toHaveLength(MUNICIPALITIES.filter(({ district }) => district === id).length)
    }
  })
  it.each([
    ["Kathmandu", "30608"], ["Pokhara", "40504"], ["Lalitpur", "30802"], ["Butwal", "50802"],
    ["Biratnagar", "11214"], ["Bharatpur", "31304"], ["Birgunj", "20807"],
  ])("has the published code of %s", (name, code) => expect(codeOf(name)).toBe(code))
  it("has all 75 old districts, which are 77 today", () => {
    expect(OLD_POSTAL_DISTRICTS).toHaveLength(75)
    expect(new Set(OLD_POSTAL_DISTRICTS.flat()).size).toBe(77)
  })
})

describe("functions", () => {
  it("reads back every code, with and without its ward", () => {
    for (const { id, district, wards } of MUNICIPALITIES) {
      const { province } = DISTRICTS.find((place) => place.id === district)!
      const address = { province, district, municipality: id }
      expect(parsePostalCode(getPostalCode(address)!)).toEqual(address)
      expect(parsePostalCode(getPostalCode({ ...address, ward: wards }, { ward: true })!)).toEqual({ ...address, ward: wards })
    }
  })
  it("reads either script, spaces and dashes", () => {
    expect(parsePostalCode("३०६०८-१६")).toEqual({ ...kathmandu, ward: 16 })
    expect(parsePostalCode(" 30608 ")).toEqual(kathmandu)
  })
  it.each(["", "3060", "306081", "3060800", "3060833", "99999", "44600", "30600", "30699"])("does not take %s", (text) =>
    expect(parsePostalCode(text)).toBeNull()
  )
  it("has no code without a municipality, and no ward that isn't there", () => {
    expect(getPostalCode({ province: 3, district: 27 })).toBeUndefined()
    expect(getPostalCode({ municipality: 9999 })).toBeUndefined()
    expect(getPostalCode({ ...kathmandu, ward: 99 }, { ward: true })).toBe("30608")
    expect(getPostalCode({ ...kathmandu, ward: 1 })).toBe("30608")
  })
  it.each([
    ["44600", ["Kathmandu"]], ["३३७००", ["Kaski"]], ["57204", ["Jhapa"]], ["10900", ["Kailali"]], ["57500", ["Taplejung"]],
    ["33000", ["Nawalparasi East", "Nawalparasi West"]],
    ["10101", []], // in use again
    ["34600", []], // region 3 ended with 40
    ["57600", []], ["10000", []], ["4460", []], ["99999", []],
  ])("tells where the old code %s was from", (code, names) =>
    expect(getOldPostalDistricts(code).map(({ name }) => name.en).sort()).toEqual(names)
  )
})

describe("NepaliPostalCodeInput", () => {
  const field = () => screen.getByRole<HTMLInputElement>("textbox")
  const type = (text: string) => fireEvent.change(field(), { target: { value: text } })

  it("fills in the address picker, and the other way round", () => {
    function Form() {
      const [address, setAddress] = useState<NepaliAddress>({})
      return (
        <>
          <NepaliAddressPicker value={address} onValueChange={setAddress} />
          <NepaliPostalCodeInput value={address} onValueChange={setAddress} />
        </>
      )
    }
    render(<Form />)
    type("30608")
    expect(screen.getByLabelText("District")).toHaveValue("27")
    expect(screen.getByLabelText("Municipality")).toHaveValue("307")
    fireEvent.change(screen.getByLabelText("Ward"), { target: { value: "16" } })
    expect(field()).toHaveValue("30608")
    // Typing the same place again keeps the ward.
    type("3060")
    type("30608")
    expect(screen.getByLabelText("Ward")).toHaveValue("16")
    type("3060805")
    expect(screen.getByLabelText("Ward")).toHaveValue("5")
    // Another place takes over from what was being typed.
    type("446")
    fireEvent.change(screen.getByLabelText("Province"), { target: { value: "4" } })
    expect(field()).toHaveValue("")
    type("40504")
    type("")
    expect(screen.getByLabelText("Municipality")).toHaveValue("414")
    fireEvent.blur(field())
    expect(screen.getByLabelText("Province")).toHaveValue("")
  })

  it("explains an old code at once, and a mistake when it is finished", () => {
    const onValueChange = jest.fn()
    render(<NepaliPostalCodeInput onValueChange={onValueChange} />)
    type("44600")
    expect(field()).toBeInvalid()
    expect(field()).toHaveAccessibleDescription(/old code, from Kathmandu district/)
    type("99999")
    expect(field()).toBeValid()
    fireEvent.blur(field())
    expect(field()).toHaveAccessibleDescription(/No place in Nepal/)
    type("306")
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(field()).toHaveAccessibleDescription(/5 digits, or 7/)
    expect(field().validationMessage).toMatch(/5 digits/)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it("takes the address away when wrong text is left in the field", () => {
    const onValueChange = jest.fn()
    const { container } = render(
      <form><NepaliPostalCodeInput defaultValue={kathmandu} onValueChange={onValueChange} /></form>
    )
    type("101")
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.blur(field())
    expect(onValueChange.mock.calls).toEqual([[{}]])
    expect(field()).toHaveValue("101")
    expect(field()).toBeInvalid()
    expect(container.querySelector("form")!.checkValidity()).toBe(false)
    fireEvent.blur(field())
    expect(onValueChange).toHaveBeenCalledTimes(1)
    type("30608")
    fireEvent.blur(field())
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ municipality: 307 }))
    expect(field()).toBeValid()
  })

  it("shows the ward and the place, in Nepali", () => {
    render(<NepaliPostalCodeInput defaultValue={{ ...kathmandu, ward: 16 }} ward showPlace locale="ne" />)
    expect(field()).toHaveValue("३०६०८१६")
    expect(field()).toHaveAccessibleDescription("काठमाडौँ-१६, काठमाडौँ")
    type("44600")
    expect(field()).toHaveValue("४४६००")
    expect(field()).toHaveAccessibleDescription(/काठमाडौँ जिल्लाको पुरानो कोड/)
  })

  it("sends English digits in a form, nothing half typed, and resets", async () => {
    const { container } = render(<form><NepaliPostalCodeInput name="zip" defaultValue={kathmandu} locale="ne" /></form>)
    const form = container.querySelector("form")!
    const sent = () => new FormData(form).get("zip")
    expect(sent()).toBe("30608")
    type("405")
    expect(sent()).toBe("")
    type("40504")
    expect(sent()).toBe("40504")
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(sent()).toBe("30608")
    expect(field()).toHaveValue("३०६०८")
  })

  it("copies English digits, and says so if it can't", async () => {
    const writeText = jest.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error())
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true })
    render(<NepaliPostalCodeInput defaultValue={kathmandu} locale="ne" />)
    await act(async () => fireEvent.click(screen.getByRole("button")))
    expect(writeText).toHaveBeenCalledWith("30608")
    expect(screen.getByRole("button", { name: "कपी भयो" })).toBeInTheDocument()
    await act(async () => fireEvent.click(screen.getByRole("button")))
    expect(screen.getByText("कोड कपी गर्न सकिएन।")).toBeInTheDocument()
  })
})
