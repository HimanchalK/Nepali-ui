import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { BillMakerDemo, PlainBillDemo } from "@/components/docs/demos/bill-maker"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/bill-maker")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/bill-maker"
      install="nepali-bill-maker"
      installNote={
        <Text>The printed bill is a component of its own: <Link href="/docs/components/receipt">Receipt</Link>.</Text>
      }
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliBillMaker } from "@/components/ui/nepali-bill-maker"
import { NepaliReceipt } from "@/components/ui/nepali-receipt"
import type { NepaliBill } from "@/lib/nepali-bill"

const [bill, setBill] = React.useState<NepaliBill>({
  items: [
    { name: "Basmati rice", rate: 1850, quantity: 2, unit: "sacks", exempt: true },
    { name: "Pressure cooker", rate: 2400 },
  ],
  discount: "5%",
  customer: { name: "Sita Shrestha" },
})

<NepaliBillMaker
  value={bill}
  onValueChange={setBill}
  vatPercent={13}
/>

<NepaliReceipt
  {...bill}
  seller={{
    name: "Shree Ganesh Stores",
    address: "Suryabinayak, Bhaktapur",
    pan: "300000000",
  }}
  date="2026-12-28"
  vatPercent={13}
/>`}>
<BillMakerDemo />
</Example>
<div data-for="react"><Text>Give the form and the receipt the same <code>vatPercent</code> and <code>ratesIncludeVat</code>, and both show the same total. The shop is an example: yours goes in <code>seller</code>. The discount is taken off before VAT.</Text></div>
<Text>Enter goes to the next field, and after the last rate it adds an item. Undo brings back a removed one.</Text>
            </>
          ),
        },
        {
          title: "Without VAT",
          content: (
            <>
<Example code={`<NepaliBillMaker />`}>
<PlainBillDemo />
</Example>
<Text>Without <code>vatPercent</code> there is no VAT, and no box to mark an item that has none.</Text>
            </>
          ),
        },
        {
          title: "Check and save a bill",
          content: (
            <>
<CodeBlock code={`import { isBillReady } from "@/lib/nepali-bill"
import { getReceiptTotals } from "@/lib/nepali-receipt"

isBillReady(bill, { vatPercent: 13 }) // false while something is missing

const { total } = getReceiptTotals(bill.items, {
  discount: bill.discount,
  vatPercent: 13,
})`} />
<Text>The value changes while someone is typing, so a bill may be unfinished. An item without a rate has the rate 0. Inside a form, the browser stops an unfinished bill. Elsewhere, call <code>isBillReady</code> before you save or print.</Text>
<Text>Anyone can change what a browser sends. On the server, take the rates and the VAT of your goods from your own data, and work out the total again.</Text>
<Text>This is a form, not billing software approved by the Inland Revenue Department. It gives no bill numbers and saves nothing.</Text>
            </>
          ),
        },
        {
          title: "The buyer’s PAN",
          content: (
            <>
<Text>It can be left empty, as most people who buy in a shop don’t give one. It takes 9 digits, in English or Nepali. No rule for telling a real number from a false one was found, so 9 digits do not prove that the number exists.</Text>
<Text>When the name is emptied for another buyer, the PAN, address and phone of the first go too. Emptying the name of an item removes its unit, detail and HS code. The rules are listed under <Link href="/docs/sources#bills-and-tax">Sources</Link>.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliBillMaker props" rows={[
            ["value, defaultValue", "NepaliBill", "The bill. Pass null as the value for an empty one."],
            ["onValueChange", "(bill: NepaliBill) => void", "Called while typing. Empty rows are left out."],
            ["vatPercent", "number", "Such as 13. Without it there is no VAT."],
            ["ratesIncludeVat", "boolean", "The rates have VAT in them already."],
            ["name", "string", "Sends the bill in a form, as JSON. Empty while there are no items."],
            ["required", "boolean", "Stops a form from submitting without an item."],
            ["disabled", "boolean", "Disables every field and button."],
            ["locale", '"en" | "ne"', "Language and digits. Digits can be typed in either script. Defaults to English."],
            ["id, aria-describedby", "string", "For the group of fields."],
            ["className", "string", "Classes for the whole form."],
          ]}
        />
<PropsTable label="NepaliBill" rows={[
            ["items", "ReceiptItem[]", "The same as the items of a receipt. A unit, detail or HS code that you give is kept, though the form has no field for it."],
            ["discount", 'number | "5%"', "In rupees, or a part of the bill."],
            ["customer", "{ name, address?, phone?, pan? }", "The buyer. Left out while the name and PAN are empty."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
