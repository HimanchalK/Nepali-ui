// Runs after "shadcn build": in the items it wrote, the logic comes from the npm
// package, one line in place of each file. New dates and holidays then reach an
// app when it updates the package. Components and hooks are still copied whole.
// Every file stays, as an app may import any of them.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"

const root = path.join(import.meta.dirname, "..")
const dir = path.resolve(process.argv[2] ?? path.join(root, "public/r"))
const read = (file) => JSON.parse(readFileSync(file, "utf8"))

const { name: PACKAGE, version } = read(path.join(root, "packages/nepali-ui/package.json"))
// What the package leaves out, as it needs React.
const copied = read(path.join(root, "packages/nepali-ui/tsconfig.json")).exclude.map((file) => path.basename(file))

const dependencies = {}
for (const file of readdirSync(dir)) {
  if (file === "registry.json") continue
  const item = read(path.join(dir, file))
  for (const part of item.files) {
    const { dir: folder, name, base } = path.parse(part.path)
    if (!folder.endsWith("/nepali/lib") || copied.includes(base)) continue
    part.content = `export * from "${PACKAGE}/lib/${name}"\n`
  }

  const code = item.files.map(({ content }) => content).join("\n")
  const isUsed = (name) => code.includes(` from "${name}"`) || code.includes(` from "${name}/`)
  item.dependencies = (item.dependencies ?? []).filter(isUsed)
  if (isUsed(PACKAGE)) item.dependencies.push(`${PACKAGE}@^${version}`)
  dependencies[item.name] = item.dependencies
  writeFileSync(path.join(dir, file), JSON.stringify(item, null, 2))
}

// The list of all items says the same.
const list = read(path.join(dir, "registry.json"))
for (const item of list.items) item.dependencies = dependencies[item.name]
writeFileSync(path.join(dir, "registry.json"), JSON.stringify(list, null, 2))
