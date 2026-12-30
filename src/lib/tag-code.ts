import type { Setup } from "@/lib/setup-script"
import { FIELD_TAGS, tagModule, type Tag } from "@/lib/tags"

/** The setups that use the HTML tags. */
export type TagSetup = Exclude<Setup, "react">
export const TAG_SETUPS = ["laravel", "vue", "html", "plain"] as const satisfies TagSetup[]

export interface Code {
  lang: "html" | "tsx" | "php"
  /** Where it goes. */
  file: string
  code: string
}

const script = (file: string) =>
  `<script type="module" src="https://cdn.jsdelivr.net/npm/@himanchal/nepali-ui@0.2/elements/${file}.js"></script>`

/** Loads only the tags named, which is lighter than all of them. */
export const loadScripts = (...names: string[]) =>
  names.map((name) => script(name.replace("nui-", ""))).join("\n")

/** Loads every tag. */
export const LOAD_SCRIPT = script("index")

export const VUE_CONFIG = `// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("nui-") } } })`

const isField = (tag: Tag) => FIELD_TAGS.includes(tag)
const isFile = ({ name }: Tag) => name === "nui-photo-input"
const isJSON = (text: string) => /^[[{]/.test(text)
const camel = (name: string) => name.replace(/-(\w)/g, (_, letter) => letter.toUpperCase())
const capital = (name: string) => name[0].toUpperCase() + name.slice(1)
const indent = (text: string, by: string) => text.replace(/^(?=.)/gm, by)

/** The attributes of an example, in their order. */
const attributesOf = ({ example }: Tag) =>
  [...example.slice(0, example.lastIndexOf("></")).matchAll(/\s([\w-]+)(?:="([^"]*)"|='([^']*)')?/g)].map(
    ([, key, double, single]) => ({ key, text: double ?? single })
  )

/** What the data of a tag is called in a script. */
const dataName = (tag: Tag, key: string) =>
  ({ "nui-relative-time": "date", "nui-date": "date", "nui-amount": "amount", "nui-countdown": "date" })[
    tag.name
  ] ?? camel(key)

function php(value: unknown): string {
  if (typeof value === "string") return `'${value.replace(/['\\]/g, "\\$&")}'`
  if (value === null || typeof value !== "object") return String(value)
  const items = Array.isArray(value)
    ? value.map(php)
    : Object.entries(value).map(([key, item]) => `${php(key)} => ${php(item)}`)
  const line = `[${items.join(", ")}]`
  return line.length < 72 ? line : `[\n${indent(items.join(",\n"), "    ")},\n]`
}

/** Data as people write it: names without quotes, and a line for each item of a long list. */
function js(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  const list = Array.isArray(value)
  const items = list
    ? value.map(js)
    : Object.entries(value).map(([key, item]) => `${/^[A-Za-z_]\w*$/.test(key) ? key : JSON.stringify(key)}: ${js(item)}`)
  const line = list ? `[${items.join(", ")}]` : `{ ${items.join(", ")} }`
  if (line.length < 72) return line
  return `${list ? "[" : "{"}\n${indent(items.join(",\n"), "  ")},\n${list ? "]" : "}"}`
}

const attribute = ({ key, text }: { key: string; text?: string }) =>
  text === undefined ? key : `${key}="${text}"`

function laravel(tags: Tag[]): Code[] {
  const data: string[] = []
  const lines = tags.map((tag) => {
    const attributes = attributesOf(tag).flatMap(({ key, text }) => {
      if (text !== undefined && isJSON(text)) {
        data.push(`$${camel(key)} = ${php(JSON.parse(text))};`)
        return `${key}='@json($${camel(key)})'`
      }
      if (isField(tag) && key === "name")
        return isFile(tag) ? `name="${text}"` : [`name="${text}"`, `value="{{ old('${text}') }}"`]
      if (!isField(tag) && ["value", "until", "name"].includes(key))
        return `${key}="{{ $${dataName(tag, key)} }}"`
      return attribute({ key, text })
    })
    return `<${[tag.name, ...attributes].join(" ")}></${tag.name}>`
  })
  return [
    { lang: "html", file: "Blade", code: lines.join("\n") },
    ...(data.length > 0
      ? [{ lang: "php" as const, file: "Controller", code: data.join("\n") }]
      : []),
  ]
}

function vue(tags: Tag[]): Code[] {
  const script: string[] = []
  const lines = tags.map((tag) => {
    const attributes = attributesOf(tag).flatMap(({ key, text }) => {
      if (text !== undefined && isJSON(text)) {
        script.push(`const ${camel(key)} = ${js(JSON.parse(text))}`)
        return `:${key}="${camel(key)}"`
      }
      if (!isField(tag) || key !== "name") return attribute({ key, text })
      const name = camel(text!)
      if (isFile(tag)) {
        script.push(`const ${name} = ref(null) // a file`)
        return `@change="${name} = $event.target.files[0]"`
      }
      script.push(`const ${name} = ref("")`)
      return `v-model="${name}"`
    })
    return `<${[tag.name, ...attributes].join(" ")} />`
  })
  if (tags.some(isField)) script.unshift(`import { ref } from "vue"\n`)
  const head = script.length > 0 ? `<script setup>\n${script.join("\n")}\n</script>\n\n` : ""
  return [
    { lang: "html", file: "Vue", code: `${head}<template>\n${indent(lines.join("\n"), "  ")}\n</template>` },
  ]
}

function plain(tags: Tag[]): Code[] {
  const data: string[] = []
  const state: string[] = []
  const lines = tags.map((tag) => {
    const attributes = attributesOf(tag).flatMap(({ key, text }) => {
      if (text !== undefined && isJSON(text)) {
        data.push(`const ${camel(key)} = ${js(JSON.parse(text))}`)
        return `${key}={${camel(key)}}`
      }
      if (!isField(tag) || key !== "name") return attribute({ key, text })
      const name = camel(text!)
      const set = `set${capital(name)}`
      if (isFile(tag)) {
        state.push(`const [${name}, ${set}] = React.useState()`)
        return `onChange={(event) => ${set}(event.currentTarget.files[0])}`
      }
      state.push(`const [${name}, ${set}] = React.useState("")`)
      return [`value={${name}}`, `onChange={(event) => ${set}(event.currentTarget.value)}`]
    })
    const line = `<${[tag.name, ...attributes].join(" ")} />`
    return line.length < 72 ? line : `<${tag.name}\n${indent(attributes.join("\n"), "  ")}\n/>`
  })
  const jsx = lines.length > 1 ? `<>\n${indent(lines.join("\n"), "  ")}\n</>` : lines[0]
  const code = [
    [
      ...(state.length > 0 ? [`"use client"\n\nimport * as React from "react"`] : []),
      ...tags.map(({ name }) => `import "${tagModule(name)}"`),
    ].join("\n"),
    ...(data.length > 0 ? [data.join("\n")] : []),
    `export function Example() {\n${indent(
      [...state, jsx.includes("\n") ? `return (\n${indent(jsx, "  ")}\n)` : `return ${jsx}`].join("\n"),
      "  "
    )}\n}`,
  ]
  return [{ lang: "tsx", file: "React", code: code.join("\n\n") }]
}

/** The tags as they are written in a setup, ready to paste. */
export function codeOf(tags: Tag[], setup: TagSetup): Code[] {
  if (setup === "laravel") return laravel(tags)
  if (setup === "vue") return vue(tags)
  if (setup === "plain") return plain(tags)
  return [{ lang: "html", file: "HTML", code: tags.map(({ example }) => example).join("\n") }]
}

/** How Laravel checks what a field sends, where a plain text says too little. */
const RULES: Record<string, string> = {
  "nui-date-picker": "date_format:Y-m-d",
  "nui-date-input": "date_format:Y-m-d",
  "nui-wheel-picker": "date_format:Y-m-d",
  "nui-time-input": "date_format:H:i",
  "nui-amount-input": "numeric",
  "nui-land-area-input": "numeric",
  "nui-national-id-input": "digits:10",
  "nui-code-input": "digits:6",
  "nui-photo-input": "image",
}

/** What reads the fields on the server. Nothing for tags that only show something. */
export function saveOf(tags: Tag[], setup: TagSetup): Code | undefined {
  const fields = tags.filter(isField).map((tag) => {
    const attributes = attributesOf(tag)
    return {
      tag,
      name: attributes.find(({ key }) => key === "name")!.text!,
      required: attributes.some(({ key }) => key === "required"),
    }
  })
  if (fields.length === 0) return
  if (setup === "laravel") {
    const rules = fields.map(
      ({ tag, name, required }) =>
        `    '${name}' => '${required ? "required" : "nullable"}|${RULES[tag.name] ?? (isJSON(tag.value) ? "json" : "string")}',`
    )
    return { lang: "php", file: "Controller", code: `$data = $request->validate([\n${rules.join("\n")}\n]);` }
  }
  if (setup === "html") {
    const lines = fields.map(({ tag, name }) => {
      const variable = `$${camel(name)}`
      if (isFile(tag)) return `${variable} = $_FILES['${name}'] ?? null; // the form needs enctype="multipart/form-data"`
      const text = `(string) filter_input(INPUT_POST, '${name}')`
      return isJSON(tag.value) ? `${variable} = json_decode(${text}, true);` : `${variable} = ${text}; // ${tag.value}`
    })
    return { lang: "php", file: "PHP", code: lines.join("\n") }
  }
}
