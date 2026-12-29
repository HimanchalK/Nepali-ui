// Writes dist/nui.js: the two tags, with Preact and their CSS inside.
import { readFile } from "node:fs/promises"
import { brotliCompressSync, gzipSync } from "node:zlib"
import { fileURLToPath } from "node:url"
import path from "node:path"
import tailwind from "@tailwindcss/postcss"
import * as esbuild from "esbuild"
import postcss from "postcss"

const here = path.dirname(fileURLToPath(import.meta.url))
const theme = path.join(here, "../src/app/globals.css")

const bundle = (css, options) =>
  esbuild.build({
    absWorkingDir: here,
    entryPoints: ["index.tsx"],
    bundle: true,
    minify: true,
    format: "iife",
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
const { metafile } = await bundle("", { metafile: true, write: false, outfile: "../build/nui.js" })
const sources = Object.keys(metafile.inputs)
  .filter((file) => !file.includes("node_modules"))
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
    color: var(--foreground);
    font: 16px/1.5 system-ui, "Noto Sans Devanagari", sans-serif;
  }
  :host(nui-date-picker) { display: inline-block; }
  :host([hidden]) { display: none; }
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

await bundle(css, { outfile: "../build/nui.js" })

const size = (text) =>
  `${(text.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(text).length / 1024).toFixed(1)} KB, brotli ${(brotliCompressSync(text).length / 1024).toFixed(1)} KB`
console.log("build/nui.js (all)  ", size(await readFile(path.join(here, "../build/nui.js"))))
console.log("  of which the CSS ", size(Buffer.from(css)))
