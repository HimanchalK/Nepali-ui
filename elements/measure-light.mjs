// The size of the light date field on its own, and where it comes from.
import { gzipSync, brotliCompressSync } from "node:zlib"
import { mkdir, writeFile } from "node:fs/promises"
import * as esbuild from "esbuild"

const { outputFiles, metafile } = await esbuild.build({
  entryPoints: ["tags/date-field.tsx"], bundle: true, minify: true, format: "esm", write: false, metafile: true,
  tsconfig: "../tsconfig.json", loader: { ".css": "text" }, outfile: "date-field.js",
  plugins: [{ name: "css", setup: ({ onLoad }) => onLoad({ filter: /\.css$/ }, async ({ path }) => {
    const { readFile } = await import("node:fs/promises")
    return { loader: "text", contents: (await esbuild.transform(await readFile(path, "utf8"), { loader: "css", minify: true })).code.trim() }
  }) }],
})
const code = outputFiles[0].contents
const kb = (bytes) => (bytes / 1024).toFixed(1) + " KB"
await mkdir("../build/elements", { recursive: true })
await writeFile("../build/elements/index.js", code)
console.log("minified", kb(code.length), " gzip", kb(gzipSync(code).length), " brotli", kb(brotliCompressSync(code).length))
for (const [file, { bytesInOutput }] of Object.entries(Object.values(metafile.outputs)[0].inputs).sort((a, b) => b[1].bytesInOutput - a[1].bytesInOutput))
  if (bytesInOutput) console.log("  ", kb(bytesInOutput), file.replace(/.*node_modules\/(\.pnpm\/[^/]+\/node_modules\/)?/, "npm: "))
