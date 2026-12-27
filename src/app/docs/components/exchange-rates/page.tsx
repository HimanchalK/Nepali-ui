import {
  ConverterDemo,
  RatesDemo,
  StatesDemo,
} from "@/components/docs/demos/exchange-rates"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/exchange-rates")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/exchange-rates"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCurrencyConverter } from "@/components/ui/nepali-exchange-rates"

<NepaliCurrencyConverter rates={rates} defaultAmount={500} />`}>
<ConverterDemo />
</Example>
<Text>Type either amount, and the other follows. The rates on this page were saved on 28 December 2026. Your browser then asks Nepal Rastra Bank for those of today. If that fails, the saved ones stay, with their own date.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-exchange-rates" />
            </>
          ),
        },
        {
          title: "Table of the day",
          content: (
            <>
<Example code={`import { NepaliExchangeRates } from "@/components/ui/nepali-exchange-rates"

<NepaliExchangeRates rates={rates} />`}>
<RatesDemo />
</Example>
<Text>For fewer currencies, or another order, change the list in <code>rates.rates</code> before you pass it on.</Text>
            </>
          ),
        },
        {
          title: "Buying, selling and units",
          content: (
            <>
<Text>Both words are from the bank&apos;s side. At the buying rate, the bank buys foreign money from you: you bring dollars and get rupees. At the selling rate, it sells foreign money to you, which costs a little more. The converter takes the buying rate for foreign money to rupees, and the selling rate for rupees to foreign money.</Text>
<Text>Not every price is for one. The bank gives the Indian rupee and the Korean won per 100, and the yen per 10. The table shows the unit of each currency, and the converter counts with it.</Text>
            </>
          ),
        },
        {
          title: "Get the rates",
          content: (
            <>
<Text>The components make no requests. <code>fetchExchangeRates</code> asks Nepal Rastra Bank for the rates of today in Nepal, and needs no key. In a browser:</Text>
<CodeBlock code={`import { fetchExchangeRates, type ExchangeRates } from "@/lib/nepali-exchange-rates"

const [rates, setRates] = React.useState<ExchangeRates | null>(null)
const [status, setStatus] = React.useState<"loading" | "error" | undefined>("loading")

const load = React.useCallback(() => {
  fetchExchangeRates().then(
    (rates) => {
      setRates(rates)
      setStatus(undefined)
    },
    () => setStatus("error")
  )
}, [])

React.useEffect(load, [load])

<NepaliExchangeRates
  rates={rates}
  status={status}
  onRetry={() => {
    setStatus("loading")
    load()
  }}
/>`} />
<Text>It gives null for a day without rates, and throws when the request fails. For another day, pass <code>{`{ day: "2026-12-28" }`}</code>. Every other option goes to <code>fetch</code>.</Text>
            </>
          ),
        },
        {
          title: "On a busy site",
          content: (
            <>
<Text>Ask the bank from your own server, and keep the answer for a while, so that not every visitor sends a request to the bank. In Next.js, <code>revalidate</code> is the number of seconds to keep it:</Text>
<CodeBlock code={`// app/rates/page.tsx
import { NepaliExchangeRates } from "@/components/ui/nepali-exchange-rates"
import { fetchExchangeRates } from "@/lib/nepali-exchange-rates"

export default async function Page() {
  const rates = await fetchExchangeRates({
    next: { revalidate: 600 },
  }).catch(() => undefined)

  return (
    <NepaliExchangeRates
      rates={rates}
      status={rates === undefined ? "error" : undefined}
    />
  )
}`} />
<Text>This is for a project without <code>cacheComponents</code>. The first visitor after a quiet night may still get the page of yesterday. The browser compares its date with today in Nepal, and the component then says that the rates are not of today.</Text>
            </>
          ),
        },
        {
          title: "Without rates",
          content: (
            <>
<Example code={`<NepaliExchangeRates rates={null} status="error" onRetry={load} />

<NepaliExchangeRates rates={null} />`}>
<StatesDemo />
</Example>
<Text>If you still have older rates, pass them together with <code>status=&quot;error&quot;</code>. They are shown with their date, and a line says that new ones could not be loaded.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="Props of both components" rows={[
            ["rates", "ExchangeRates | null", "What fetchExchangeRates gives. Null if there are none."],
            ["status", '"loading" | "error"', "How the request is going. Leave it out when it is done."],
            ["onRetry", "() => void", "Adds a “Try again” button where there are no rates, or no new ones."],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["className", "string", "Classes for the whole component."],
          ]} />
<PropsTable label="NepaliCurrencyConverter props" rows={[
            ["currency", "string", "Controls the currency, such as “USD”."],
            ["defaultCurrency", "string", "The currency it starts with. Defaults to the first of the rates."],
            ["onCurrencyChange", "(code: string) => void", "Called when another currency is chosen."],
            ["defaultAmount", "number", "The amount it starts with, in the foreign currency."],
          ]} />
<PropsTable label="ExchangeRates" rows={[
            ["date", "string", "The day they are for, in AD, as yyyy-MM-dd."],
            ["rates", "ExchangeRate[]", "One for each currency: code, name, unit, buy and sell. A price is null where the bank gives none, as for some currencies in old years."],
          ]} />
<Text>The converter is a tool, not a field of a form. For an amount in a form, use the <a href="/docs/components/amount-input">amount input</a>.</Text>
            </>
          ),
        },
        {
          title: "Only the sums",
          content: (
            <>
<CodeBlock code={`import { fromRupees, toRupees } from "@/lib/nepali-exchange-rates"

const inr = { code: "INR", name: "Indian Rupee", unit: 100, buy: 160, sell: 160.15 }

toRupees(500, inr)           // 800, at the buying rate
fromRupees(800, inr)         // 499.53, at the selling rate
toRupees(500, inr, "sell")   // 800.75, what 500 INR costs you`} />
            </>
          ),
        },
      ]}
    />
  )
}
