"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import { SAVED_RATES } from "@/lib/saved-exchange-rates"
import { fetchExchangeRates } from "@/registry/nepali/lib/nepali-exchange-rates"
import {
  NepaliCurrencyConverter,
  NepaliExchangeRates,
} from "@/registry/nepali/ui/nepali-exchange-rates"

/** One request for the whole page, however many examples show it. */
let request: ReturnType<typeof fetchExchangeRates> | undefined

/** The saved rates, with those of today in their place once they have come. */
function useRates() {
  const [rates, setRates] = React.useState(SAVED_RATES)
  const [status, setStatus] = React.useState<"loading" | "error">()
  const [attempt, setAttempt] = React.useState(0)

  React.useEffect(() => {
    let isGone = false
    const current = (request ??= fetchExchangeRates({
      signal: AbortSignal.timeout(15_000),
    }))
    current.then(
      (today) => {
        if (isGone) return
        if (today) setRates(today)
        setStatus(undefined)
      },
      () => {
        // The next try, or the next visit to the page, asks again.
        if (request === current) request = undefined
        if (!isGone) setStatus("error")
      }
    )
    return () => {
      isGone = true
    }
  }, [attempt])

  const retry = () => {
    setStatus("loading")
    setAttempt(attempt + 1)
  }
  return { rates, status, onRetry: retry }
}

export function ConverterDemo() {
  const { locale } = useLanguage()
  return (
    <NepaliCurrencyConverter {...useRates()} defaultAmount={500} locale={locale} />
  )
}

export function RatesDemo() {
  const { locale } = useLanguage()
  return <NepaliExchangeRates {...useRates()} locale={locale} />
}

export function StatesDemo() {
  const { locale } = useLanguage()
  const [failed, setFailed] = React.useState(true)
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <NepaliExchangeRates
        rates={null}
        status={failed ? "error" : "loading"}
        onRetry={() => {
          setFailed(false)
          setTimeout(() => setFailed(true), 1500)
        }}
        locale={locale}
      />
      <NepaliExchangeRates rates={null} locale={locale} />
    </div>
  )
}
