import { DOCS, type DocsEntry } from "@/lib/docs"
import { QUESTIONS } from "@/lib/questions"
import { addCommand, GITHUB_URL, packageCommand, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"
import { SETUPS } from "@/lib/setup-script"
import { codeOf, loadScripts, LOAD_SCRIPT, TAG_SETUPS, VUE_CONFIG } from "@/lib/tag-code"
import { FIELD_ATTRIBUTES, tagsOf } from "@/lib/tags"

import registry from "../../../registry.json"

export const dynamic = "force-static"

const fence = (lang: string, code: string) => `\`\`\`${lang}\n${code}\n\`\`\``
const absolute = (markdown: string) => markdown.replaceAll("](/", `](${SITE_URL}/`)

/** What a page is about, how to get it, and its code for each framework. */
function entry(page: DocsEntry) {
  const url = SITE_URL + page.href
  const items = registry.items.filter(({ docs }) => docs.split(/\s/).includes(url))
  const tags = page.tag ? tagsOf(page.tag) : []
  return [
    `### ${page.fullTitle ?? page.title}`,
    `${page.description}\n${url}`,
    ...(items.length > 0
      ? [`React with shadcn/ui:\n\n${fence("bash", items.map(({ name }) => addCommand(name)).join("\n"))}`]
      : []),
    ...tags.map(({ name, value, about }) => `\`<${name}>\`: ${about} Its value or data: \`${value}\``),
    ...(tags.length > 0
      ? TAG_SETUPS.flatMap((setup) =>
          codeOf(tags, setup).map(({ file, lang, code }) => `${SETUPS[setup]}${SETUPS[setup].includes(file) ? "" : `, ${file}`}:\n\n${fence(lang, code)}`)
        )
      : []),
  ].join("\n\n")
}

/** The docs in one file, for assistants that write code. */
export function GET() {
  const text = [
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    `Source: ${GITHUB_URL}`,
    "## Set up the HTML tags",
    `Laravel, HTML or PHP, in the head of the page. Each tag has a script with its name, without \`nui-\`:\n\n${fence("html", loadScripts("date-picker"))}`,
    `Or all tags at once, about 260 KB gzipped:\n\n${fence("html", LOAD_SCRIPT)}`,
    `Vue, or React without shadcn/ui:\n\n${fence("bash", packageCommand())}`,
    `Vue also needs this:\n\n${fence("js", VUE_CONFIG)}`,
    `Every field takes:\n\n${FIELD_ATTRIBUTES.map(([name, type, about]) => `- ${name} (${type}): ${about}`).join("\n")}`,
    "## Common questions",
    ...QUESTIONS.flatMap(({ question, answer, code }) => [
      `### ${question}`,
      absolute(answer),
      ...(code ? [fence(code.lang, code.text)] : []),
    ]),
    ...DOCS.flatMap(({ title, pages }) => [`## ${title}`, ...pages.map(entry)]),
  ].join("\n\n")
  return new Response(`${text}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
