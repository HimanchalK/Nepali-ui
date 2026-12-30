"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import { NepaliBilling } from "@/registry/nepali/blocks/nepali-billing"
import { NepaliDeliveryForm } from "@/registry/nepali/blocks/nepali-delivery-form"
import { NepaliPhoneSignIn } from "@/registry/nepali/blocks/nepali-phone-sign-in"

const wait = () => new Promise((done) => setTimeout(done, 400))

export function PhoneSignInDemo() {
  const { locale } = useLanguage()
  const [isIn, setIn] = React.useState(false)
  const ne = locale === "ne"
  if (isIn) {
    return (
      <p role="status">
        {ne ? "कोड मिल्यो। अब तपाईंको पेज खुल्छ।" : "The code is right. Your page would open now."}
      </p>
    )
  }
  return (
    <NepaliPhoneSignIn
      locale={locale}
      className="w-full max-w-sm"
      sendCode={() => wait().then(() => undefined)}
      checkCode={async (phone, code) => {
        await wait()
        if (code !== "123456") return ne ? "कोड मिलेन। १२३४५६ प्रयास गर्नुहोस्।" : "Wrong code. Try 123456."
      }}
      onSignedIn={() => setIn(true)}
    />
  )
}

export function DeliveryFormDemo() {
  const { locale } = useLanguage()
  return <NepaliDeliveryForm locale={locale} onSubmit={(event) => event.preventDefault()} />
}

let number = 100

export function BillingDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliBilling
      locale={locale}
      className="w-full"
      seller={{ name: say("Shree Ganesh Stores"), address: say("Suryabinayak, Bhaktapur"), pan: "300000000" }}
      vatPercent={13}
      saveBill={() => wait().then(() => ++number)}
    />
  )
}
