"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { formatPhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

const TEXT = {
  en: {
    phone: "Mobile number",
    send: "Send code",
    code: "Code from the text message",
    sentTo: "Sent to",
    change: "Change number",
    signIn: "Sign in",
    failed: "That didn’t work. Check your connection and try again.",
  },
  ne: {
    phone: "मोबाइल नम्बर",
    send: "कोड पठाउनुहोस्",
    code: "सन्देशमा आएको कोड",
    sentTo: "पठाइएको नम्बर",
    change: "नम्बर बदल्नुहोस्",
    signIn: "साइन इन गर्नुहोस्",
    failed: "काम पूरा भएन। इन्टरनेट जाँचेर फेरि प्रयास गर्नुहोस्।",
  },
}

export interface NepaliPhoneSignInProps {
  /**
   * Sends a code to a number such as "+9779841234567". Return a message to show
   * if it can't, and nothing if it did.
   */
  sendCode: (phone: string) => Promise<string | void>
  /** Checks the code, and signs in. Return a message to show if it is wrong. */
  checkCode: (phone: string, code: string) => Promise<string | void>
  /** Called once signed in, to go on to the next page. */
  onSignedIn?: () => void
  locale?: "en" | "ne"
  className?: string
}

/** Sign in with a mobile number and a code: the number first, then the code. */
export function NepaliPhoneSignIn({
  sendCode,
  checkCode,
  onSignedIn,
  locale = "en",
  className,
}: NepaliPhoneSignInProps) {
  const id = React.useId()
  const text = TEXT[locale]
  const [phone, setPhone] = React.useState<string>()
  const [code, setCode] = React.useState("")
  /** The number that has the code, whatever is typed after. */
  const [sentTo, setSentTo] = React.useState<string>()
  const [error, setError] = React.useState<string>()
  const [isBusy, setBusy] = React.useState(false)
  /** Known at once, unlike state: the last digit and Enter can come together. */
  const busy = React.useRef(false)
  /** Counts "Change number": what comes back after it is about the old number. */
  const turn = React.useRef(0)
  const formRef = React.useRef<HTMLFormElement>(null)

  /** Shows why if it didn't work, which is "refused" only if the server said so. */
  async function run(action: () => Promise<string | void>) {
    if (busy.current) return "busy"
    const started = turn.current
    busy.current = true
    setBusy(true)
    setError(undefined)
    // A redirect in a Next.js server action arrives as an error, but it worked.
    let hasFailed = false
    let message: string | void = undefined
    try {
      message = await action()
    } catch (error) {
      const { digest } = (error ?? {}) as { digest?: unknown }
      hasFailed = !String(digest).startsWith("NEXT_REDIRECT")
      if (hasFailed) message = text.failed
    }
    if (started === turn.current) {
      busy.current = false
      setBusy(false)
      if (message) setError(message)
    }
    if (!message) return "done"
    return hasFailed || started !== turn.current ? "failed" : "refused"
  }

  /** The other field takes the focus, as the one that had it is gone. */
  function show(sentTo?: string) {
    setSentTo(sentTo)
    setCode("")
    requestAnimationFrame(() => formRef.current?.querySelector("input")?.focus())
  }

  async function check(code: string) {
    if (!sentTo) return
    const result = await run(() => checkCode(sentTo, code))
    if (result === "done") onSignedIn?.()
    // Without a connection the code may still be right.
    if (result === "refused") setCode("")
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (sentTo) return check(code)
    if (phone && (await run(() => sendCode(phone))) === "done") show(phone)
  }

  const invalid = {
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
  }
  return (
    <form ref={formRef} lang={locale} onSubmit={submit} className={className}>
      <FieldGroup>
        {sentTo ? (
          <Field>
            <FieldLabel htmlFor={`${id}-code`}>{text.code}</FieldLabel>
            <p className="text-sm text-muted-foreground">
              {text.sentTo} {formatPhone(sentTo, { locale })}{" "}
              <button
                type="button"
                className="rounded-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => {
                  turn.current++
                  busy.current = false
                  setBusy(false)
                  setError(undefined)
                  show()
                }}
              >
                {text.change}
              </button>
            </p>
            <NepaliCodeInput
              id={`${id}-code`}
              locale={locale}
              value={code}
              onValueChange={setCode}
              onComplete={check}
              onResend={async () => {
                // Refused: the field then lets one try again at once.
                if ((await run(() => sendCode(sentTo))) !== "done") throw new Error()
              }}
              required
              {...invalid}
            />
          </Field>
        ) : (
          <Field>
            <FieldLabel htmlFor={`${id}-phone`}>{text.phone}</FieldLabel>
            <NepaliPhoneInput
              id={`${id}-phone`}
              locale={locale}
              value={phone}
              onValueChange={setPhone}
              required
              {...invalid}
            />
          </Field>
        )}
        {error && (
          <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" aria-disabled={isBusy}>
          {sentTo ? text.signIn : text.send}
        </Button>
      </FieldGroup>
    </form>
  )
}
