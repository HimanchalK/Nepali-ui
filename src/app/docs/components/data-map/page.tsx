import { CodeBlock } from "@/components/docs/code-block"
import { LiteracyMapDemo, PopulationMapDemo, StepsMapDemo } from "@/components/docs/demos/data-map"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import Link from "next/link"

export const metadata = docsMetadata("/docs/components/data-map")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/data-map"
      install="nepali-data-map"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliDataMap } from "@/components/ui/nepali-data-map"

const literacy = { Taplejung: 82.2, Sankhuwasabha: 79.7 /* and 75 more */ }

<NepaliDataMap
  caption="People aged 5 and over who can read and write, 2078 BS"
  values={literacy}
  formatValue={(value) => \`\${value}%\`}
/>`}>
<LiteracyMapDemo />
</Example>
<Text>Point at a place, or tap it, to see its value and find it in the table. The other way round works too, which helps on a phone, where some districts are only a few pixels wide. The numbers are from the <Link href="/docs/sources#places">census of 2078</Link>.</Text>
            </>
          ),
        },
        {
          title: "Names of places",
          content: (
            <>
<Text>Name the places in English or Nepali, in capitals or not. The spellings of the census work too, such as Chitawan and Rukum (East). So do the ids of the <Link href="/docs/components/address-picker">address picker</Link>. A name that is not found gives a warning in the console, and its place says “No data”.</Text>
<CodeBlock code={`const rows = [{ dname: "CHITAWAN", total: 719859 }, { dname: "Kaski", total: 600051 }]

Object.fromEntries(rows.map((row) => [row.dname, row.total]))
// { CHITAWAN: 719859, Kaski: 600051 }, to pass as values`} />
<Text>Do not use the district numbers of the census. They also go from 1 to 77, but in another order, so most values would land on the wrong district without a warning.</Text>
            </>
          ),
        },
        {
          title: "Shades",
          content: (
            <>
<Text>There are up to five, from your <code>--primary</code>, with about as many different values in each. This way Kathmandu does not make all the others look the same. Pass <code>steps</code> to set the limits yourself, for example to compare two maps. A value on a limit gets the darker shade.</Text>
<Text>Large districts catch the eye first, so rates and averages make fairer maps than totals.</Text>
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Provinces, in lakh</Heading>
<Example code={`import { formatCompactAmount } from "@/lib/nepali-amount"

<NepaliDataMap
  level="province"
  caption="Population in 2078 BS"
  values={{ Koshi: 4961412, Madhesh: 6114600, Bagmati: 6116866 /* and 4 more */ }}
  formatValue={(value) => formatCompactAmount(value)}
/>`}>
<PopulationMapDemo />
</Example>
<Heading>Your own limits, and missing values</Heading>
<Example code={`<NepaliDataMap
  level="province"
  caption="Orders this week (made up)"
  values={{ Koshi: 24, Madhesh: 8, Bagmati: 131, Gandaki: 50, Lumbini: 0 }}
  steps={[10, 50, 100]}
/>`}>
<StepsMapDemo />
</Example>
<Text>Lumbini has 0 and gets the lightest shade. Karnali and Sudurpashchim have no value and are striped.</Text>
            </>
          ),
        },
        {
          title: "Keys",
          content: (
<PropsTable label="What each key does" headings={["Key", "On", "What it does"]} rows={[
            ["Tab", "", "Comes to the table once."],
            ["↑ ↓", "the table", "Goes to the next place and outlines it on the map."],
            ["Home, End", "the table", "Goes to the highest value, or to the last row."],
          ]}
        />
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliDataMap props" rows={[
            ["values", "Record<string, number | null | undefined>", "A number for each place, by name or id."],
            ["caption", "string", "What the numbers are. Shown above, and names the table for screen readers."],
            ["level", '"district" | "province"', "What the values are of. Districts are not added up to provinces. Defaults to districts."],
            ["formatValue", "(value: number) => string", "Writes a value in the table and the legend. By default with lakh commas and at most two decimals."],
            ["steps", "number[]", "Where the shades change. Up to four are easy to tell apart."],
            ["locale", '"en" | "ne"', "Language of the names, and the digits unless you format them. Defaults to English."],
            ["id, className", "string", "For the whole figure."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
<CodeBlock code={`import { findMapPlace, getMapLimits } from "@/lib/nepali-data-map"

findMapPlace("Chitawan")          // 24, the id of the address picker
findMapPlace("कोशी", "province")  // 1
findMapPlace("Pokhara")           // undefined, a city and not a district

getMapLimits([3, 8, 12, 20, 45, 90]) // [8, 12, 20, 45], to use as steps`} />
          ),
        },
      ]}
    />
  )
}
