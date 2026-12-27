import { CodeBlock } from "@/components/docs/code-block"
import {
  PostalCodeDemo,
  PostalCodeOnlyDemo,
} from "@/components/docs/demos/postal-code-input"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/postal-code-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/postal-code-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"
import { NepaliPostalCodeInput } from "@/components/ui/nepali-postal-code-input"

const [address, setAddress] = React.useState<NepaliAddress>({})

<NepaliAddressPicker value={address} onValueChange={setAddress} />
<NepaliPostalCodeInput value={address} onValueChange={setAddress} />`}>
<PostalCodeDemo />
</Example>
<Text>Choose a municipality and its code is there, ready to copy. Or type a code, and the province, district and municipality fill themselves in. The two fields only share their value, so the address picker works the same without this one.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-postal-code-input" />
            </>
          ),
        },
        {
          title: "Which code to write",
          content: (
            <>
<Text>Nepal got new postal codes in 2025, and the internet is still full of the old ones. This is Kathmandu Metropolitan City in each of them:</Text>
<PropsTable label="Kinds of postal codes" headings={["Kind", "Example", "What it is"]} rows={[
            ["New", "30608", "The municipality. This is the one for most forms, in Nepal and abroad."],
            ["New, with ward", "3060816", "The same, and then the ward: here ward 16. Forms abroad often have no room for 7 digits."],
            ["Old", "44600", "A post office, from 1991. No longer in use."],
          ]}
        />
<Text>In 30608, <code>3</code> is Bagmati Province, <code>06</code> is Kathmandu district and <code>08</code> is the municipality. Where the codes come from is explained under <a href="/docs/sources#postal-codes">Sources</a>.</Text>
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>On its own, with the ward</Heading>
<Text>Try <code>3060816</code>, and then the old code <code>44600</code>. An old code is not just called wrong: the field says which district it was from.</Text>
<Example code={`<NepaliPostalCodeInput ward showPlace />`}>
<PostalCodeOnlyDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliPostalCodeInput props" rows={[
            ["value, defaultValue", "NepaliAddress", "The address the code belongs to, as in the address picker."],
            ["onValueChange", "(value) => void", "Called once a whole code is typed, and with {} when it is taken out."],
            ["ward", "boolean", "Shows the code of the ward, with 7 digits, if a ward is chosen. Both lengths can always be typed."],
            ["showPlace", "boolean", "Writes the name of the place below the field."],
            ["name", "string", "Sends the code in a form, in English digits."],
            ["required", "boolean", "Stops a form from submitting without a code."],
            ["locale", '"en" | "ne"', "Digits and messages. Copies English digits in both. Defaults to English."],
            ["disabled", "boolean", "Disables the field."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={`import {
  getOldPostalDistricts,
  getPostalCode,
  parsePostalCode,
} from "@/lib/nepali-postal"

getPostalCode(address)                 // "30608"
getPostalCode(address, { ward: true }) // "3060816"

parsePostalCode("३०६०८१६")
// { province: 3, district: 27, municipality: 307, ward: 16 }
parsePostalCode("44600") // null

getOldPostalDistricts("44600") // [{ id: 27, name: { en: "Kathmandu", … } }]`} />
<Text>An old code is never turned into a new one, because it belonged to a post office and not to a municipality. A few old numbers, such as 10101, are in use again for another place. They are read as new codes.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
