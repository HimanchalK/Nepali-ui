import { CodeBlock } from "@/components/docs/code-block"
import { PhoneSignInDemo } from "@/components/docs/demos/blocks"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/blocks/phone-sign-in")

const usage = `// app/actions.ts
"use server"

import { isMobilePhone } from "@/lib/nepali-phone"

export async function sendCode(phone: string) {
  if (!isMobilePhone(phone)) return "Enter a mobile number."
  // Make a code, store it with a time limit, and send it by SMS.
}

export async function checkCode(phone: string, code: string) {
  // Compare it with the stored one, and set the session cookie.
  if (!isRight) return "Wrong code."
}

// In a client component
<NepaliPhoneSignIn
  sendCode={sendCode}
  checkCode={checkCode}
  onSignedIn={() => router.push("/account")}
/>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/blocks/phone-sign-in"
      install="nepali-phone-sign-in"
      installNote={<Text>This adds the form and every field in it. Remove or reword what you like: it is your file now.</Text>}
      sections={[
        {
          title: "Preview",
          content: (
            <>
              <div className="rounded-lg border bg-card p-5 sm:p-8">
                <PhoneSignInDemo />
              </div>
              <Text>Type any mobile number, and then <code>123456</code>. Nothing is sent.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <Text>Give it two functions, such as server actions. Each returns a message to show, or nothing if it went well. It keeps the wrong ones on the same step, waits before “Send again”, and ignores a second click while the first is under way.</Text>
              <Text>Your server has to limit how often it sends a code to a number, and how often one can be tried. The countdown is only for people.</Text>
              <CodeBlock code={usage} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <PropsTable label="NepaliPhoneSignIn props" rows={[
              ["sendCode", "(phone) => Promise<string | void>", "Sends a code to a number such as +9779841234567. Return a message if it can’t."],
              ["checkCode", "(phone, code) => Promise<string | void>", "Checks the code, in English digits, and signs in. Return a message if it is wrong."],
              ["onSignedIn", "() => void", "Called once the code was right."],
              ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ]} />
          ),
        },
      ]}
    />
  )
}
