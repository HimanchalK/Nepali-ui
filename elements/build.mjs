// Writes build/elements: a module for each tag in tags/, index.js with all of them,
// and what they share (Preact, the CSS, the form field) in files of its own. A tag
// with CSS of its own (tags/date-field.css) is light: one file that shares nothing,
// so that a page loads no more than it needs.
import { existsSync } from "node:fs"
import { readFile, readdir, realpath, rm, writeFile } from "node:fs/promises"
import { gzipSync } from "node:zlib"
import { fileURLToPath } from "node:url"
import path from "node:path"
import tailwind from "@tailwindcss/postcss"
import * as esbuild from "esbuild"
import postcss from "postcss"

const here = path.dirname(fileURLToPath(import.meta.url))
const radix = await realpath(path.join(here, "../node_modules/radix-ui"))
const out = path.join(here, "../build/elements")
const theme = path.join(here, "../src/app/globals.css")

const tags = (await readdir(path.join(here, "tags"))).filter((file) => file.endsWith(".tsx"))
  .map((file) => file.replace(".tsx", ""))
await rm(out, { recursive: true, force: true })
const isLight = (tag) => existsSync(path.join(here, `tags/${tag}.css`))

const bundle = (css, options) =>
  esbuild.build({
    absWorkingDir: here,
    entryPoints: ["index", ...tags.filter((tag) => !isLight(tag)).map((tag) => `tags/${tag}`)].map((file) => ({
      in: file === "index" ? "all-tags" : `${file}.tsx`,
      out: path.basename(file),
    })),
    outdir: out,
    bundle: true,
    splitting: true,
    minify: true,
    format: "esm",
    chunkNames: "shared-[hash]",
    jsx: "automatic",
    tsconfig: "../tsconfig.json",
    alias: {
      react: "preact/compat",
      "react-dom": "preact/compat",
      "react/jsx-runtime": "preact/jsx-runtime",
    },
    define: { "process.env.NODE_ENV": '"production"', __CSS__: JSON.stringify(css) },
    plugins: [
      {
        name: "all-tags",
        setup: ({ onResolve, onLoad }) => {
          onResolve({ filter: /^all-tags$/ }, () => ({ path: "all-tags", namespace: "all-tags" }))
          onResolve({ filter: /^\.\/[\w-]+\.js$/, namespace: "all-tags" }, ({ path }) => ({ path, external: true }))
          onLoad({ filter: /.*/, namespace: "all-tags" }, () => ({
            contents: tags.map((tag) => `import "${isLight(tag) ? `./${tag}.js` : `./tags/${tag}`}"`).join("\n"),
            resolveDir: here,
          }))
        },
      },
      {
        // Its index brings every part along, so a text field would load the popups too.
        name: "radix-parts",
        setup: ({ onLoad, onResolve, resolve }) => {
          onLoad({ filter: /src\/components\/ui\/\w[\w-]*\.tsx$|elements\/popover\.tsx$/ }, async ({ path: file }) => ({
            loader: "tsx",
            contents: (await readFile(file, "utf8")).replace(
              /import \{ (\w+)(?: as (\w+))? \} from "radix-ui"/g,
              (_, part, name = part) =>
                `import * as ${name} from "@radix-ui/react${part.replace(/[A-Z]/g, (letter) => "-" + letter.toLowerCase())}"`
            ),
          }))
          onResolve({ filter: /^@radix-ui\/react-/ }, ({ path: name, kind, pluginData }) =>
            pluginData === "found" ? undefined : resolve(name, { kind, resolveDir: radix, pluginData: "found" })
          )
        },
      },
      {
        name: "shadow-popover",
        setup: ({ onResolve }) =>
          onResolve({ filter: /^@\/components\/ui\/popover$/ }, () => ({
            path: path.join(here, "popover.tsx"),
          })),
      },
    ],
    logLevel: "error",
    ...options,
  })

// Tailwind reads the classes of the files that end up in the bundle, and no others.
const { metafile } = await bundle("", { metafile: true, write: false })
const sources = Object.keys(metafile.inputs)
  .filter((file) => !file.includes("node_modules") && !file.startsWith("all-tags"))
  .map((file) => `@source "${path.resolve(here, file)}";`)

// The library's theme, up to where dark mode and the website's own styles begin.
const [tokens, rest] = (await readFile(theme, "utf8")).split("/* The same sky in the evening. */")
if (!rest) throw new Error("globals.css changed: the theme's end was not found")

const input = `
${tokens.replace('@import "tailwindcss";', '@import "tailwindcss" source(none);').replace(":root {", ":host {")}
${sources.join("\n")}
@layer base {
  :host {
    all: initial;
    visibility: inherit;
    display: block;
    /* What is passed on to the inside. A page's own "* { ... }" would win without
       !important. */
    color: var(--foreground) !important;
    font: 16px/1.5 system-ui, "Noto Sans Devanagari", sans-serif !important;
    letter-spacing: normal !important;
    word-spacing: normal !important;
    text-align: start !important;
    text-indent: 0 !important;
    text-transform: none !important;
    text-shadow: none !important;
    white-space: normal !important;
  }
  :host(nui-date-picker), :host(nui-avatar) { display: inline-block; }
  :host([hidden]) { display: none; }
  /* Where the browser's message shows: below the buttons, not over the first. */
  :host(nui-date-filter) { position: relative; }
  :host(nui-date-filter) input.sr-only { bottom: 0; }
  * { @apply border-border outline-ring/50; }
  [data-slot="popover-trigger"] { border-color: var(--input); }
}
`
const built = await postcss([tailwind({ base: here })]).process(input, { from: theme })

// A shadow root ignores @property, so borders and shadows would vanish. Tailwind
// has a fallback for old browsers; switch it on for all of them.
const fallback = /@layer properties\s*\{\s*@supports[^{]+\{/
if (!fallback.test(built.css)) throw new Error("Tailwind's @property fallback was not found")
const { code: css } = await esbuild.transform(
  built.css.replace(fallback, "@layer properties { @supports (color: red) {"),
  { loader: "css", minify: true }
)

const { metafile: made } = await bundle(css, { metafile: true })

for (const tag of tags.filter(isLight)) {
  const { metafile } = await esbuild.build({
    absWorkingDir: here,
    entryPoints: [`tags/${tag}.tsx`],
    outdir: out,
    bundle: true,
    minify: true,
    format: "esm",
    metafile: true,
    tsconfig: "../tsconfig.json",
    plugins: [
      {
        name: "css-as-text",
        setup: ({ onLoad }) =>
          onLoad({ filter: /\.css$/ }, async ({ path: file }) => ({
            loader: "text",
            contents: (await esbuild.transform(await readFile(file, "utf8"), { loader: "css", minify: true })).code.trim(),
          })),
      },
    ],
  })
  Object.assign(made.outputs, metafile.outputs)
}

// The licenses of what is bundled ask for their text to come along.
const packages = new Map()
for (const file of [...Object.keys(made.inputs), "../node_modules/tailwindcss/package.json"]) {
  const [, folder] = /^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//.exec(file) ?? []
  if (!folder) continue
  const dir = path.resolve(here, folder)
  const { name, version, license } = JSON.parse(await readFile(path.join(dir, "package.json"), "utf8"))
  if (packages.has(name)) continue
  const text = (await readdir(dir)).find((entry) => /^licen[cs]e/i.test(entry))
  packages.set(name, `${name} ${version} (${license})\n\n${text ? (await readFile(path.join(dir, text), "utf8")).trim() : "Its package has no license file."}`)
}
await writeFile(
  path.join(out, "LICENSES.txt"),
  `The HTML tags contain code of these packages.\n\n${[...packages.values()].sort().join(`\n\n${"-".repeat(72)}\n\n`)}\n`
)

// What a page loads for each tag, gzipped: its file and those it imports.
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
const zipped = async (file) => gzipSync(await readFile(path.resolve(here, file))).length
for (const [file, { imports }] of Object.entries(made.outputs)) {
  if (path.basename(file).startsWith("shared-")) continue
  const files = imports.map((shared) => (shared.external ? path.join(out, shared.path) : shared.path))
  const sizes = await Promise.all([file, ...files].map(zipped))
  console.log(path.basename(file).padEnd(20), kb(sizes.reduce((sum, size) => sum + size)))
}
console.log("CSS in them".padEnd(20), kb(gzipSync(css).length))
