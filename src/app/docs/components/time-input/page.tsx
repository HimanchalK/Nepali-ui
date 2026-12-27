import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { Clock24Demo, OfficeHoursDemo, TimeDemo } from "@/components/docs/demos/time-input"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import { DAY_PARTS } from "@/registry/nepali/lib/nepali-time"

export const metadata = docsMetadata("/docs/components/time-input")

const at = (hour: number) => `${String(hour % 24).padStart(2, "0")}:00`
const until = (hour: number) => `${String((hour + 23) % 24).padStart(2, "0")}:59`

/** Hours outside the standard that people use each word for. */
const SPOKEN = {
  morning: "३:००",
  afternoon: "११:००",
  evening: "८:००",
  "late-evening": "६:००",
  night: "८:००",
}

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/time-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliTimeInput } from "@/components/ui/nepali-time-input"

const [time, setTime] = React.useState<string>() // "19:30"

<Label htmlFor="time">Time</Label>
<NepaliTimeInput
  id="time"
  value={time}
  onValueChange={setTime}
/>`}>
<TimeDemo />
</Example>
<Text>Type a time or choose one from the list. It reads “7 pm”, “19:30”, “10.30 am”, “साँझ ६ बजे” and “बेलुका ७:३०”, in both languages.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-time-input" />
            </>
          ),
        },
        {
          title: "A time without a word",
          content: (
            <>
<Text>“७:००” may be the morning or the evening. The field does not guess: the list offers बिहान ७:०० and बेलुकी ७:००. If you leave the field without choosing, it keeps your text, asks which of the two you mean, and has no value until you answer. A form does not submit before that.</Text>
<Text>Where only one of the two is possible, the field takes it. That is so for 19:00 and 0:30, with a clock of 24 hours, and when <code>min</code> and <code>max</code> rule the other one out.</Text>
            </>
          ),
        },
        {
          title: "The words",
          content: (
            <>
<PropsTable
  label="Which hours each word covers"
  headings={["Shown", "24 hours", "Also read when typed"]}
  rows={DAY_PARTS.map(({ part, ne, hours, reads }) => [
    ne,
    `${at(hours[0])} to ${until(hours[1])}`,
    <span key={part}>
      {at(reads[0])} to {until(reads[1])}, such as {ne} {SPOKEN[part]}
    </span>,
  ])}
/>
<Text>People use the words more freely than the standard does. बिहान ३:०० is 03:00, which the standard counts as night, so the field takes it and shows रात ३:००. A word that cannot go with the hour, such as बिहान १९:०० or बिहान १२:३०, is not a time.</Text>
<Text>Noon is दिउँसो १२:०० and midnight is रात १२:००. The spellings बेलुका, राति, विहान, मध्यान्ह and मध्यरात are read too. Where the hours come from, and why the afternoon is दिउँसो, is under <Link href="/docs/sources#times">sources</Link>.</Text>
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Office hours</Heading>
<Example code={`<NepaliTimeInput
  min="10:00"
  max="17:00"
  step={15}
/>`}>
<OfficeHoursDemo />
</Example>
<Text>The step is only for the list. A time between two of them, such as 10:20, can be typed.</Text>
<Heading>24 hours</Heading>
<Example code={`<NepaliTimeInput
  clock={24}
  defaultValue="19:30"
/>`}>
<Clock24Demo />
</Example>
            </>
          ),
        },
        {
          title: "Keys",
          content: (
            <>
<PropsTable label="What each key does" headings={["Key", "When", "What it does"]} rows={[
            ["↑ ↓", "any time", "Opens the list, and moves in it."],
            ["Enter", "a time is marked", "Takes that time."],
            ["Escape", "the list is open", "Closes it."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>placeholder</code>, <code>disabled</code>, <code>className</code> and the <code>aria</code> props of a field.</Text>
<PropsTable label="NepaliTimeInput props" rows={[
            ["value, defaultValue", "string", "The time on a clock of 24 hours, such as “19:30”. Seconds are left out. Pass undefined as the value for no time."],
            ["onValueChange", "(value: string | undefined) => void", "Called as soon as the text is one clear time, and with undefined if the field is left without one."],
            ["min, max", "string", "First and last time. A last time before the first is on the next day."],
            ["step", "number", "Minutes between the times in the list. 30 by default."],
            ["clock", "12 | 24", "12 hours with a word, by default, or 24 hours without one."],
            ["name", "string", "Sends the same “19:30” in a form."],
            ["required", "boolean", "Stops a form from submitting without a time."],
            ["locale", '"en" | "ne"', "Language of the digits and words. Defaults to English."],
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
  findNepaliTimes,
  formatNepaliTime,
  getDayPart,
  parseNepaliTime,
} from "@/lib/nepali-time"

formatNepaliTime("19:30")                       // "7:30 PM"
formatNepaliTime("19:30", "ne")                 // "बेलुकी ७:३०"
formatNepaliTime("19:30", "ne", { clock: 24 })  // "१९:३०"

parseNepaliTime("साँझ ६ बजे")             // "18:00"
parseNepaliTime("7 pm")                  // "19:00"
parseNepaliTime("७:००")                  // null, as it may be two times
parseNepaliTime("७:००", { clock: 24 })   // "07:00"
findNepaliTimes("७:००")                  // ["07:00", "19:00"]

getDayPart(19) // "late-evening"`} />
            </>
          ),
        },
      ]}
    />
  )
}
