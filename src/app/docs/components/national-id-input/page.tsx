import { NationalIdDemo } from "@/components/docs/demos/national-id-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import Link from "next/link"

export const metadata = docsMetadata("/docs/components/national-id-input")

const functionsCode = `import { formatNationalId, maskNationalId, parseNationalId } from "@/lib/nepali-national-id"

parseNationalId("१२३-४५६-७८९-०") // "1234567890"
parseNationalId("123-456-789")   // null, a digit is missing

formatNationalId("1234567890")       // "123-456-789-0"
formatNationalId("1234567890", "ne") // "१२३-४५६-७८९-०"
maskNationalId("1234567890")         // "•••-•••-789-0"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/national-id-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliNationalIdInput } from "@/components/ui/nepali-national-id-input"

const [nin, setNin] = React.useState<string>()

<Label htmlFor="nin">National Identity Number</Label>
<NepaliNationalIdInput id="nin" value={nin} onValueChange={setNin} />`}>
<NationalIdDemo />
</Example>
<Text>Type or paste the number in English or Nepali digits, with or without dashes. The value is always the 10 digits, like <code>1234567890</code>.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-national-id-input" />
            </>
          ),
        },
        {
          title: "What it checks",
          content: (
            <>
<Text>Only that there are 10 digits. It can&apos;t know whether the number exists or whose it is. The dashes are where the Department of National ID and Civil Registration puts them, as listed under <Link href="/docs/sources#national-identity-number">sources</Link>.</Text>
<Text>This is personal data, so ask for it only when you need it. The field stores and sends nothing by itself.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>placeholder</code>, <code>disabled</code>, <code>required</code>, <code>className</code> and the <code>aria-*</code> names. A number that isn&apos;t whole stays in the field when it loses focus, marked <code>aria-invalid</code>.</Text>
<PropsTable label="NepaliNationalIdInput props" rows={[
            ["value, defaultValue", "string", 'The digits, like "1234567890". Pass undefined as the value for no number.'],
            ["onValueChange", "(value: string | undefined) => void", "Called with all 10 digits, and with undefined once the number is no longer whole."],
            ["name", "string", "Sends the 10 digits in a form, not the text."],
            ["locale", '"en" | "ne"', "Language of the digits and the message. Digits can be typed in either script. Defaults to English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={functionsCode} />
<Text><code>maskNationalId</code> hides all but the last four digits, for showing a saved number. Mask it on your server, or the whole number still reaches the browser. Both <code>formatNationalId</code> and <code>maskNationalId</code> give an empty text for anything that isn&apos;t a whole number.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
