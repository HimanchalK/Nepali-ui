import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { BillingDemo } from "@/components/docs/demos/blocks"
import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/blocks/billing")

const usage = `// app/actions.ts
"use server"

import { isBillReady, type NepaliBill } from "@/lib/nepali-bill"
import { getReceiptTotals } from "@/lib/nepali-receipt"

export async function saveBill(bill: NepaliBill, date: string, key: string) {
  // Check who is signed in, and that the date is today or yesterday in Nepal.
  if (!isBillReady(bill, { vatPercent: 13 })) throw new Error("Bad bill")
  const { total } = getReceiptTotals(bill.items, { discount: bill.discount, vatPercent: 13 })
  // Save the bill, its total, its date ("2026-12-29" in AD) and its key.
  // If this seller already has a bill with this key, give its number again.
  return billNumber
}

// In a client component
<NepaliBilling
  seller={{ name: "Shree Ganesh Stores", pan: "300000000" }}
  vatPercent={13}
  saveBill={saveBill}
  paper="80mm 200mm"
/>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/blocks/billing"
      install="nepali-billing"
      installNote={<Text>This adds the form and every field in it. Remove or reword what you like: it is your file now.</Text>}
      sections={[
        {
          title: "Preview",
          content: (
            <>
              <div className="rounded-lg border bg-card p-5 sm:p-8">
                <BillingDemo />
              </div>
              <Text>Nothing is saved here. The number is counted up in your browser.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <Text><code>saveBill</code> stores the bill and gives its number. Only then can it be printed, and it is not edited after that. If saving fails, the bill stays as it was written.</Text>
              <Text>The connection can also drop after the bill is saved. The same bill then comes again with the same <code>key</code>. Keep the key with the bill, so that it isn’t saved twice.</Text>
              <Text>Work the total out again on the server, and never take one from the browser. To know more about the parts, see the <Link href="/docs/components/bill-maker">bill maker</Link> and the <Link href="/docs/components/receipt">receipt</Link>.</Text>
              <CodeBlock code={usage} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <PropsTable label="NepaliBilling props" rows={[
              ["saveBill", "(bill, date, key) => Promise<string | number>", "Saves the bill, with the day in Nepal as AD text, and gives its number. The key is the same each time the same bill is tried."],
              ["seller", "{ name, address?, phone?, pan? }", "Who the bill is from."],
              ["vatPercent, ratesIncludeVat", "number, boolean", "Such as 13. Without it there is no VAT."],
              ["paper", "string", "A CSS page size to print on, such as “A5”. The printer decides without it."],
              ["title, layout", 'string, "roll" | "sheet"', "As for the receipt."],
              ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ]} />
          ),
        },
      ]}
    />
  )
}
