import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/html")

const html = `<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/index.js"></script>

<form method="post">
  <label for="date">Date</label>
  <nui-date-picker id="date" name="date" required></nui-date-picker>
  <button>Save</button>
</form>`

const php = `<?php
$date = (string) filter_input(INPUT_POST, 'date');
$day = DateTime::createFromFormat('!Y-m-d', $date);
$valid = $day && $day->format('Y-m-d') === $date;
?>
<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/index.js"></script>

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
    <DocsPage
      href="/docs/html"
      sections={[
        {
          title: "Add a field",
          content: (
            <>
              <Text><Link href="/docs/laravel">Laravel</Link>, <Link href="/docs/vue">Vue</Link> and <Link href="/docs/react">React</Link> have pages of their own. Anywhere else, this is all you need:</Text>
              <CodeBlock lang="html" code={html} />
              <Text>The form sends the date as AD text, such as <code>2026-04-14</code>. Tags act as inputs do, with <code>value</code>, <code>required</code>, <code>disabled</code>, labels, reset and the <code>input</code> and <code>change</code> events. For Nepali, add <code>{'locale="ne"'}</code>.</Text>
              <Text>To load less, take one tag at a time: <code>elements/date-picker.js</code> in place of <code>elements/index.js</code>.</Text>
              <Text>See <Link href="/docs/html-tags">all tags</Link>, or open a <Link href="/docs/components">component</Link> and choose “HTML”.</Text>
            </>
          ),
        },
        {
          title: "In PHP",
          content: (
            <>
              <CodeBlock lang="php" code={php} />
              <Text>The date is ready for a <code>DATE</code> column. PHP itself can’t convert it to BS, as the functions are JavaScript. On a page, <code>{"<nui-date>"}</code> does that.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
