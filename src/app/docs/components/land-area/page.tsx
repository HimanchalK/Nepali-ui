import { CodeBlock } from "@/components/docs/code-block"
import { LandAreaDemo } from "@/components/docs/demos/land-area"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import { formatSquareFeet, formatSquareMetres, joinLandArea } from "@/registry/nepali/lib/nepali-land-area"
import Link from "next/link"

export const metadata = docsMetadata("/docs/components/land-area")

const UNITS = [
  ["1 ropani", "16 aana", { ropani: 1 }],
  ["1 aana", "4 paisa", { aana: 1 }],
  ["1 paisa", "4 daam", { paisa: 1 }],
  ["1 daam", "", { daam: 1 }],
  ["1 bigha", "20 kattha", { bigha: 1 }],
  ["1 kattha", "20 dhur", { kattha: 1 }],
  ["1 dhur", "", { dhur: 1 }],
] as const

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/land-area"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliLandAreaInput } from "@/components/ui/nepali-land-area-input"

const [area, setArea] = React.useState<number>() // in square feet

<Label htmlFor="land-area">Land area</Label>
<NepaliLandAreaInput
  id="land-area"
  value={area}
  onValueChange={setArea}
/>`}>
<LandAreaDemo />
</Example>
<Text>Type 20 aana and leave the field: it becomes 1 ropani and 4 aana. The smallest unit takes two decimals, the others whole numbers.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-land-area" />
            </>
          ),
        },
        {
          title: "The value is in square feet",
          content: (
            <>
<Text>One number stands for the whole area, whichever units are shown. Every unit is an exact number of square feet, down to the daam with 21.390625. In square metres they would all have to be rounded.</Text>
<Text>Switching between hills and Terai does not change the value, so an area comes back as it was. A dhur is shown with two decimals, and the rest is kept. To store square metres, convert the value when you save it.</Text>
            </>
          ),
        },
        {
          title: "The units",
          content: (
            <>
<PropsTable
  label="Units of land in Nepal"
  headings={["Unit", "Made of", "Area"]}
  rows={UNITS.map(([unit, of, parts]) => {
    const area = joinLandArea(parts)
    return [unit, of, `${formatSquareFeet(area)}, ${formatSquareMetres(area)}`]
  })}
/>
<Text>The hills and the Kathmandu Valley count in ropani, the Terai in bigha. The table is rounded to two decimals. Where the numbers come from is under <Link href="/docs/sources#land-area">sources</Link>.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliLandAreaInput props" rows={[
            ["value, defaultValue", "number", "The area in square feet. Pass undefined as the value for no area."],
            ["onValueChange", "(value: number | undefined) => void", "Called while typing, and with undefined once every field is empty."],
            ["system, defaultSystem", '"hills" | "terai"', "The units to show. Starts with the hills."],
            ["onSystemChange", "(system) => void", "Called when the units are switched."],
            ["name", "string", "Sends the square feet in a form, as a plain number."],
            ["required", "boolean", "Stops a form from submitting while every field is empty."],
            ["locale", '"en" | "ne"', "Language and digits. Digits can be typed in either script. Defaults to English."],
            ["disabled", "boolean", "Disables the fields and the switch."],
            ["id", "string", "Id of the first field, for a label."],
            ["aria-label", "string", "Names the group of fields. Defaults to “Land area”."],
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
<CodeBlock code={`import {
  convertLandArea,
  formatLandArea,
  formatSquareFeet,
  formatSquareMetres,
  joinLandArea,
  landAreaInWords,
  splitLandArea,
} from "@/lib/nepali-land-area"

const area = joinLandArea({ ropani: 2, aana: 4, paisa: 1, daam: 3 }) // 12470.734375

splitLandArea(area, "terai")         // { bigha: 0, kattha: 3, dhur: 8.43 }
formatLandArea(area)                 // "2-4-1-3"
formatLandArea(area, "terai", "ne")  // "०-३-८.४३"
landAreaInWords(area)                // "2 ropani 4 aana 1 paisa 3 daam"
landAreaInWords(area, "hills", "ne") // "२ रोपनी ४ आना १ पैसा ३ दाम"
formatSquareFeet(area)               // "12,470.73 sq ft"
formatSquareMetres(area)             // "1,158.57 sq m"

convertLandArea(1, "bigha", "ropani")               // 13.312636961285609
convertLandArea(area, "square-feet", "square-metres") // to store square metres`} />
<Text>The short form <code>2-4-1-3</code> is the one on land papers: ropani, aana, paisa and daam. In the Terai it is bigha, kattha and dhur.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
