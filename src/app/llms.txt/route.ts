import { DOCS } from "@/lib/docs"
import {
  addCommand,
  packageCommand,
  GITHUB_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site"

export const dynamic = "force-static"

/** A plain list of the pages for coding assistants, after llmstxt.org. */
export function GET() {
  const groups = DOCS.map(
    ({ title, pages }) =>
      `## ${title}\n\n${pages
        .map((page) => `- [${page.fullTitle ?? page.title}](${SITE_URL}${page.href}): ${page.description}`)
        .join("\n")}`
  )
  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

React with shadcn/ui: each item is copied into a project with the shadcn CLI:

    ${addCommand("nepali-date-picker")}

Laravel, Vue, PHP, plain HTML, or React without shadcn/ui: the same fields are HTML tags such as \`<nui-date-picker name="date">\`, in the npm package, which also has all functions:

    ${packageCommand()}

Date components take and give an ordinary JavaScript Date at local midnight. Months of BS dates count from 0. Set \`locale="ne"\` for Nepali words and digits. The source and every item are on [GitHub](${GITHUB_URL}).

All of it in one file, with the code of every field for each framework: ${SITE_URL}/llms-full.txt

${groups.join("\n\n")}
`
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
