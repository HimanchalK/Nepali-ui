import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/forms")

const plainForm = `<form action="/leave">
  <NepaliDatePicker name="date" required />
  <NepaliDateRangePicker name="leave" />
  <button>Send</button>
</form>

// date=2024-04-27&leave-from=2024-04-28&leave-to=2024-04-30`

const form = `import { toDateText } from "@/lib/nepali-date"

const onSubmit = form.handleSubmit(({ joinedOn }) =>
  save({ joinedOn: toDateText(joinedOn) }) // "2024-04-13", not the Date
)

<Controller
  name="joinedOn"
  control={form.control}
  render={({ field, fieldState }) => (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={field.name}>Joined on</FieldLabel>
      <NepaliDatePicker
        id={field.name}
        value={field.value}
        onValueChange={field.onChange}
        aria-invalid={fieldState.invalid}
      />
      {fieldState.error && <FieldError errors={[fieldState.error]} />}
    </Field>
  )}
/>`

const defaults = `<NepaliPhoneInput
  value={field.value}
  onValueChange={(phone) => field.onChange(phone ?? null)}
/>`

const api = `import { parseISO } from "date-fns"
import { toDateText } from "@/lib/nepali-date"

<NepaliDatePicker onValueChange={(date, text) => save(text)} />

toDateText(date)       // "2024-04-13", AD, from any Date
parseISO("2024-04-13") // back to a Date, on the right day`

const action = `// app/actions.ts
"use server"

import { z } from "zod"
import { parsePhone } from "@/lib/nepali-phone"

const schema = z.object({
  phone: z.string().transform((text, ctx) => {
    const phone = parsePhone(text)
    if (phone) return phone
    ctx.addIssue({ code: "custom", message: "Enter a valid mobile number." })
    return z.NEVER
  }),
  joinedOn: z.iso.date("Pick the day you joined."), // "2024-04-13", AD
})

export async function save(previous: unknown, form: FormData) {
  const result = schema.safeParse({
    phone: form.get("phone") ?? "",
    joinedOn: form.get("joinedOn"),
  })
  if (!result.success) return { error: result.error.issues[0].message }

  const { phone, joinedOn } = result.data // phone is "+9779841234567"
  // Save them here.
  return { error: null }
}`

const actionForm = `"use client"

import { startTransition, useActionState } from "react"
import { save } from "./actions"

export function JoinForm() {
  const [state, action, pending] = useActionState(save, null)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        startTransition(() => action(form))
      }}
    >
      <Label htmlFor="phone">Mobile number</Label>
      <NepaliPhoneInput id="phone" name="phone" required />
      <Label htmlFor="joinedOn">Joined on</Label>
      <NepaliDatePicker id="joinedOn" name="joinedOn" required />
      {state?.error && <p role="alert">{state.error}</p>}
      <button disabled={pending}>Send</button>
    </form>
  )
}`

const bs = `import { parseBSDate } from "@/lib/nepali-date"

<NepaliDatePicker
  name="date"
  valueCalendar="bs" // sends "2083-01-01"
  defaultValue={parseBSDate(booking.date) ?? undefined}
/>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/forms"
      sections={[
        {
          title: "Plain form",
          content: (
            <>
<Text>Give a field a <code>name</code> and the form receives its value. Dates are sent in AD, or <Link href="#dates-in-bs">in BS</Link> if you ask for it. With <code>required</code>, the browser won&apos;t submit without one.</Text>
<CodeBlock code={plainForm} />
<Text>Resetting the form returns each field to its <code>defaultValue</code>. If you control a field with <code>value</code>, reset your own state. Text that is not finished, such as half a date, is not in that state, so a field that was empty keeps it. Give the field a new <code>key</code> at each reset to clear that too.</Text>
            </>
          ),
        },
        {
          title: "React Hook Form",
          content: (
            <>
<Text>The value is a <code>Date</code>, so a schema like <code>z.date()</code> works as usual. Turn it into text when you send it, or it becomes <Link href="#sending-dates-to-a-server">the day before</Link>.</Text>
<CodeBlock code={form} />
            </>
          ),
        },
        {
          title: "Default values",
          content: (
            <>
<Text>An empty field gives <code>undefined</code>, which React Hook Form replaces with the default value, so a field with one could never be emptied. Store <code>null</code> instead. Every field takes it as empty, and in Zod it is <code>.nullable()</code>.</Text>
<CodeBlock code={defaults} />
            </>
          ),
        },
        {
          title: "Sending dates to a server",
          content: (
            <>
<Text>A picked date is midnight in the user&apos;s time zone. <code>toISOString()</code> converts to UTC, which in Nepal gives the previous day, and so does JSON. Send the text that <code>onValueChange</code> also gives. A form with <code>name</code> sends it by itself. Read it back with <code>parseISO</code>: <code>new Date(&quot;2024-04-13&quot;)</code> is the day before in America.</Text>
<CodeBlock code={api} />
            </>
          ),
        },
        {
          title: "Dates in BS",
          content: (
            <>
<Text>Does your database keep Nepali dates as text? With <code>{'valueCalendar="bs"'}</code>, a form and the text of <code>onValueChange</code> have the BS date, always in the digits 0 to 9. The <code>Date</code> stays what it was, so turn saved text into one with <code>parseBSDate</code>.</Text>
<CodeBlock code={bs} />
<Text>Every field with a date takes it. The <Link href="/docs/html-tags#attributes">HTML tags</Link> take <code>{'value-calendar="bs"'}</code>, and read their <code>value</code> in BS too. Keep the column as text: a <code>DATE</code> column refuses days such as 32 Asar. For a new database, <Link href="/docs/questions">AD is the better choice</Link>.</Text>
            </>
          ),
        },
        {
          title: "Checking values on the server",
          content: (
            <>
<Text>The checks in the browser can be skipped, so check again before you save. The functions of the fields work on a server too. This server action uses Zod 4, which you install yourself.</Text>
<CodeBlock code={action} />
<Text>Save what <code>parsePhone</code> returns and not the text you were sent, so that every number is stored the same way.</Text>
<CodeBlock code={actionForm} />
<Text>With <code>{"<form action={action}>"}</code>, React empties the form after the action, also when there is an error. Sent from <code>onSubmit</code>, everything stays as it was entered.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
