import { fireEvent, render, screen, within } from "@testing-library/react"

import { SAVED_RATES } from "@/lib/saved-exchange-rates"
import {
  fetchExchangeRates,
  fromRupees,
  getCurrencyName,
  getNepalDay,
  readExchangeRates,
  toRupees,
  type ExchangeRates,
} from "@/registry/nepali/lib/nepali-exchange-rates"
import {
  NepaliCurrencyConverter,
  NepaliExchangeRates,
} from "@/registry/nepali/ui/nepali-exchange-rates"

const rateOf = (code: string) => SAVED_RATES.rates.find((rate) => rate.code === code)!
const INR = rateOf("INR")
const JPY = rateOf("JPY")
const USD = rateOf("USD")

/** As the bank answers. Its HTTP status is 200 for all three. */
const answer = (payload: unknown, code = 200, validation: unknown = null) => ({
  status: { code },
  errors: { validation },
  data: { payload },
})
const ANSWER = answer([
  {
    date: "2026-12-28",
    published_on: "2026-12-28 00:00:40",
    rates: [
      { currency: { iso3: "INR", name: "Indian Rupee", unit: 100 }, buy: "160.00", sell: "160.15" },
      { currency: { iso3: "JPY", name: "Japanese Yen", unit: 10 }, buy: "9.16", sell: "9.20" },
      { currency: { iso3: "OMR", name: "Omani Rial", unit: 1 }, buy: null, sell: null },
      { currency: { iso3: "SEK", name: "Swedish Kroner", unit: 1 }, buy: "14.13", sell: "0.00" },
    ],
  },
])
const NO_RATES = answer([], 400)
const WRONG_REQUEST = answer(null, 400, { from: ["From must be date with format 'Y-m-d'"] })

beforeEach(() => jest.useFakeTimers({ now: new Date("2026-12-28T06:00:00Z") }))
afterEach(() => jest.useRealTimers())

describe("sums", () => {
  it("counts in the unit of the bank", () => {
    expect([INR.unit, JPY.unit, USD.unit]).toEqual([100, 10, 1])
    expect(toRupees(100, INR)).toBe(160)
    expect(toRupees(1, INR)).toBe(1.6)
    expect(toRupees(5000, JPY)).toBe(4580)
    expect(toRupees(1, USD)).toBe(148.4)
    expect(fromRupees(160.15, INR)).toBe(100)
    expect(fromRupees(920, JPY)).toBe(1000)
  })
  it("takes the side it is told", () => {
    expect(toRupees(500, INR, "sell")).toBe(800.75)
    expect(fromRupees(800, INR)).toBe(499.53)
    expect(fromRupees(800, INR, "buy")).toBe(500)
  })
  it("rounds to the paisa", () => {
    expect(toRupees(0.05, { ...USD, buy: 148.1 })).toBe(7.41)
    expect(toRupees(0, USD)).toBe(0)
  })
  it("has no answer without a rate", () => {
    expect(toRupees(1, { ...USD, buy: null })).toBeNull()
    expect(fromRupees(1, { ...USD, sell: null })).toBeNull()
  })
})

describe("reading the bank", () => {
  it("reads prices as numbers, and none where there is none", () => {
    expect(readExchangeRates(ANSWER, "2026-12-28")).toEqual({
      date: "2026-12-28",
      rates: [
        INR,
        JPY,
        { code: "OMR", name: "Omani Rial", unit: 1, buy: null, sell: null },
        { code: "SEK", name: "Swedish Kroner", unit: 1, buy: 14.13, sell: null },
      ],
    })
  })
  it("tells a day without rates from a wrong request", () => {
    expect(readExchangeRates(NO_RATES, "2026-12-28")).toBeNull()
    expect(() => readExchangeRates(WRONG_REQUEST, "bad")).toThrow()
    expect(() => readExchangeRates(null, "2026-12-28")).toThrow()
  })
  it("never takes the rates of another day", () => {
    expect(readExchangeRates(ANSWER, "2026-12-29")).toBeNull()
  })
  it("asks for the day in Nepal, and passes on the other options", async () => {
    // 28 December in Nepal, and still the 27th in London.
    jest.setSystemTime(new Date("2026-12-27T18:30:00Z"))
    expect(getNepalDay()).toBe("2026-12-28")
    const real = global.fetch
    const fake = jest.fn().mockResolvedValue({ ok: true, json: async () => ANSWER })
    global.fetch = fake
    try {
      expect((await fetchExchangeRates({ cache: "no-store" }))!.date).toBe("2026-12-28")
      expect(fake.mock.calls[0][0]).toBe(
        "https://www.nrb.org.np/api/forex/v1/rates?page=1&per_page=1&from=2026-12-28&to=2026-12-28"
      )
      expect(fake.mock.calls[0][1]).toEqual({ cache: "no-store" })
      fake.mockResolvedValue({ ok: false, status: 503 })
      await expect(fetchExchangeRates()).rejects.toThrow("503")
    } finally {
      global.fetch = real
    }
  })
})

it("has a name in both languages for every currency of the bank", () => {
  for (const rate of SAVED_RATES.rates) expect(getCurrencyName(rate, "ne")).toMatch(/[ऀ-ॿ]/)
  expect(getCurrencyName({ code: "XYZ", name: "New Coin" }, "ne")).toBe("New Coin")
})

describe("NepaliExchangeRates", () => {
  it("shows the unit beside each price", () => {
    render(<NepaliExchangeRates rates={SAVED_RATES} />)
    const row = screen.getByRole("row", { name: /Indian rupee/ })
    expect(within(row).getByRole("cell", { name: "100 INR" })).toBeInTheDocument()
    expect(row).toHaveTextContent(/160\.00160\.15$/)
    expect(screen.getByRole("row", { name: /Japanese yen/ })).toHaveTextContent("10 JPY")
    expect(screen.getByRole("columnheader", { name: /Buying/ })).toHaveTextContent("the bank buys from you")
  })
  it("always tells the day and the source", () => {
    const { container } = render(<NepaliExchangeRates rates={SAVED_RATES} />)
    expect(container).toHaveTextContent("Rates of 13 Poush 2083")
    expect(container).toHaveTextContent("28 Dec 2026")
    expect(container).toHaveTextContent("Today’s rates")
    expect(screen.getByRole("link", { name: "Nepal Rastra Bank" })).toHaveAttribute("href", "https://www.nrb.org.np/forex/")
  })
  it("never calls old rates today’s", () => {
    // Past midnight in Nepal only.
    jest.setSystemTime(new Date("2026-12-28T18:30:00Z"))
    const { container } = render(<NepaliExchangeRates rates={SAVED_RATES} />)
    expect(container).toHaveTextContent("Not today’s rates")
    expect(container).not.toHaveTextContent("Today’s rates")
  })
  it("speaks Nepali", () => {
    const { container } = render(<NepaliExchangeRates rates={SAVED_RATES} locale="ne" />)
    expect(container.firstChild).toHaveAttribute("lang", "ne")
    expect(container).toHaveTextContent("२०८३ पौष १३")
    expect(screen.getByRole("row", { name: /भारतीय रुपैयाँ/ })).toHaveTextContent("१०० INR१६०.००१६०.१५")
  })
  it("has a dash for a rate the bank doesn’t give", () => {
    render(<NepaliExchangeRates rates={{ ...SAVED_RATES, rates: [{ ...USD, sell: null }] }} />)
    expect(screen.getByRole("cell", { name: "–" })).toBeInTheDocument()
  })
  it("says when it loads, has none, or failed", () => {
    const onRetry = jest.fn()
    const { rerender } = render(<NepaliExchangeRates rates={undefined} status="loading" onRetry={onRetry} />)
    expect(screen.getByRole("status")).toHaveTextContent("Loading the rates")
    expect(screen.queryByRole("button")).toBeNull()
    rerender(<NepaliExchangeRates rates={null} />)
    expect(screen.getByRole("status")).toHaveTextContent("There are no rates for this day.")
    expect(screen.queryByRole("button")).toBeNull()
    rerender(<NepaliExchangeRates rates={null} status="error" onRetry={onRetry} />)
    expect(screen.getByRole("status")).toHaveTextContent("The rates could not be loaded.")
    fireEvent.click(screen.getByRole("button", { name: "Try again" }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
  it("keeps older rates when new ones don’t come", () => {
    const failed = <NepaliExchangeRates rates={SAVED_RATES} status="error" onRetry={() => {}} />
    const { unmount } = render(failed)
    expect(screen.queryByRole("status")).toBeNull()
    unmount()
    jest.setSystemTime(new Date("2026-12-30T06:00:00Z"))
    render(failed)
    expect(screen.getByRole("status")).toHaveTextContent("New rates could not be loaded.")
    expect(screen.getByRole("table")).toBeInTheDocument()
  })
})

describe("NepaliCurrencyConverter", () => {
  const foreign = () => screen.getByLabelText(/^Amount in [A-Z]{3}$/) as HTMLInputElement
  const rupees = () => screen.getByLabelText("Amount in rupees") as HTMLInputElement
  const type = (field: HTMLElement, value: string) => fireEvent.change(field, { target: { value } })
  const choose = (code: string) => fireEvent.change(screen.getByLabelText("Currency"), { target: { value: code } })

  it("converts both ways, with the unit and lakh commas", () => {
    render(<NepaliCurrencyConverter rates={SAVED_RATES} />)
    expect(screen.getByRole("status")).toHaveTextContent("Enter an amount on either side.")
    type(foreign(), "100000")
    expect(foreign()).toHaveValue("1,00,000")
    expect(rupees()).toHaveValue("1,60,000")
    expect(screen.getByRole("status")).toHaveTextContent("1,00,000 INR = Rs. 1,60,000")
    type(rupees(), "1600")
    expect(foreign()).toHaveValue("1,000")
    choose("JPY")
    expect(rupees()).toHaveValue("1,600")
    expect(foreign()).toHaveValue("1,746.72")
  })
  it("uses the rate of the bank’s side, and says so", () => {
    render(<NepaliCurrencyConverter rates={SAVED_RATES} defaultCurrency="USD" defaultAmount={100} />)
    expect(rupees()).toHaveValue("14,840")
    expect(foreign()).toHaveAccessibleDescription("The bank buys USD from you, at its buying rate: Rs. 148.40 for 1 USD.")
    fireEvent.click(screen.getByRole("radio", { name: "Rupees to USD" }))
    expect(foreign()).toHaveValue("100")
    expect(rupees()).toHaveValue("14,900")
    expect(screen.getByRole("status")).toHaveTextContent("Rs. 14,900 = 100 USD")
    expect(foreign()).toHaveAccessibleDescription("The bank sells USD to you, at its selling rate: Rs. 149.00 for 1 USD.")
  })
  it("empties both sides together", () => {
    render(<NepaliCurrencyConverter rates={SAVED_RATES} defaultAmount={5} />)
    type(rupees(), "")
    expect(foreign()).toHaveValue("")
    expect(rupees()).toHaveValue("")
  })
  it("says when there is no rate for a direction, or too much money", () => {
    const rates: ExchangeRates = { ...SAVED_RATES, rates: [{ ...USD, sell: null }] }
    render(<NepaliCurrencyConverter rates={rates} defaultAmount={9_999_999_999_999} />)
    expect(screen.getByRole("status")).toHaveTextContent("This amount is too large.")
    fireEvent.click(screen.getByRole("radio", { name: "Rupees to USD" }))
    expect(rupees()).toHaveValue("")
    expect(foreign()).toHaveAccessibleDescription("There is no selling rate for USD.")
  })
  it("can have its currency controlled", () => {
    const onCurrencyChange = jest.fn()
    const { rerender } = render(
      <NepaliCurrencyConverter rates={SAVED_RATES} currency="USD" onCurrencyChange={onCurrencyChange} />
    )
    choose("EUR")
    expect(onCurrencyChange).toHaveBeenCalledWith("EUR")
    expect(screen.getByLabelText("Currency")).toHaveValue("USD")
    rerender(<NepaliCurrencyConverter rates={SAVED_RATES} currency="EUR" />)
    expect(screen.getByLabelText("Currency")).toHaveValue("EUR")
  })
  it("keeps the amount and the currency when new rates come", () => {
    const { rerender } = render(<NepaliCurrencyConverter rates={SAVED_RATES} />)
    choose("USD")
    type(foreign(), "10")
    rerender(<NepaliCurrencyConverter rates={{ date: "2026-12-29", rates: [INR, { ...USD, buy: 150 }] }} />)
    expect(rupees()).toHaveValue("1,500")
  })
  it("speaks Nepali", () => {
    render(<NepaliCurrencyConverter rates={SAVED_RATES} locale="ne" defaultAmount={500} />)
    expect(screen.getByRole("status")).toHaveTextContent("५०० INR = रु. ८००")
    expect(screen.getByRole("status").closest("[lang]")).toHaveAttribute("lang", "ne")
    expect(screen.getByText("बैंकले तपाईंबाट INR किन्छ। खरिद दर: १०० INR को रु. १६०.००।")).toBeInTheDocument()
  })
})
