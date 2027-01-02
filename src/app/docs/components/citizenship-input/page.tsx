import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { CitizenshipDemo } from "@/components/docs/demos/citizenship-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import { CITIZENSHIP_TYPES } from "@/registry/nepali/lib/nepali-citizenship"

export const metadata = docsMetadata("/docs/components/citizenship-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/citizenship-input"
      install="nepali-citizenship-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import {
  NepaliCitizenshipInput,
  type NepaliCitizenship,
} from "@/components/ui/nepali-citizenship-input"

const [certificate, setCertificate] = React.useState<NepaliCitizenship>({})

<NepaliCitizenshipInput
  value={certificate}
  onValueChange={setCertificate}
/>`}>
<CitizenshipDemo />
</Example>
<Text>Try an invented number, such as <code>१२-३४-५६-७८९०१</code>, and look for “Nawalparasi” in the districts. Nothing you type here is stored or sent.</Text>
<Text>These are personal data, so ask for them only when you need them.</Text>
            </>
          ),
        },
        {
          title: "Certificate number",
          content: (
            <>
<Text>There is no one format, so the field takes a number as it is on the paper: Nepali or English digits, dashes, slashes and spaces. Your code gets it with English digits and without spare spaces. Only text that can’t be a number, such as one without a digit, is marked as wrong. It stays in the value, and stops a plain form from submitting. The field can’t tell whether a certificate is real.</Text>
<CodeBlock code={`import { tidyCitizenshipNumber } from "@/lib/nepali-citizenship"

tidyCitizenshipNumber("१२ – ३४ – ५६ – ७८९०१") // "12-34-56-78901"
tidyCitizenshipNumber("१२३४/५६७")             // "1234/567"`} />
            </>
          ),
        },
        {
          title: "Districts",
          content: (
            <>
<Text>The list has the 77 districts of today and three that only older certificates name. The certificate may say Rukum, and nobody can tell from that whether it is East or West today, so Rukum has a value of its own.</Text>
<PropsTable
  label="Former districts"
  headings={["Value", "On the certificate", "What became of it"]}
  rows={[
    ["former-nawalparasi", "Nawalparasi, नवलपरासी", "Two districts since the Constitution of 2015, East and West."],
    ["former-rukum", "Rukum, रुकुम", "Two districts since the Constitution of 2015, East and West."],
    ["former-tibrikot", "Tibrikot, तिब्रिकोट", "A district of Karnali Zone until 1975."],
  ]}
/>
<Text>A district of today has the id it has in the <Link href="/docs/components/address-picker">address picker</Link>, as text: <code>&quot;27&quot;</code> is Kathmandu. Districts from before 1962 are not in the list.</Text>
<CodeBlock code={`import { getCitizenshipDistrict } from "@/lib/nepali-citizenship"

getCitizenshipDistrict("27")?.name.en           // "Kathmandu"
getCitizenshipDistrict("former-rukum")?.name.ne // "रुकुम"`} />
            </>
          ),
        },
        {
          title: "Types",
          content: (
            <>
<Text>The words are those of the Citizenship Act and Rules of 2063. Honorary citizenship, which the government gives to a few well-known people, is left out.</Text>
<PropsTable
  label="Types of citizenship"
  headings={["Value", "English", "Nepali"]}
  rows={CITIZENSHIP_TYPES.map(({ value, name }) => [value, name.en, name.ne])}
/>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliCitizenshipInput props" rows={[
            ["value, defaultValue", "NepaliCitizenship", "{ number, district, issuedOn, type }. What is not filled in is left out."],
            ["onValueChange", "(value: NepaliCitizenship, issuedOn?: string) => void", "Called on every change, so the value is incomplete at first. issuedOn is the date as text, to save."],
            ["name", "string", "For a plain form, which gets name-number, name-district, name-issued-on and name-type. The date arrives as yyyy-MM-dd."],
            ["valueCalendar", '"ad" | "bs"', 'The calendar of the date as text, in a form and in onValueChange. "bs" makes it "2060-01-15", as on the paper. Defaults to "ad".'],
            ["required", "boolean", "Stops a form from submitting until all four are filled."],
            ["errors", "{ number?, district?, issuedOn?, type? }", "Your own messages, such as those of a server, each under its field."],
            ["legend", "string", "Heading of the group. “Citizenship certificate” by default."],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["disabled, id, className", "", "For the whole group."],
          ]} />
<Text>The date of issue is the <Link href="/docs/components/date-input">date input</Link>, and takes no day after today in Nepal.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
