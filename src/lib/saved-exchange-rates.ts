import type { ExchangeRates } from "@/registry/nepali/lib/nepali-exchange-rates"

/**
 * What Nepal Rastra Bank gave for one day, so that the docs work without its
 * server. Shown with that day, until the rates of today have come.
 */
export const SAVED_RATES: ExchangeRates = {
  date: "2026-12-28",
  rates: [
    { code: "INR", name: "Indian Rupee", unit: 100, buy: 160, sell: 160.15 },
    { code: "USD", name: "U.S. Dollar", unit: 1, buy: 148.4, sell: 149 },
    { code: "EUR", name: "European Euro", unit: 1, buy: 158.77, sell: 159.41 },
    { code: "GBP", name: "UK Pound Sterling", unit: 1, buy: 189.94, sell: 190.71 },
    { code: "CHF", name: "Swiss Franc", unit: 1, buy: 171.97, sell: 172.66 },
    { code: "AUD", name: "Australian Dollar", unit: 1, buy: 96.81, sell: 97.2 },
    { code: "CAD", name: "Canadian Dollar", unit: 1, buy: 103.47, sell: 103.89 },
    { code: "SGD", name: "Singapore Dollar", unit: 1, buy: 114.26, sell: 114.73 },
    { code: "JPY", name: "Japanese Yen", unit: 10, buy: 9.16, sell: 9.2 },
    { code: "CNY", name: "Chinese Yuan", unit: 1, buy: 22.21, sell: 22.3 },
    { code: "SAR", name: "Saudi Arabian Riyal", unit: 1, buy: 39.55, sell: 39.71 },
    { code: "QAR", name: "Qatari Riyal", unit: 1, buy: 40.71, sell: 40.87 },
    { code: "THB", name: "Thai Baht", unit: 1, buy: 4.36, sell: 4.37 },
    { code: "AED", name: "UAE Dirham", unit: 1, buy: 40.41, sell: 40.57 },
    { code: "MYR", name: "Malaysian Ringgit", unit: 1, buy: 35.68, sell: 35.83 },
    { code: "KRW", name: "South Korean Won", unit: 100, buy: 11.13, sell: 11.18 },
    { code: "SEK", name: "Swedish Kroner", unit: 1, buy: 14.13, sell: 14.19 },
    { code: "DKK", name: "Danish Kroner", unit: 1, buy: 21.25, sell: 21.33 },
    { code: "HKD", name: "Hong Kong Dollar", unit: 1, buy: 18.93, sell: 19.01 },
    { code: "KWD", name: "Kuwaity Dinar", unit: 1, buy: 478.56, sell: 480.49 },
    { code: "BHD", name: "Bahrain Dinar", unit: 1, buy: 393.6, sell: 395.19 },
    { code: "OMR", name: "Omani Rial", unit: 1, buy: 385.45, sell: 387.01 },
  ],
}
