import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { docsMetadata } from "@/lib/docs"
import { ApplicationFormDemo } from "@/components/docs/application-form-demo"

export const metadata = docsMetadata("/docs/blocks/application-form")

const usage = `import { NepaliApplicationForm } from "@/components/nepali-application-form"

async function apply(form: FormData) {
  "use server"
  form.get("name-ne")      // "सीता श्रेष्ठ"
  form.get("birth-date")   // "1998-07-28", in AD
  form.get("phone")        // "+9779841234567"
  form.get("address-ward") // "5"
  form.get("permanent-address") // "Birtamod-5, Jhapa"
  form.get("salary")       // "45000"
}

<NepaliApplicationForm action={apply} />
<NepaliApplicationForm action={apply} locale="ne" />`

export default function Page() {
  return (
    <DocsPage
      href="/docs/blocks/application-form"
      install="nepali-application-form"
      installNote={
        <>
<Text>This adds the form and every field in it. Remove what you don&apos;t need: it is your file now.</Text>
<Text>The Nepali name follows the English one, and the permanent address follows the lists above it. Both can be edited, and what you correct is kept.</Text>
        </>
      }
      sections={[
        {
          title: "Preview",
          content: (
            <div className="rounded-lg border bg-card p-5 sm:p-8">
              <ApplicationFormDemo />
            </div>
          ),
        },
        {
          title: "Use",
          content: (
            <>
<Text>It is a plain form, so it works with a server action or your own <code>onSubmit</code>. The browser checks the required fields. <Link href="/docs/forms#checking-values-on-the-server">Check the values again on the server</Link>.</Text>
<CodeBlock code={usage} />
            </>
          ),
        },
      ]}
    />
  )
}
