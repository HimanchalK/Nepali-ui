import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { PreetiInputDemo } from "@/components/docs/demos/preeti-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/preeti-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/preeti-input"
      install="nepali-preeti-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliPreetiInput } from "@/components/ui/nepali-preeti-input"

const [text, setText] = React.useState("")

<Label htmlFor="notice">Notice</Label>
<NepaliPreetiInput
  id="notice"
  rows={4}
  value={text}
  onValueChange={setText}
/>`}>
<PreetiInputDemo />
</Example>
<Text>Paste text that looks like Preeti, and the field shows how it reads in Unicode. Press Convert to change the pasted piece, or Undo to go back. For text that is already there, press “Preeti to Unicode”. It converts what you select, or everything.</Text>
            </>
          ),
        },
        {
          title: "What it recognises",
          content: (
            <>
<PropsTable
  label="Text that is offered for conversion"
  headings={["Pasted text", "Offered", "Why"]}
  rows={[
    ["g]kfn ;/sf/", "Yes", "Signs between the letters, and it reads नेपाल सरकार."],
    ["gfd, ldlt", "No", "Letters alone could be anything. Use the button for these."],
    ["Dear sir, McDonald", "No", "No sign or number between the letters."],
    ["and/or, don’t", "No", "English writes these with a sign too."],
    ["नेपाल सरकार", "No", "Already in Unicode."],
  ]}
/>
<Text>Pasted text does not say which font it was in, so this is a guess. In 9,428 lines of real Preeti, from reports, city documents and a school book, it recognised 96%. Many of the others were English lines in the same documents. Of 3,594 lines of English documentation, it took one for Preeti, a line of code. The documents are under <Link href="/docs/sources#preeti">sources</Link>.</Text>
<Text>In a pasted piece, web and email addresses stay as they are, and so do whole lines of English. A single English word within a line of Preeti becomes nonsense, which the preview shows. The button converts everything you select, apart from addresses. With nothing selected it converts the whole text, and leaves lines of English.</Text>
<Text>If a phone keyboard inserts copied text as if it were typed, there is no offer. The button does the same. Only Preeti was tried, not other old fonts.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes the props of a <code>textarea</code>, such as <code>name</code>, <code>rows</code>, <code>required</code>, <code>placeholder</code>, <code>onBlur</code> and <code>ref</code>.</Text>
<PropsTable label="NepaliPreetiInput props" rows={[
            ["value, defaultValue", "string", "The text."],
            ["onValueChange", "(value: string) => void", "Called on every change, also when text is converted or put back."],
            ["maxLength", "number", "A piece that would be too long once converted is left as it is, with a message."],
            ["readOnly, disabled", "boolean", "Also turn off the offer and the button."],
            ["locale", '"en" | "ne"', "Language of the buttons and messages. Defaults to English."],
            ["className", "string", "Classes for the frame around the text and the button."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<CodeBlock code={`import { convertPreeti, looksLikePreeti } from "@/lib/nepali-preeti-detect"

looksLikePreeti("g]kfn ;/sf/") // true
looksLikePreeti("Dear sir")    // false

convertPreeti("7]ufgf M info@example.com") // "ठेगाना : info@example.com"

// Leaves lines of four or more words without a sign of Preeti.
convertPreeti(text, { keepEnglish: true })`} />
<Text>To convert text without a field, or Unicode back to Preeti, see <Link href="/docs/text-functions">text functions</Link>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
