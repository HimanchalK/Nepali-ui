import { format } from "date-fns"

import {
  inTimeZone,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { NEPAL_TIME_ZONE } from "@/registry/nepali/lib/nepali-relative-time"

export interface ExchangeRate {
  /** Three letters, such as "INR". */
  code: string
  /** As the bank writes it. */
  name: string
  /** How many of the currency the prices are for: 100 for INR, 10 for JPY. */
  unit: number
  /** Rupees the bank pays you for one unit. Null if it gives no such rate. */
  buy: number | null
  /** Rupees you pay the bank for one unit. Null if it gives no such rate. */
  sell: number | null
}

export interface ExchangeRates {
  /** The day they are for, in AD, as yyyy-MM-dd. */
  date: string
  rates: ExchangeRate[]
}

/** The bank's side: it buys foreign money from you, or sells it to you. */
export type ExchangeSide = "buy" | "sell"

/** For people. The rates of any day can be looked up there. */
export const NRB_RATES_PAGE = "https://www.nrb.org.np/forex/"

const NRB_RATES_API = "https://www.nrb.org.np/api/forex/v1/rates"

/** The day in Nepal, wherever this runs, as yyyy-MM-dd. */
export const getNepalDay = (now = new Date()) =>
  format(inTimeZone(now, NEPAL_TIME_ZONE), "yyyy-MM-dd")

/**
 * The rates of Nepal Rastra Bank for a day, which is today in Nepal if you name
 * none. Null if the bank has none for it. Throws if the request fails. The rest
 * of the options go to `fetch`.
 */
export async function fetchExchangeRates({
  day = getNepalDay(),
  ...options
}: RequestInit & { day?: string } = {}): Promise<ExchangeRates | null> {
  const query = new URLSearchParams({
    page: "1",
    per_page: "1",
    from: day,
    to: day,
  })
  const response = await fetch(`${NRB_RATES_API}?${query}`, options)
  if (!response.ok)
    throw new Error(`Nepal Rastra Bank answered with ${response.status}`)
  return readExchangeRates(await response.json(), day)
}

interface Answer {
  errors?: { validation?: unknown }
  data?: {
    payload?:
      | {
          date: string
          rates: {
            currency: { iso3: string; name: string; unit: number | string }
            buy: string | null
            sell: string | null
          }[]
        }[]
      | null
  }
}

/** Old rates have null or "0.00" where there was no price. */
const readPrice = (price: string | null) => Number(price) || null

/**
 * Reads the answer of the bank. A day without rates and a wrong request both
 * come with the HTTP status 200 and a code of 400 inside. Only the first has a
 * list, which is empty.
 */
export function readExchangeRates(
  answer: unknown,
  day: string
): ExchangeRates | null {
  const { errors, data } = (answer ?? {}) as Answer
  if (errors?.validation || !Array.isArray(data?.payload))
    throw new Error("Nepal Rastra Bank did not answer with rates")
  const found = data.payload.find(({ date }) => date === day)
  if (!found) return null
  return {
    date: found.date,
    rates: found.rates
      .map(({ currency, buy, sell }) => ({
        code: currency.iso3,
        name: currency.name,
        unit: Number(currency.unit),
        buy: readPrice(buy),
        sell: readPrice(sell),
      }))
      // A price means nothing without its unit.
      .filter(({ unit }) => unit > 0),
  }
}

// Whole numbers are multiplied without the small errors of decimals.
const inHundredths = (amount: number) => Math.round(amount * 100)
const PRICE_PARTS = 10_000
const inParts = (price: number) => Math.round(price * PRICE_PARTS)

/**
 * Foreign money in rupees, to the paisa: 500 INR is Rs. 800 when the bank buys
 * 100 INR for Rs. 160. Null if the bank gives no such rate.
 */
export function toRupees(
  amount: number,
  rate: ExchangeRate,
  side: ExchangeSide = "buy"
): number | null {
  const price = rate[side]
  if (!price) return null
  return (
    Math.round(
      (inHundredths(amount) * inParts(price)) / (rate.unit * PRICE_PARTS)
    ) / 100
  )
}

/** Rupees in foreign money, to two decimals. Null if the bank gives no such rate. */
export function fromRupees(
  rupees: number,
  rate: ExchangeRate,
  side: ExchangeSide = "sell"
): number | null {
  const price = rate[side]
  if (!price) return null
  return (
    Math.round(
      (inHundredths(rupees) * rate.unit * PRICE_PARTS) / inParts(price)
    ) / 100
  )
}

/** The currencies that Nepal Rastra Bank gives rates for. */
const NAMES: Record<string, Record<NepaliLocale, string>> = {
  INR: { en: "Indian rupee", ne: "भारतीय रुपैयाँ" },
  USD: { en: "US dollar", ne: "अमेरिकी डलर" },
  EUR: { en: "Euro", ne: "युरो" },
  GBP: { en: "Pound sterling", ne: "पाउन्ड स्टर्लिङ" },
  CHF: { en: "Swiss franc", ne: "स्विस फ्र्याङ्क" },
  AUD: { en: "Australian dollar", ne: "अस्ट्रेलियन डलर" },
  CAD: { en: "Canadian dollar", ne: "क्यानेडियन डलर" },
  SGD: { en: "Singapore dollar", ne: "सिंगापुर डलर" },
  JPY: { en: "Japanese yen", ne: "जापानी येन" },
  CNY: { en: "Chinese yuan", ne: "चिनियाँ युआन" },
  SAR: { en: "Saudi riyal", ne: "साउदी रियाल" },
  QAR: { en: "Qatari riyal", ne: "कतारी रियाल" },
  THB: { en: "Thai baht", ne: "थाई भाट" },
  AED: { en: "UAE dirham", ne: "यूएई दिर्हाम" },
  MYR: { en: "Malaysian ringgit", ne: "मलेसियन रिङ्गिट" },
  KRW: { en: "South Korean won", ne: "दक्षिण कोरियाली वन" },
  SEK: { en: "Swedish krona", ne: "स्विडिस क्रोना" },
  DKK: { en: "Danish krone", ne: "डेनिस क्रोन" },
  HKD: { en: "Hong Kong dollar", ne: "हङकङ डलर" },
  KWD: { en: "Kuwaiti dinar", ne: "कुवेती दिनार" },
  BHD: { en: "Bahraini dinar", ne: "बहराइनी दिनार" },
  OMR: { en: "Omani rial", ne: "ओमानी रियाल" },
}

/** "Indian rupee" or "भारतीय रुपैयाँ". The name the bank gives, for one we don't know. */
export const getCurrencyName = (
  { code, name }: Pick<ExchangeRate, "code" | "name">,
  locale: NepaliLocale = "en"
) => NAMES[code]?.[locale] ?? name
