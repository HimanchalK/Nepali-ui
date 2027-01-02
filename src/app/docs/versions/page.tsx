import Link from "next/link"

import { DocsPage, PropsTable, Text } from "@/components/docs/page"
import { docsMetadata } from "@/lib/docs"
import { AUTHOR, GITHUB_URL, NPM_URL } from "@/lib/site"

import { version } from "../../../../package.json"

export const metadata = docsMetadata("/docs/versions")

export default function Page() {
  return (
    <DocsPage
      href="/docs/versions"
      sections={[
        {
          title: "Version and updates",
          content: (
            <>
              <Text>This is version {version}. The <a href={`${GITHUB_URL}/blob/main/CHANGELOG.md`}>changelog</a> lists every fix, and anything you have to change.</Text>
              <PropsTable
                label="How updates reach you"
                headings={["You use", "To update", "Good to know"]}
                rows={[
                  ["shadcn/ui: dates, holidays and rules", "npm update @himanchal/nepali-ui", "They come from npm, so no file of yours changes. Items you added before 0.2.2 have a copy inside: add them once more."],
                  ["shadcn/ui: a component", "add the item again", "Your copy never changes by itself. Commit first, then put your own changes back."],
                  ["npm", "npm update @himanchal/nepali-ui", "Within 0.2 there are fixes and small additions, and nothing you use is taken away. Read the changelog before you go to 0.3."],
                  ["The script", "nothing", "@0.2 in the address gets fixes by itself, within about a week. Write @0.2.3 to stay on one version."],
                ]}
              />
              <Text>The calendar and the public holidays of a BS year are published shortly before it starts, and come as an update. A project gets it only when someone runs it. A tool such as Dependabot can do that for you.</Text>
            </>
          ),
        },
        {
          title: "Browsers",
          content: (
            <>
              <Text>The HTML tags need Chrome 112, Firefox 113 or Safari 16.5, or newer, and were tested in Chrome, Firefox and Safari’s engine. The React components need Tailwind CSS 4, which needs Chrome 111, Firefox 128 or Safari 16.4.</Text>
              <Text>Something wrong in Safari or on your phone? Please <a href={`${GITHUB_URL}/issues`}>report it</a>.</Text>
            </>
          ),
        },
        {
          title: "Accessibility",
          content: (
            <Text>The fields work with a keyboard, take a label, and mark a wrong value for screen readers. Automatic tests check this. It has not been tried with people who use a screen reader, and their reports are very welcome.</Text>
          ),
        },
        {
          title: "Size",
          content: (
            <>
              <Text>What a page loads, gzipped:</Text>
              <PropsTable
                label="Size, gzipped"
                headings={["What", "Size", "With"]}
                rows={[
                  ["Phone tag", "42 KB", "All it needs, as the page has no React."],
                  ["Address tag", "64 KB", "The list of all local levels."],
                  ["Light date field", "8 KB", "The same file as a tag and in React."],
                  ["Date picker tag", "98 KB", "The calendar, and every BS month."],
                  ["All tags", "260 KB", "What they share is loaded once."],
                  ["Converting a date", "7 KB", "The function alone, from npm."],
                ]}
              />
              <Text>The React components share what your project already has, so your own build shows their size best.</Text>
            </>
          ),
        },
        {
          title: "Who makes it",
          content: (
            <>
              <Text>Nepali UI is made and maintained by <a href={AUTHOR.url}>{AUTHOR.name}</a>. The code is on <a href={GITHUB_URL}>GitHub</a> and <a href={NPM_URL}>npm</a> under the MIT license, also for commercial work. Where the dates, places and tax rules come from is under <Link href="/docs/sources">sources</Link>.</Text>
              <Text>Questions, ideas and mistakes: <a href={`${GITHUB_URL}/issues`}>open an issue</a>.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
