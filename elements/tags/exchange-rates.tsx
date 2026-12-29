import type { ExchangeRates } from "@/registry/nepali/lib/nepali-exchange-rates"
import { NepaliExchangeRates } from "@/registry/nepali/ui/nepali-exchange-rates"

import { isObject, list, number, text } from "../data"
import { shown } from "../shown"
import { define } from "../base"

/** What `fetchExchangeRates` gives: `{ date, rates }`. */
function clean(data: unknown): ExchangeRates | null {
  if (data == null) return null
  if (!isObject(data)) throw new Error("`rates` is not an object with `date` and `rates`")
  return {
    date: text(data.date) ?? "",
    rates: list(data.rates, "rates").map((rate) => ({
      code: text(rate.code) ?? "",
      name: text(rate.name) ?? "",
      unit: number(rate.unit) || 1,
      // Old rates have "0.00" where there was no price.
      buy: number(rate.buy) || null,
      sell: number(rate.sell) || null,
    })),
  }
}

/** Fetches nothing: the page or its server brings the rates. */
define(
  "nui-exchange-rates",
  shown({
    data: ["rates"],
    view: ({ data, locale }) => <NepaliExchangeRates rates={clean(data.rates)} locale={locale} />,
  })
)
