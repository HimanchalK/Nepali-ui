import { act, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"

import { NepaliBilling } from "@/registry/nepali/blocks/nepali-billing"
import { NepaliDeliveryForm } from "@/registry/nepali/blocks/nepali-delivery-form"
import { NepaliPhoneSignIn } from "@/registry/nepali/blocks/nepali-phone-sign-in"

const button = (name: string | RegExp) => screen.getByRole("button", { name })
const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } })
const press = (name: string | RegExp) => act(async () => void fireEvent.click(button(name)))
const settle = () => act(async () => void (await new Promise((done) => setTimeout(done, 40))))

describe("NepaliPhoneSignIn", () => {
  const phone = () => screen.getByLabelText("Mobile number")
  const code = () => screen.getByLabelText("Code from the text message")
  const setUp = (props: Partial<React.ComponentProps<typeof NepaliPhoneSignIn>> = {}) => {
    const all = { sendCode: jest.fn(async () => {}), checkCode: jest.fn(async () => {}), onSignedIn: jest.fn(), ...props }
    render(<NepaliPhoneSignIn {...all} />)
    return all
  }
  const toCode = async () => {
    type(phone(), "९८४१२३४५६७")
    await press("Send code")
    await settle()
  }

  it("sends, checks the last digit at once, and signs in", async () => {
    const { sendCode, checkCode, onSignedIn } = setUp()
    await toCode()
    expect(sendCode).toHaveBeenCalledWith("+9779841234567")
    expect(code()).toHaveFocus()
    expect(screen.getByText(/984-1234567/)).toBeInTheDocument()
    await act(async () => type(code(), "१२३४५६"))
    expect(checkCode).toHaveBeenCalledWith("+9779841234567", "123456")
    expect(onSignedIn).toHaveBeenCalledTimes(1)
  })
  it("does nothing without a readable number", async () => {
    const { sendCode } = setUp()
    type(phone(), "12")
    await act(async () => void fireEvent.submit(phone().closest("form")!))
    expect(sendCode).not.toHaveBeenCalled()
  })
  it("shows why a code was not sent, and stays", async () => {
    setUp({ sendCode: async () => "Too many codes today." })
    await toCode()
    expect(screen.getByRole("alert")).toHaveTextContent("Too many codes today.")
    expect(phone()).toHaveAccessibleDescription("Too many codes today.")
    expect(phone()).toHaveValue("९८४१२३४५६७")
  })
  it("keeps to the number that has the code, if another is typed meanwhile", async () => {
    let sent = () => {}
    const { checkCode } = setUp({ sendCode: () => new Promise<void>((done) => (sent = done)) })
    type(phone(), "9841111111")
    fireEvent.click(button("Send code"))
    type(phone(), "98422")
    await act(async () => sent())
    expect(screen.getByText(/984-1111111/)).toBeInTheDocument()
    await act(async () => type(code(), "123456"))
    expect(checkCode).toHaveBeenCalledWith("+9779841111111", "123456")
  })
  it("empties a wrong code, and takes the next", async () => {
    const checkCode = jest.fn().mockResolvedValueOnce("Wrong code.").mockResolvedValue(undefined)
    const { onSignedIn } = setUp({ checkCode })
    await toCode()
    await act(async () => type(code(), "111111"))
    expect(screen.getByRole("alert")).toHaveTextContent("Wrong code.")
    expect(code()).toHaveValue("")
    expect(onSignedIn).not.toHaveBeenCalled()
    await act(async () => type(code(), "222222"))
    expect(onSignedIn).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alert")).toBeNull()
  })
  it("survives a lost connection", async () => {
    setUp({ sendCode: () => Promise.reject(new TypeError("Failed to fetch")) })
    await toCode()
    expect(screen.getByRole("alert")).toHaveTextContent("Check your connection")
  })
  it("does not call a redirect of a server action a failure", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;push;/;303;" })
    setUp({ checkCode: () => Promise.reject(redirect) })
    await toCode()
    await act(async () => type(code(), "123456"))
    expect(screen.queryByRole("alert")).toBeNull()
  })
  it("sends once for two quick clicks, and checks once for the last digit and Enter", async () => {
    let done = () => {}
    const slow = jest.fn(() => new Promise<void>((resolve) => (done = resolve)))
    const { sendCode } = setUp({ sendCode: slow, checkCode: slow })
    type(phone(), "9841234567")
    fireEvent.click(button("Send code"))
    fireEvent.click(button("Send code"))
    expect(sendCode).toHaveBeenCalledTimes(1)
    await act(async () => done())
    await settle()
    type(code(), "123456")
    fireEvent.submit(code().closest("form")!)
    expect(slow).toHaveBeenCalledTimes(2)
    await act(async () => done())
  })
  it("goes back to the number, which is still there", async () => {
    setUp()
    await toCode()
    await press("Change number")
    await settle()
    expect(phone()).toHaveValue("984-1234567")
    expect(phone()).toHaveFocus()
  })
})

describe("NepaliDeliveryForm", () => {
  it.each(["en", "ne"] as const)("sends every field, in %s", (locale) => {
    const { container } = render(<NepaliDeliveryForm locale={locale} />)
    const form = container.querySelector("form")!
    const field = (name: string) => container.querySelector<HTMLInputElement>(`[id$="-${name}"]`)!
    type(field("name"), "सीता")
    type(field("phone"), "9841234567")
    type(field("landmark"), "गणेश मन्दिर")
    const sent = Object.fromEntries(new FormData(form))
    expect(sent).toMatchObject({ name: "सीता", phone: "+9779841234567", landmark: "गणेश मन्दिर", note: "" })
    expect(sent).toHaveProperty("address-province")
    expect(form.checkValidity()).toBe(false)
  })
})

describe("NepaliBilling", () => {
  const seller = { name: "Shree Ganesh Stores" }
  const write = () => {
    type(screen.getAllByRole("textbox", { name: "Item" })[0], "Rice")
    type(screen.getAllByRole("textbox", { name: /rate/i })[0], "1000")
  }
  beforeEach(() => void jest.useFakeTimers({ now: new Date("2026-12-28T19:00:00Z") })) // the 29th in Nepal
  afterEach(() => void jest.useRealTimers())

  it("asks for what is missing before it saves", async () => {
    const saveBill = jest.fn()
    render(<NepaliBilling seller={seller} saveBill={saveBill} />)
    await press("Save bill")
    expect(saveBill).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent("name and a rate")
  })
  it("saves on Nepal's day, then prints with the number, and starts anew", async () => {
    const saveBill = jest.fn(async () => 42)
    window.print = jest.fn()
    render(<NepaliBilling seller={seller} vatPercent={13} saveBill={saveBill} />)
    write()
    expect(screen.queryByRole("button", { name: "Print" })).toBeNull()
    await press("Save bill")
    expect(saveBill).toHaveBeenCalledWith(expect.objectContaining({ items: [expect.objectContaining({ name: "Rice", rate: 1000 })] }), "2026-12-29", expect.any(String))
    expect(screen.getByRole("article")).toHaveTextContent("42")
    expect(screen.getAllByRole("textbox", { name: /rate/i })[0]).toBeDisabled()
    expect(button("Print")).toHaveFocus()
    await press("Print")
    expect(window.print).toHaveBeenCalledTimes(1)
    await press("New bill")
    await act(async () => void jest.advanceTimersByTime(50))
    expect(document.activeElement?.tagName).toBe("INPUT")
    expect(screen.queryByRole("article")).toBeNull()
    expect(button("Save bill")).toBeInTheDocument()
  })
  it("keeps the bill if saving fails, and can try again", async () => {
    const saveBill = jest.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue("A-1")
    render(<NepaliBilling seller={seller} saveBill={saveBill} />)
    write()
    await press("Save bill")
    expect(screen.getByRole("alert")).toHaveTextContent("not saved")
    expect(screen.getAllByRole("textbox", { name: /rate/i })[0]).toHaveValue("1,000")
    await press("Save bill")
    expect(screen.getByRole("article")).toHaveTextContent("A-1")
    const keys = () => saveBill.mock.calls.map(([, , key]) => key)
    expect(keys()[1]).toBe(keys()[0]) // the server can tell it is the same bill
    await press("New bill")
    write()
    await press("Save bill")
    expect(keys()[2]).not.toBe(keys()[0])
  })
  it("keeps the day of the first try, if the second is after midnight", async () => {
    jest.setSystemTime(new Date("2026-12-29T18:10:00Z")) // 23:55
    const saveBill = jest.fn().mockRejectedValueOnce(new Error("reply lost")).mockResolvedValue(7)
    render(<NepaliBilling seller={seller} saveBill={saveBill} />)
    write()
    await press("Save bill")
    await act(async () => void jest.advanceTimersByTime(10 * 60_000))
    await press("Save bill")
    expect(saveBill.mock.calls.map(([, date]) => date)).toEqual(["2026-12-29", "2026-12-29"])
    expect(screen.getByRole("article")).toHaveTextContent("29 Dec 2026")
  })
  it("saves once for two quick clicks", async () => {
    const saveBill = jest.fn(() => new Promise<number>(() => {}))
    render(<NepaliBilling seller={seller} saveBill={saveBill} />)
    write()
    fireEvent.click(button("Save bill"))
    fireEvent.click(button("Save bill"))
    expect(saveBill).toHaveBeenCalledTimes(1)
  })
})
