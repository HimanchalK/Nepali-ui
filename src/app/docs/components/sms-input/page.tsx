import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { SmsDemo } from "@/components/docs/demos/sms-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/sms-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/sms-input"
      install="nepali-sms-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliSmsInput } from "@/components/ui/nepali-sms-input"

const [message, setMessage] = React.useState("")

<Label htmlFor="sms">Text message</Label>
<NepaliSmsInput
  id="sms"
  value={message}
  onValueChange={setMessage}
/>`}>
<SmsDemo />
</Example>
<Text>The quotes in this message are curly, as Word writes them. Replace them with the button, and the message fits into one part. Ctrl+Z brings them back.</Text>
            </>
          ),
        },
        {
          title: "How it counts",
          content: (
            <>
<PropsTable
  label="Characters in a text message"
  headings={["Text", "In one part", "In each of several"]}
  rows={[
    ["Plain", "160", "153"],
    ["Unicode", "70", "67"],
  ]}
/>
<Text>Nepali letters, emoji and curly quotes are Unicode, and one of them turns the whole message. In plain text, <code>{"^ { } [ ] ~ | \\ €"}</code> count twice. Most emoji count twice, and some more.</Text>
<Text>The button shows up only if it makes the whole message plain. It never changes a message with Nepali letters or emoji in it.</Text>
<Text>The count is an estimate, because providers differ. The calculator of Sparrow SMS takes <code>é</code>, <code>£</code> and <code>€</code> for Unicode, though the standard has them as plain. The field says so when that means more parts. See the <Link href="/docs/sources#text-messages">sources</Link>.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes the props of a <code>textarea</code>, such as <code>name</code>, <code>rows</code>, <code>maxLength</code> and <code>disabled</code>.</Text>
<PropsTable label="NepaliSmsInput props" rows={[
            ["value, defaultValue", "string", "The message."],
            ["onValueChange", "(value: string) => void", "Called with every change, also by the button."],
            ["locale", '"en" | "ne"', "Language of the count and hints. Defaults to English."],
            ["className", "string", "Classes for the whole input."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={`import { countSms, findSmsUnicode, toPlainSms } from "@/lib/nepali-sms"

countSms("Your order is ready.")
// { isUnicode: false, parts: 1, left: 140, strictParts: 1 }

countSms("तपाईंको सामान तयार छ।")
// { isUnicode: true, parts: 1, left: 49, strictParts: 1 }

findSmsUnicode("It’s ready 🎉") // ["’", "🎉"]
toPlainSms("It’s ready…")       // "It's ready..."`} />
<Text><code>strictParts</code> is the count of a provider that takes every character outside ASCII for Unicode.</Text>
            </>
          ),
        },
        {
          title: "On the server",
          content: (
            <>
<Text>The field does not limit anything. Your server has to limit the number of parts, on the final text of each message, with names and amounts filled in.</Text>
<CodeBlock code={`import { countSms } from "@/lib/nepali-sms"

const MAX_PARTS = 3

export function checkMessage(input: unknown) {
  if (typeof input !== "string" || input.length > 1000) return null
  // Forms send a line break as two characters.
  const message = input.replace(/\\r\\n/g, "\\n").trim()
  const { parts, strictParts } = countSms(message)
  return parts > 0 && strictParts <= MAX_PARTS ? message : null
}`} />
            </>
          ),
        },
      ]}
    />
  )
}
