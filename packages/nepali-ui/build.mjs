// Writes the package to build/nepali-ui, from the same files the registry copies.
// One file per module, so that a bundler can leave out what a project doesn't use.
import { execFileSync } from "node:child_process"
import { cpSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

const here = import.meta.dirname
const root = path.join(here, "../..")
const out = path.join(root, "build/nepali-ui")
rmSync(out, { recursive: true, force: true })

for (const [to, ...options] of [
  [out, "--module", "esnext", "--moduleResolution", "bundler"],
  [path.join(out, "cjs"), "--module", "commonjs", "--moduleResolution", "node10"],
]) {
  const raw = path.join(to, "raw")
  execFileSync(
    path.join(root, "node_modules/.bin/tsc"),
    ["-p", here, "--outDir", raw, ...options],
    { stdio: "inherit" }
  )
  // Side by side, with the import paths that Node needs.
  for (const file of readdirSync(raw, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const from = path.join(file.parentPath, file.name)
    const code = readFileSync(from, "utf8")
      .replace(/(["'])@\/registry\/nepali\/lib\/([\w-]+)\1/g, '"./$2.js"')
      .replace(/(["'])\.\/([\w-]+)\1/g, '"./$2.js"')
    if (code.includes("@/")) throw new Error(`${file.name} imports something that is not in the package`)
    writeFileSync(from, code)
    renameSync(from, path.join(to, file.name))
  }
  rmSync(raw, { recursive: true })
}

// The HTML tags, which have a build of their own.
execFileSync("node", [path.join(root, "elements/build.mjs")], { stdio: "inherit" })
cpSync(path.join(root, "build/elements"), path.join(out, "elements"), { recursive: true })
cpSync(path.join(root, "elements/index.d.ts"), path.join(out, "elements/index.d.ts"))

writeFileSync(path.join(out, "cjs/package.json"), '{ "type": "commonjs" }\n')
for (const file of ["package.json", "README.md", "DATA-LICENSES.txt"]) cpSync(path.join(here, file), path.join(out, file))
cpSync(path.join(root, "LICENSE"), path.join(out, "LICENSE"))
