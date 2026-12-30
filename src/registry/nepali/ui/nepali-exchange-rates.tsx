"use client"

import * as React from "react"
import { cn } from "cn"
import { ArrowRightIcon, ClockAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
import {
  RUPEE_SIGN,
  formatAmount,
  groupDigits,
} from "@/registry/nepali/lib/nepali-amount"
import {
  toDevanagariDigits,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import {
  NRB_RATES_PAGE,
  fromRupees,
  getCurrencyName,
  toRupees,
  type ExchangeRates,
  type ExchangeSide,
} from "@/registry/nepali/lib/nepali-exchange-rates"
import {
  NEPAL_TIME_ZONE,
  readDate,
} from "@/registry/nepali/lib/nepali-relative-time"
import { useToday } from "@/registry/nepali/lib/use-now"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"

export interface NepaliExchangeRatesProps
  extends Omit<React.ComponentProps<"section">, "children"> {
  /** What `fetchExchangeRates` gives. Null if there are none for the day. */
  rates: ExchangeRates | null | undefined
  /**
   * How the request is going. Rates that you have are shown all the same, with
   * their own date.
   */
  status?: "loading" | "error"
  /** Adds a "Try again" button where there are no rates, or no new ones. */
  onRetry?: () => void
  locale?: NepaliLocale
}

export interface NepaliCurrencyConverterProps extends NepaliExchangeRatesProps {
  /** Controls the currency, such as "USD". */
  currency?: string
  /** The first of the rates, by default. */
  defaultCurrency?: string
  onCurrencyChange?: (code: string) => void
  /** In the foreign currency. */
  defaultAmount?: number
}

const TEXT = {
  en: {
    table: "Exchange rates",
    converter: "Currency converter",
    ratesOf: "Rates of",
    today: "Today’s rates",
    old: "Not today’s rates",
    source: "Source:",
    bank: "Nepal Rastra Bank",
    differ: "Your own bank may have other rates.",
    loading: "Loading the rates",
    none: "There are no rates for this day.",
    failed: "The rates could not be loaded.",
    failedNew: "New rates could not be loaded.",
    retry: "Try again",
    currency: "Currency",
    unit: "Unit",
    inRupees: "In rupees",
    buy: "Buying",
    buyMeans: "the bank buys from you",
    sell: "Selling",
    sellMeans: "the bank sells to you",
    direction: "Direction",
    toRupees: (code: string) => `${code} to rupees`,
    fromRupees: (code: string) => `Rupees to ${code}`,
    amountIn: (code: string) => `Amount in ${code}`,
    amountInRupees: "Amount in rupees",
    empty: "Enter an amount on either side.",
    tooLarge: "This amount is too large.",
    buyRate: (code: string, unit: string, price: string) =>
      `The bank buys ${code} from you, at its buying rate: ${price} for ${unit}.`,
    sellRate: (code: string, unit: string, price: string) =>
      `The bank sells ${code} to you, at its selling rate: ${price} for ${unit}.`,
    noBuyRate: (code: string) => `There is no buying rate for ${code}.`,
    noSellRate: (code: string) => `There is no selling rate for ${code}.`,
  },
  ne: {
    table: "विदेशी विनिमय दर",
    converter: "मुद्रा रूपान्तरण",
    ratesOf: "दरको मिति:",
    today: "आजको दर",
    old: "आजको दर होइन",
    source: "स्रोत:",
    bank: "नेपाल राष्ट्र बैंक",
    differ: "तपाईंको बैंकको दर फरक हुन सक्छ।",
    loading: "दर ल्याउँदै",
    none: "यस दिनको दर छैन।",
    failed: "दर ल्याउन सकिएन।",
    failedNew: "नयाँ दर ल्याउन सकिएन।",
    retry: "फेरि प्रयास गर्नुहोस्",
    currency: "मुद्रा",
    unit: "एकाइ",
    inRupees: "रुपैयाँमा",
    buy: "खरिद दर",
    buyMeans: "बैंकले तपाईंबाट किन्दा",
    sell: "बिक्री दर",
    sellMeans: "बैंकले तपाईंलाई बेच्दा",
    direction: "केबाट केमा",
    toRupees: (code: string) => `${code} बाट रुपैयाँ`,
    fromRupees: (code: string) => `रुपैयाँबाट ${code}`,
    amountIn: (code: string) => `रकम (${code})`,
    amountInRupees: "रकम (रुपैयाँ)",
    empty: "कुनै एकतिर रकम लेख्नुहोस्।",
    tooLarge: "यो रकम धेरै ठूलो भयो।",
    buyRate: (code: string, unit: string, price: string) =>
      `बैंकले तपाईंबाट ${code} किन्छ। खरिद दर: ${unit} को ${price}।`,
    sellRate: (code: string, unit: string, price: string) =>
      `बैंकले तपाईंलाई ${code} बेच्छ। बिक्री दर: ${unit} को ${price}।`,
    noBuyRate: (code: string) => `${code} को खरिद दर छैन।`,
    noSellRate: (code: string) => `${code} को बिक्री दर छैन।`,
  },
}

/** "100 INR". The unit is never left out, or INR would look dearer than it is. */
const formatUnit = (unit: number, code: string, locale: NepaliLocale) =>
  `${locale === "ne" ? toDevanagariDigits(unit) : unit} ${code}`

/** The rates of Nepal Rastra Bank for a day, with the unit of each. */
export function NepaliExchangeRates({
  rates,
  status,
  onRetry,
  locale = "en",
  className,
  ...props
}: NepaliExchangeRatesProps) {
  const text = TEXT[locale]
  return (
    <section
      data-slot="nepali-exchange-rates"
      lang={locale}
      aria-label={text.table}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full max-w-xl", className)}
      {...props}
    >
      <Rates rates={rates} status={status} onRetry={onRetry} locale={locale}>
        {({ rates }) => (
          <div className="overflow-hidden rounded-md border bg-card text-card-foreground">
            <table className="w-full text-sm">
              <caption className="sr-only">
                {text.table}, {text.inRupees}
              </caption>
              <thead className="border-b bg-muted/50 align-top">
                <tr>
                  <Th className="text-left">{text.currency}</Th>
                  <Th className="text-right @max-md:hidden">{text.unit}</Th>
                  <Th className="text-right" means={text.buyMeans}>
                    {text.buy}
                  </Th>
                  <Th className="text-right" means={text.sellMeans}>
                    {text.sell}
                  </Th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rates.map((rate) => {
                  const unit = formatUnit(rate.unit, rate.code, locale)
                  return (
                    <tr key={rate.code} className="hover:bg-muted/50">
                      <th
                        scope="row"
                        className="px-3 py-2.5 text-left leading-snug font-normal"
                      >
                        {getCurrencyName(rate, locale)}
                        {/* It has no column of its own on a phone. */}
                        <span className="block text-xs text-muted-foreground tabular-nums @md:hidden">
                          {unit}
                        </span>
                      </th>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap text-muted-foreground tabular-nums @max-md:hidden">
                        {unit}
                      </td>
                      {[rate.buy, rate.sell].map((price, i) => (
                        <td key={i} className="px-3 py-2.5 text-right font-medium">
                          <NepaliAmount
                            value={price}
                            locale={locale}
                            sign={false}
                            paisa
                          />
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Rates>
    </section>
  )
}

/**
 * Foreign money in rupees and the other way round, at the rate the bank uses
 * for that direction. Either amount can be typed, and the other follows.
 */
export function NepaliCurrencyConverter(props: NepaliCurrencyConverterProps) {
  const {
    rates,
    status,
    onRetry,
    locale = "en",
    className,
    currency,
    defaultCurrency,
    onCurrencyChange,
    defaultAmount,
    ...rest
  } = props
  const text = TEXT[locale]
  const id = React.useId()
  const [internal, setInternal] = React.useState(defaultCurrency)
  const code = "currency" in props ? currency : internal
  const [side, setSide] = React.useState<ExchangeSide>("buy")
  // Only what was typed is kept. The other amount is always worked out.
  const [typed, setTyped] = React.useState<{
    in: "foreign" | "rupees"
    amount: number | undefined
  }>({ in: "foreign", amount: defaultAmount })

  return (
    <section
      data-slot="nepali-currency-converter"
      lang={locale}
      aria-label={text.converter}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full max-w-lg", className)}
      {...rest}
    >
      <Rates rates={rates} status={status} onRetry={onRetry} locale={locale}>
        {({ rates }) => {
          const rate = rates.find((rate) => rate.code === code) ?? rates[0]
          const price = rate[side]
          const { amount } = typed
          const other =
            amount === undefined
              ? undefined
              : (typed.in === "foreign" ? toRupees : fromRupees)(
                  amount,
                  rate,
                  side
                )
          const [foreign, rupees] =
            typed.in === "foreign" ? [amount, other] : [other, amount]
          // Both are empty above what an amount can be.
          const foreignText = formatAmount(foreign, locale)
          const rupeesText = formatAmount(rupees, locale)
          const sums = [
            `${foreignText} ${rate.code}`,
            `${RUPEE_SIGN[locale]} ${rupeesText}`,
          ]
          if (side === "sell") sums.reverse()

          return (
            <div className="[&_label]:text-sm [&_label]:font-medium pointer-coarse:[&_[data-slot=input-group]]:h-11 pointer-coarse:[&_[data-slot=input-group]>input]:h-full">
              <div className="grid gap-x-3 gap-y-4 @sm:grid-cols-2">
                <div className="space-y-2 [&_[data-slot=native-select-wrapper]]:w-full">
                  <label htmlFor={`${id}-currency`} className="block leading-none">
                    {text.currency}
                  </label>
                  <NativeSelect
                    id={`${id}-currency`}
                    value={rate.code}
                    onChange={(event) => {
                      setInternal(event.target.value)
                      onCurrencyChange?.(event.target.value)
                    }}
                    className="text-base md:text-sm pointer-coarse:h-11"
                  >
                    {rates.map((rate) => (
                      <NativeSelectOption key={rate.code} value={rate.code}>
                        {rate.code} – {getCurrencyName(rate, locale)}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </div>
                <fieldset className="min-w-0">
                  <legend className="mb-2 text-sm leading-none font-medium">
                    {text.direction}
                  </legend>
                  <div className="grid h-9 grid-cols-2 gap-1 rounded-md bg-muted p-1 pointer-coarse:h-11">
                    {(["buy", "sell"] as const).map((way) => (
                      <label
                        key={way}
                        className="flex cursor-pointer items-center justify-center rounded-sm px-1 text-center leading-none whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-2 has-focus-visible:ring-ring motion-reduce:transition-none"
                      >
                        <input
                          type="radio"
                          name={`${id}-direction`}
                          checked={side === way}
                          onChange={() => setSide(way)}
                          className="sr-only"
                        />
                        {way === "buy"
                          ? text.toRupees(rate.code)
                          : text.fromRupees(rate.code)}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="mt-4 grid gap-x-3 gap-y-4 @sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                <div className="space-y-2">
                  <label htmlFor={`${id}-foreign`} className="block leading-none">
                    {text.amountIn(rate.code)}
                  </label>
                  <NepaliAmountInput
                    id={`${id}-foreign`}
                    aria-describedby={`${id}-rate`}
                    value={foreign}
                    onValueChange={(amount) =>
                      setTyped({ in: "foreign", amount })
                    }
                    locale={locale}
                    // It is not in rupees, so without the sign.
                    className="[&_[data-slot=input-group-addon]]:hidden [&_input]:pl-3!"
                  />
                </div>
                <ArrowRightIcon
                  aria-hidden
                  className={cn(
                    "mb-2.5 size-4 self-end text-muted-foreground transition-[rotate] duration-200 ease-out motion-reduce:transition-none @max-sm:hidden pointer-coarse:mb-3.5",
                    side === "sell" && "rotate-180"
                  )}
                />
                <div className="space-y-2">
                  <label htmlFor={`${id}-rupees`} className="block leading-none">
                    {text.amountInRupees}
                  </label>
                  <NepaliAmountInput
                    id={`${id}-rupees`}
                    aria-describedby={`${id}-rate`}
                    value={rupees}
                    onValueChange={(amount) => setTyped({ in: "rupees", amount })}
                    locale={locale}
                  />
                </div>
              </div>
              <div className="mt-4 min-h-20 rounded-md bg-muted px-4 py-3">
                <p
                  role="status"
                  className={cn(
                    "break-words tabular-nums",
                    foreignText && rupeesText
                      ? "text-lg leading-snug font-semibold"
                      : "text-sm text-muted-foreground"
                  )}
                >
                  {foreignText && rupeesText
                    ? sums.join(" = ")
                    : amount === undefined
                      ? text.empty
                      : price
                        ? text.tooLarge
                        : null}
                </p>
                <p
                  id={`${id}-rate`}
                  className="mt-0.5 text-sm text-muted-foreground tabular-nums"
                >
                  {price
                    ? text[side === "buy" ? "buyRate" : "sellRate"](
                        rate.code,
                        formatUnit(rate.unit, rate.code, locale),
                        `${RUPEE_SIGN[locale]} ${groupDigits(price.toFixed(2), locale)}`
                      )
                    : text[side === "buy" ? "noBuyRate" : "noSellRate"](
                        rate.code
                      )}
                </p>
              </div>
            </div>
          )
        }}
      </Rates>
    </section>
  )
}

/**
 * What both have around them: the day of the rates, where they come from, and
 * what is said when there are none.
 */
function Rates({
  rates,
  status,
  onRetry,
  locale,
  children,
}: Pick<NepaliExchangeRatesProps, "rates" | "status" | "onRetry"> & {
  locale: NepaliLocale
  children: (rates: ExchangeRates) => React.ReactNode
}) {
  const text = TEXT[locale]
  // Null on a server, which doesn't know when its page will be read.
  const today = useToday(NEPAL_TIME_ZONE)
  const isEmpty = !rates?.rates.length
  const isToday =
    today?.getTime() === readDate(rates?.date)?.local.getTime()

  const problem = (message: string) => (
    <>
      <p role="status">{message}</p>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="pointer-coarse:h-11"
        >
          {text.retry}
        </Button>
      )}
    </>
  )

  return (
    <>
      {isEmpty ? (
        status === "loading" ? (
          <div role="status" className="space-y-3 rounded-md border p-4">
            <span className="sr-only">{text.loading}</span>
            {["w-2/5", "w-full", "w-full", "w-3/5"].map((width, i) => (
              <div
                key={i}
                className={cn(
                  "h-5 animate-pulse rounded-sm bg-muted motion-reduce:animate-none",
                  width
                )}
              />
            ))}
          </div>
        ) : (
          <div className="flex min-h-40 flex-col items-center justify-center gap-4 rounded-md border p-4 text-center text-sm">
            {problem(status === "error" ? text.failed : text.none)}
          </div>
        )
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
            <p>
              {text.ratesOf}{" "}
              <NepaliDate
                value={rates.date}
                dateFormat={locale === "ne" ? "yyyy LLLL d" : "d LLLL yyyy"}
                locale={locale}
                showGregorian
                className="font-medium"
              />
            </p>
            {today &&
              (isToday ? (
                <p className="text-muted-foreground">{text.today}</p>
              ) : (
                <p className="flex items-center gap-1.5 font-medium">
                  <ClockAlertIcon aria-hidden className="size-4 shrink-0" />
                  {text.old}
                </p>
              ))}
          </div>
          {/* With the rates of today there is nothing newer to miss. */}
          {status === "error" && today && !isToday && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-md bg-muted px-4 py-2 text-sm">
              {problem(text.failedNew)}
            </div>
          )}
          {children(rates)}
        </>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {text.source}{" "}
        <a
          href={NRB_RATES_PAGE}
          target="_blank"
          rel="noreferrer"
          className="rounded-sm underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {text.bank}
        </a>
        {locale === "ne" ? "।" : "."} {text.differ}
      </p>
    </>
  )
}

function Th({
  means,
  className,
  children,
}: {
  means?: string
  className: string
  children: string
}) {
  return (
    <th scope="col" className={cn("px-3 py-2.5 font-medium", className)}>
      {children}
      {means && (
        <span className="block text-xs leading-snug font-normal text-balance text-muted-foreground">
          {means}
        </span>
      )}
    </th>
  )
}
