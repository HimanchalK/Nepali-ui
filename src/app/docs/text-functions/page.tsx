import { PreetiDemo, UnicodeDemo, SlugDemo, DigitsDemo } from "@/components/docs/demos/text-functions"
import { DocsPage, Example, InstallFunctions, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/text-functions")

export default function Page() {
  return (
    <DocsPage
      href="/docs/text-functions"
      sections={[
        {
          title: "Preeti to Unicode",
          content: (
            <>
<Example fromPackage code={`import { preetiToUnicode } from "@/lib/nepali-preeti"

preetiToUnicode("g]kfn ;/sf/") // "नेपाल सरकार"`}>
<PreetiDemo />
</Example>
<InstallFunctions item="nepali-preeti" />
<Text>For old documents and databases typed in the Preeti font. The text must be in Preeti as a whole: nothing marks where English starts, so an English word in between becomes nonsense. Read the result before you save it over the original.</Text>
            </>
          ),
        },
        {
          title: "Unicode to Preeti",
          content: (
            <>
<Example fromPackage code={`import { unicodeToPreeti } from "@/lib/nepali-preeti"

unicodeToPreeti("नेपाल सरकार") // "g]kfn ;/sf/"`}>
<UnicodeDemo />
</Example>
<InstallFunctions item="nepali-preeti" />
<Text>For printers and offices that still ask for Preeti. Paste the result and set it in the Preeti font, which must be installed. Numbers become Nepali ones, as the font has no others. English words stay as they are, so set those in another font. A few symbols, such as @ and &amp;, are not in Preeti.</Text>
            </>
          ),
        },
        {
          title: "Nepali slugs",
          content: (
            <>
<Example fromPackage code={`import { nepaliSlug, toRomanNepali } from "@/lib/nepali-slug"

nepaliSlug("मेरो नाम")                    // "mero-naam"
nepaliSlug("SEE २०८३ को नतिजा!")          // "see-2083-ko-natija"
nepaliSlug(title, { maxLength: 60 })      // ends at a whole word
nepaliSlug("श्रेष्ठ", { words: { श्रेष्ठ: "shresta" } })

toRomanNepali("मेरो नाम सीता हो।")         // "mero naam sita ho."`}>
<SlugDemo />
</Example>
<InstallFunctions item="nepali-slug" />
<Text>Many titles can give the same slug, and one of only symbols gives an empty one. Add an id if it must be different for each page. Spellings differ between people, so save the slug with the page, and don’t work it out again later.</Text>
            </>
          ),
        },
        {
          title: "Nepali digits",
          content: (
            <>
<Example fromPackage code={`import {
  fromDevanagariDigits,
  parseNepaliNumber,
  toDevanagariDigits,
} from "@/lib/nepali-digits"

toDevanagariDigits("वडा 12")     // "वडा १२"
fromDevanagariDigits("२०८३")     // "2083"
parseNepaliNumber("१,२३,४५६.५०") // 123456.5
parseNepaliNumber("पाँच")        // null`}>
<DigitsDemo />
</Example>
<InstallFunctions item="nepali-digits" />
            </>
          ),
        },
      ]}
    />
  )
}
