import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import {
  LeaveRequestDemo,
  OwnListDemo,
  UnknownYearDemo,
} from "@/components/docs/demos/leave-request"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/leave-request")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/leave-request"
      install="nepali-leave-request"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { parseBSDate } from "@/lib/nepali-date"
import { NepaliLeaveRequest } from "@/components/ui/nepali-leave-request"

const policy = {
  weeklyOff: [6], // Saturday
  holidays: true, // The government's list
}

<NepaliLeaveRequest
  policy={policy}
  name="leave"
  defaultValue={{ from: parseBSDate("2083-09-20")!, to: parseBSDate("2083-10-02")! }}
  reason
/>`}>
<LeaveRequestDemo />
</Example>
<Text>The days that are not counted are listed with the reason. A holiday on a Saturday takes away one day, not two.</Text>
            </>
          ),
        },
        {
          title: "The rules are yours",
          content: (
            <>
<Text>Both parts of <code>policy</code> are needed, because there is no right default. Under section 41 of the Labour Act 2074, the public holidays of a workplace are set by the authority that regulates it, or else by the employer. The chapter on leave does not say whether holidays inside a leave count. Ask the employer.</Text>
<CodeBlock code={`// Saturday and Sunday, and no public holidays
{ weeklyOff: [6, 0], holidays: false }

// Every day counts
{ weeklyOff: [], holidays: false }

// With the holidays of a group or a place, and a day of your own
{
  weeklyOff: [6],
  holidays: {
    audience: ["women", "kathmandu-valley"],
    changes: [
      { id: "picnic", name: { en: "Office picnic", ne: "अफिस वनभोज" }, from: "2083-09-17" },
    ],
  },
}`} />
<Text>A holiday that is only for some people is counted as a working day until you name the group in <code>audience</code>. The groups are listed with <Link href="/docs/components/holidays">holidays</Link>.</Text>
            </>
          ),
        },
        {
          title: "When holidays are not known",
          content: (
            <>
<Example code={`<NepaliLeaveRequest
  policy={{ weeklyOff: [6], holidays: true }}
  defaultValue={{ from: parseBSDate("2084-01-01")!, to: parseBSDate("2084-01-07")! }}
/>`}>
<UnknownYearDemo />
</Example>
<Text>The government publishes the holidays of one year at a time, and the list here has 2083 only. For any other year the component says “At most”, and why. In 2083, a holiday whose day has not been announced is named below the number.</Text>
            </>
          ),
        },
        {
          title: "A list of your own",
          content: (
            <>
<Example code={`const policy = {
  weeklyOff: [6],
  holidays: {
    years: {
      2084: [
        { id: "new-year", name: { en: "Nepali New Year", ne: "नव वर्ष" }, from: "2084-01-01" },
        { id: "labour-day", name: { en: "Labour Day", ne: "विश्व मजदुर दिवस" }, from: "2084-01-18" },
        // … all the others of the year
      ],
    },
  },
}

<NepaliLeaveRequest policy={policy} />`}>
<OwnListDemo />
</Example>
<Text>Give the whole list of a BS year under <code>years</code>. It takes the place of the government&apos;s list, and the number is then a sure one, so leave no holiday out. Each needs an <code>id</code> of its own. For several days, add <code>to</code>. A holiday that goes over the new year is written in both years.</Text>
            </>
          ),
        },
        {
          title: "Count again on the server",
          content: (
            <>
<CodeBlock code={`import { countLeaveDays } from "@/lib/nepali-leave"

// In a server action, for a form with <NepaliLeaveRequest name="leave" … />
const employee = await getEmployee() // Who is signed in
const count = countLeaveDays(
  { from: form.get("leave-from"), to: form.get("leave-to") },
  policyOf(employee) // From your records, never from the form
)

if (count.status === "invalid") // Not two days, or in the wrong order
if (count.status === "unknown") // count.atMost, and count.years without a list
if (count.status === "counted") // count.days, which can be 0`} />
<Text>Anyone can change what a browser sends, so take only the days and the reason from the form. The function works without React. It reads AD days such as <code>2026-12-28</code>, as the form sends them, and gives the same count in any time zone.</Text>
<Text>There is no <code>days</code> when the status is <code>unknown</code>, so that an unsure number is not saved by mistake. All but <code>invalid</code> have <code>total</code>, <code>leftOut</code> and <code>undated</code>.</Text>
            </>
          ),
        },
        {
          title: "The reason",
          content: (
            <>
<Text>A reason for leave is private, and often about health. The field is off by default and optional for whoever fills it in. The component keeps the text in the field only: it does not save, log or pass it on. Send the form with <code>POST</code>, so that the reason is not in the address, and check its length on the server.</Text>
            </>
          ),
        },
        {
          title: "What it does not do",
          content: (
            <>
<Text>It counts whole days. If you allow half days, ask for them in a field of your own and subtract. Leave balances, types of leave and approval belong to your app.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliLeaveRequest props" rows={[
            ["policy", "LeavePolicy", "Required. weeklyOff is a list of weekdays, 0 for Sunday. holidays is true, false, or options with audience, changes and years."],
            ["value", "DateRange | null", "The first and the last day, if you control it."],
            ["defaultValue", "DateRange", "The days at the start."],
            ["onValueChange", "(range, count, text?) => void", "Called with the days, what countLeaveDays says about them, and the dates as text, { from, to }."],
            ["name", "string", "Sends the dates name-from and name-to, and name-reason."],
            ["valueCalendar", '"ad" | "bs"', 'The calendar of these dates: "2024-04-27" in AD, which is the default, or "2081-01-15" in BS.'],
            ["required", "boolean", "Stops a form from submitting without days."],
            ["reason", "boolean | TextareaProps", "Adds a field for the reason. At most 500 characters, unless you set maxLength."],
            ["disabled", "boolean", "Turns off all fields."],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["className", "string", "Classes for the whole component."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
