import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { TagNotes } from "@/components/docs/tag-notes"
import { AllTags } from "@/components/docs/tag-sections"
import { SetupIs } from "@/components/site/setup"
import { docsMetadata } from "@/lib/docs"
import { loadScripts } from "@/lib/tag-code"

export const metadata = docsMetadata("/docs/html")

const jest = `// jest.config.js, with babel-jest
transformIgnorePatterns: ["node_modules/(?!.*@himanchal)"]`

const html = `${loadScripts("date-picker", "address-picker")}

<form method="post">
  <label for="date">Date</label>
  <nui-date-picker id="date" name="date" required></nui-date-picker>

  <label for="address">Address</label>
  <nui-address-picker id="address" name="address" required></nui-address-picker>

  <button>Save</button>
</form>`

const phpAddress = `// Ids: ['province' => 4, 'district' => 38, 'municipality' => 414, 'ward' => 6]
$address = json_decode((string) filter_input(INPUT_POST, 'address'), true);`

const address = `<p id="home"></p>

<script type="module">
  import { formatNepaliAddress } from "https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/+esm"

  const address = { province: 4, district: 38, municipality: 414, ward: 6 } // as saved
  document.getElementById("home").textContent = formatNepaliAddress(address)
  // Pokhara Metropolitan City-6, Kaski, Gandaki Province
</script>`

const php = `<?php
$date = (string) filter_input(INPUT_POST, 'date');
$day = DateTime::createFromFormat('!Y-m-d', $date);
$valid = $day && $day->format('Y-m-d') === $date;
?>
${loadScripts("date-picker", "date")}

<form method="post">
  <label for="date">Date</label>
  <nui-date-picker id="date" name="date" value="<?= htmlspecialchars($date) ?>" required></nui-date-picker>
  <button>Save</button>
</form>

<?php if ($valid): ?>
  Saved: <nui-date value="<?= htmlspecialchars($date) ?>" locale="ne"></nui-date>
<?php endif ?>`

export default function Page() {
  return (
    <>
    <SetupIs setup="html" />
    <DocsPage
      href="/docs/html"
      sections={[
        {
          title: "Add a field",
          content: (
            <>
              <Text><Link href="/docs/laravel">Laravel</Link>, <Link href="/docs/vue">Vue</Link> and <Link href="/docs/react">React</Link> have pages of their own. Anywhere else, this is all you need:</Text>
              <CodeBlock lang="html" code={html} />
              <Text>The form sends the date in AD, such as <code>2026-04-14</code>, or in BS with <code>{'value-calendar="bs"'}</code>, and the address as JSON with ids. Tags act as inputs do, with <code>value</code>, <code>required</code>, <code>disabled</code>, labels, reset and the <code>input</code> and <code>change</code> events. For Nepali, add <code>{'locale="ne"'}</code>.</Text>
              <AllTags />
            </>
          ),
        },
        {
          title: "In PHP",
          content: (
            <>
              <CodeBlock lang="php" code={php} />
              <Text>The date is ready for a <code>DATE</code> column. On a page, <code>{"<nui-date>"}</code> shows it in BS. The functions are JavaScript; to convert in PHP itself, use <Link href="/docs/npm#the-data-for-any-language">the calendar as JSON</Link>.</Text>
              <Text>An address is one text for a <code>JSON</code> column. Save it as it came, and give it back as the <code>value</code> of the tag. To read it:</Text>
              <CodeBlock lang="php" code={phpAddress} />
            </>
          ),
        },
        {
          title: "Show an address",
          content: <CodeBlock lang="html" code={address} />,
        },
        {
          title: "In your own tests",
          content: (
            <>
              <Text>The tags also work in Vitest and Jest, with jsdom or happy-dom: they show, take a value, open, and say what is wrong. Jest has to read the package as modules:</Text>
              <CodeBlock code={jest} />
              <Text>jsdom and happy-dom have no forms for tags of one’s own. So read <code>element.value</code> there, not <code>FormData</code>, and test <code>disabled</code>, reset and sending in a real browser, for example with Playwright.</Text>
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
