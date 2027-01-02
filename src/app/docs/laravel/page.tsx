import { InstallCommand } from "@/components/site/install-command"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { TagNotes } from "@/components/docs/tag-notes"
import { AllTags } from "@/components/docs/tag-sections"
import { SetupIs } from "@/components/site/setup"
import { docsMetadata } from "@/lib/docs"
import { loadScripts } from "@/lib/tag-code"

export const metadata = docsMetadata("/docs/laravel")

const fields = `<nui-date-picker name="date" value="{{ old('date', $booking->date) }}" required></nui-date-picker>
<nui-address-picker name="address" value="{{ old('address', json_encode($booking->address)) }}" required></nui-address-picker>`

const model = `// The migration
$table->date('date');
$table->json('address');

// The model
protected $casts = ['address' => 'array'];`

const rules = `$data = $request->validate([
    'date' => 'required|date_format:Y-m-d',
    'address' => 'required|json',
]);

// From text to an array, or the cast would encode it twice.
$data['address'] = json_decode($data['address'], true);

Booking::create($data);`

const showAddress = `<p data-address="{{ json_encode($booking->address) }}"></p>

<script type="module">
  import { formatNepaliAddress } from "https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/+esm"

  for (const element of document.querySelectorAll("[data-address]"))
    element.textContent = formatNepaliAddress(JSON.parse(element.dataset.address || "null") ?? {})
  // Pokhara Metropolitan City-6, Kaski, Gandaki Province
</script>`

const show = `<nui-date value="{{ $booking->date }}" locale="ne"></nui-date>
<nui-event-calendar events='@json($events)'></nui-event-calendar>`

export default function Page() {
  return (
    <>
    <SetupIs setup="laravel" />
    <DocsPage
      href="/docs/laravel"
      sections={[
        {
          title: "Load the tags",
          content: (
            <>
              <Text>Put this in the head of your layout, for a date and an address:</Text>
              <CodeBlock lang="html" code={loadScripts("date-picker", "address-picker")} />
              <AllTags />
              <Text>With Vite you can install the package instead, and write <code>{'import "@himanchal/nepali-ui/elements"'}</code> in <code>resources/js/app.js</code>.</Text>
              <InstallCommand />
            </>
          ),
        },
        {
          title: "Add fields",
          content: (
            <>
              <Text>Use them in Blade as you use an input. Old input comes back after a failed check.</Text>
              <CodeBlock lang="html" code={fields} />
            </>
          ),
        },
        {
          title: "Save",
          content: (
            <>
              <Text>A date arrives in AD, <code>2026-04-14</code>. An address arrives as JSON with ids, <code>{'{"province":4,"district":38,"municipality":414,"ward":6}'}</code>.</Text>
              <CodeBlock lang="php" code={model} />
              <CodeBlock lang="php" code={rules} />
              <Text><code>json</code> doesn’t check the ids inside. With <code>required</code> on the tag, the browser asks for all four.</Text>
              <Text>Does your table keep Nepali dates as text? Add <code>{'value-calendar="bs"'}</code> to the tag: it then reads and sends <code>2083-01-01</code>, and <code>{"<nui-date>"}</code> takes it too. Check the text with <code>{'regex:/^\\d{4}-\\d\\d-\\d\\d$/'}</code>, as <code>date_format</code> refuses days such as 32 Asar.</Text>
            </>
          ),
        },
        {
          title: "Show saved data",
          content: (
            <>
              <CodeBlock lang="html" code={show} />
              <Text>These two need <code>elements/date.js</code> and <code>elements/event-calendar.js</code>, unless you load all tags.</Text>
              <Text>An address as text, in English, or in Nepali with <code>{'formatNepaliAddress(address, "ne")'}</code>:</Text>
              <CodeBlock lang="html" code={showAddress} />
              <Text>Each event needs <code>title</code> and <code>from</code>, and can have <code>to</code>, <code>description</code>, <code>holiday</code> and <code>href</code>. Put only what may be seen on the page in the list.</Text>
            </>
          ),
        },
        {
          title: "Good to know",
          content: <TagNotes />,
        },
      ]}
    />
    </>
  )
}
