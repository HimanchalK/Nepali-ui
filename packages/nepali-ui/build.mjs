// Writes the package to build/nepali-ui, from the same files the registry copies.
// One file per module, so that a bundler can leave out what a project doesn't use.
// tsconfig.json says which: the logic in lib/, without what needs React.
import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

import { writeData } from "./data.mjs"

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
  mkdirSync(path.join(to, "lib"))
  // The logic in lib, the rest beside it, with the import paths that Node needs.
  for (const file of readdirSync(raw, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue
    const from = path.join(file.parentPath, file.name)
    const isLogic = file.parentPath.endsWith("lib")
    const code = readFileSync(from, "utf8")
      .replace(/(["'])@\/registry\/nepali\/lib\/([\w-]+)\1/g, isLogic ? '"./$2.js"' : '"./lib/$2.js"')
      .replace(/(["'])\.\/([\w-]+)\1/g, '"./$2.js"')
    if (code.includes("@/")) throw new Error(`${file.name} imports something that is not in the package`)
    writeFileSync(from, code)
    renameSync(from, path.join(to, isLogic ? "lib" : "", file.name))
  }
  rmSync(raw, { recursive: true })
}

// The dates are one file that loads nothing: Node.js and React Native load every
// import of a file, used or not, and the conversion stands beside the formatting of date-fns.
for (const [format, file] of [["esm", "date.js"], ["cjs", "cjs/date.js"]])
  execFileSync(
    path.join(root, "elements/node_modules/.bin/esbuild"),
    [path.join(here, "src/date.ts"), "--bundle", `--format=${format}`, "--target=es2022", `--tsconfig=${path.join(root, "tsconfig.json")}`,
      `--outfile=${path.join(out, file)}`, "--allow-overwrite", "--log-level=warning"],
    { stdio: "inherit" }
  )

// The HTML tags, which have a build of their own.
execFileSync("node", [path.join(root, "elements/build.mjs")], { stdio: "inherit" })
cpSync(path.join(root, "build/elements"), path.join(out, "elements"), { recursive: true })
cpSync(path.join(root, "elements/index.d.ts"), path.join(out, "elements/index.d.ts"))
// The light date field for React. React itself is the project's own.
execFileSync(
  path.join(root, "node_modules/.bin/tsc"),
  [path.join(root, "elements/react.ts"), "--outDir", path.join(out, "elements"), "--declaration", "--strict", "--skipLibCheck",
    "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler", "--types", "react"],
  { stdio: "inherit", cwd: root }
)

writeFileSync(path.join(out, "cjs/package.json"), '{ "type": "commonjs" }\n')
for (const file of ["package.json", "README.md", "DATA-LICENSES.txt"]) cpSync(path.join(here, file), path.join(out, file))
cpSync(path.join(root, "LICENSE"), path.join(out, "LICENSE"))

// After package.json, which says what kind of modules they are.
await writeData(out)
