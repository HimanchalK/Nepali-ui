/** @jest-environment node */
import { renderToStaticMarkup } from "react-dom/server"

import { SAVED_RATES } from "@/lib/saved-exchange-rates"
import { NepaliExchangeRates } from "@/registry/nepali/ui/nepali-exchange-rates"

it("gives the date on a server, but doesn’t say whether that is today", () => {
  const html = renderToStaticMarkup(<NepaliExchangeRates rates={SAVED_RATES} />)
  expect(html).toContain("13 Poush 2083")
  expect(html).not.toMatch(/today/i)
})
