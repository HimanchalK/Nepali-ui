import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DeliveryFormDemo } from "@/components/docs/demos/blocks"
import { DocsPage, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/blocks/delivery-form")

const usage = `import { NepaliDeliveryForm } from "@/components/nepali-delivery-form"
import { formatNepaliAddress } from "@/lib/nepali-address"

async function save(form: FormData) {
  "use server"
  form.get("name")     // "Sita Shrestha"
  form.get("phone")    // "+9779841234567"
  form.get("landmark") // "behind Ganesh Mandir, blue gate"
  form.get("note")     // "" if there is none

  formatNepaliAddress({
    province: Number(form.get("address-province")),
    district: Number(form.get("address-district")),
    municipality: Number(form.get("address-municipality")),
    ward: Number(form.get("address-ward")),
  }) // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"
}

<NepaliDeliveryForm action={save} />
<NepaliDeliveryForm action={save} locale="ne" />`

export default function Page() {
  return (
    <DocsPage
      href="/docs/blocks/delivery-form"
      install="nepali-delivery-form"
      installNote={<Text>This adds the form and every field in it. Remove or reword what you like: it is your file now.</Text>}
      sections={[
        {
          title: "Preview",
          content: (
            <>
              <div className="rounded-lg border bg-card p-5 sm:p-8">
                <DeliveryFormDemo />
              </div>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
              <Text>It is a plain form, so it works with a server action or your own <code>onSubmit</code>. The browser checks the required fields. <Link href="/docs/forms#checking-values-on-the-server">Check the values again on the server</Link>.</Text>
              <Text>The landmark is required, as few houses have a number that a rider could look for.</Text>
              <CodeBlock code={usage} />
            </>
          ),
        },
      ]}
    />
  )
}
