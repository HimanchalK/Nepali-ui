import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { PropsTable, Text } from "@/components/docs/page"
import { WithNepali } from "@/components/site/with-nepali"
import { InstallCommand } from "@/components/site/install-command"
import { GUIDES, SETUPS } from "@/lib/setup-script"
import { codeOf, LOAD_SCRIPT, loadScripts, saveOf, TAG_SETUPS, VUE_CONFIG, type Code } from "@/lib/tag-code"
import { FIELD_ATTRIBUTES, tagModule, type Tag } from "@/lib/tags"

function Snippet({ file, lang, code }: Code) {
  return (
    <figure>
      <figcaption className="px-4 pt-3 text-sm text-muted-foreground">{file}</figcaption>
      <CodeBlock lang={lang} code={code} className="rounded-none border-0 bg-transparent" />
    </figure>
  )
}

/** The code of an example, once for each setup that uses the tags. */
export function TagSnippets({ tags }: { tags: Tag[] }) {
  return TAG_SETUPS.map((setup) => (
    <div key={setup} data-for={setup} className="divide-y">
      {codeOf(tags, setup).map((code) => (
        <Snippet key={code.file} {...code} />
      ))}
    </div>
  ))
}

function GuideText({ setup }: { setup: (typeof TAG_SETUPS)[number] }) {
  return (
    <Text>
      Step by step in the <Link href={GUIDES[setup]}>guide for {SETUPS[setup]}</Link>.
    </Text>
  )
}

/** The script for those who use many tags. */
export function AllTags() {
  return (
    <>
      <Text>
        Each tag has a script of its own. If you use many, this one loads them all, about 260 KB
        gzipped (<Link href="/docs/versions#size">sizes</Link>):
      </Text>
      <CodeBlock lang="html" code={LOAD_SCRIPT} />
    </>
  )
}

/** What a project needs once, before its first tag. */
export function TagInstall({ tags }: { tags: Tag[] }) {
  return (
    <>
      {(["laravel", "html"] as const).map((setup) => (
        <div key={setup} data-for={setup} className="space-y-4">
          <Text>
            {setup === "laravel"
              ? "Put this in the head of your layout:"
              : "Put this in the head of the page:"}
          </Text>
          <CodeBlock lang="html" code={loadScripts(...tags.map(({ name }) => name))} />
          <AllTags />
          <GuideText setup={setup} />
        </div>
      ))}
      <div data-for="vue" className="space-y-4">
        <InstallCommand />
        <Text>Once in your project:</Text>
        <CodeBlock code={VUE_CONFIG} />
        <CodeBlock
          code={`// main.js, before your app\n${tags.map(({ name }) => `import "${tagModule(name)}"`).join("\n")}`}
        />
        <GuideText setup="vue" />
      </div>
      <div data-for="plain" className="space-y-4">
        <InstallCommand />
        <GuideText setup="plain" />
      </div>
    </>
  )
}

/** How the server reads what the fields send. */
export function TagSave({ tags }: { tags: Tag[] }) {
  return (["laravel", "html"] as const).map((setup) => {
    const { lang, code } = saveOf(tags, setup)!
    return (
      <div key={setup} data-for={setup} className="space-y-4">
        <CodeBlock lang={lang} code={code} />
        {setup === "laravel" && code.includes("json") && (
          <Text>
            <code>json</code> doesn’t check what is inside. The guide shows{" "}
            <Link href="/docs/laravel#save">how to store it</Link>.
          </Text>
        )}
      </div>
    )
  })
}

/** What the fields hold and take, which is the same for all who use the tags. */
export function TagOptions({ tags }: { tags: Tag[] }) {
  return (
    <>
      <PropsTable
        label="What the fields hold"
        headings={["Tag", "Value", "What it is"]}
        rows={tags.map(({ name, value, about }) => [name, value, <WithNepali key={name}>{about}</WithNepali>])}
      />
      <PropsTable
        label="Attributes of the fields"
        headings={["Attribute", "Value", "What it does"]}
        rows={FIELD_ATTRIBUTES}
      />
      {tags.some(({ name }) => /date-|wheel|fiscal|citizenship/.test(name)) && (
        <Text>
          The date is in AD. With <code>{'value-calendar="bs"'}</code> the tag reads and sends it in
          BS, such as <code>2083-01-01</code>.
        </Text>
      )}
      {tags.some(({ name }) => /date-(range-)?picker|date-input|date-filter|wheel/.test(name)) && (
        <Text>The tag can’t limit which dates are picked. Check them on the server.</Text>
      )}
    </>
  )
}
