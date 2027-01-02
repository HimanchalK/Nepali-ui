/** @jest-environment node */
// What the npm package and the shadcn items promise each other. An app keeps its
// copied components for years, while the logic under them comes from npm.
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import ts from "typescript"

import saved from "./fixtures/package-names.json"

const PACKAGE = "@himanchal/nepali-ui"
const LIB = "src/registry/nepali/lib"
const json = (file: string) => JSON.parse(readFileSync(file, "utf8"))
const pkg = json("packages/nepali-ui/package.json")

const nameOf = (file: string) => path.basename(file).replace(/\.tsx?$/, "")
const config = ts.getParsedCommandLineOfConfigFile("packages/nepali-ui/tsconfig.json", {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} })!
/** The files that go to npm, and what each one gives. */
const logic = config.fileNames.filter((file) => file.includes(`/${LIB}/`))
const program = ts.createProgram(config.fileNames, config.options)
const names = (file: string) => {
  const checker = program.getTypeChecker()
  return checker.getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(file)!)!).map(({ name }) => name).sort()
}
const own = (name: string) => names(config.fileNames.find((file) => file.endsWith(`/src/${name}.ts`))!)
const exported: Record<string, string[]> = { index: own("index"), date: own("date") }
for (const file of logic) exported[nameOf(file)] = names(file)

/** `import { a, type B as C } from "x"`: [["x", ["a", "B"]]]. Null for `import * as`. */
const importsOf = (source: string) =>
  ts.createSourceFile("x.tsx", source, ts.ScriptTarget.Latest).statements.flatMap((node): [string, string[] | null][] => {
    if (!(ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) || !node.moduleSpecifier) return []
    const list = ts.isImportDeclaration(node) ? node.importClause?.namedBindings : node.exportClause
    const named = list && (ts.isNamedImports(list) || ts.isNamedExports(list)) ? list.elements.map((element) => (element.propertyName ?? element.name).text) : null
    return [[(node.moduleSpecifier as ts.StringLiteral).text, named]]
  })
const packageOf = (from: string) => from.split("/").slice(0, from.startsWith("@") ? 2 : 1).join("/")

describe("the package", () => {
  const copied = ["lib", "ui", "blocks"]
    .flatMap((dir) => readdirSync(`src/registry/nepali/${dir}`).map((file) => `src/registry/nepali/${dir}/${file}`))
    .filter((file) => !logic.some((other) => other.endsWith(file)))

  it("has every name that a copied file takes from it", () => {
    const missing: string[] = []
    let count = 0
    for (const file of copied)
      for (const [from, wanted] of importsOf(readFileSync(file, "utf8"))) {
        if (!from.startsWith("@/registry/nepali/lib/") || copied.includes(`src/${from.slice(2)}.ts`)) continue
        // Each name is written out, so that this test can see it.
        for (const name of wanted ?? ["*"]) {
          count++
          if (!exported[nameOf(from)]?.includes(name)) missing.push(`${file}: ${name} from ${nameOf(from)}`)
        }
      }
    expect(missing).toEqual([])
    expect(count).toBeGreaterThan(300)
  })

  // After a release: SAVE_NAMES=1 pnpm test promises
  it("takes no name away that the last release had", () => {
    if (process.env.SAVE_NAMES) ts.sys.writeFile("__tests__/fixtures/package-names.json", JSON.stringify(exported, null, 1) + "\n")
    const gone = Object.entries(saved).flatMap(([file, list]) => (list as string[]).filter((name) => !exported[file]?.includes(name)).map((name) => `${name} from ${file}`))
    expect(gone).toEqual([])
    expect(Object.keys(saved).length).toBeGreaterThan(40)
  })

  it.each(logic.map((file) => [nameOf(file), readFileSync(file, "utf8")]))("%s needs no React, and has no class names", (_, source) => {
    for (const [from] of importsOf(source))
      if (from.startsWith("@/")) expect(logic.map(nameOf)).toContain(/^@\/registry\/nepali\/lib\/([\w-]+)$/.exec(from)?.[1])
      else expect(Object.keys(pkg.dependencies)).toContain(packageOf(from))
    // Tailwind doesn't look in node_modules.
    const texts = [...source.matchAll(/"([^"\n]*)"|`([^`]*)`/g)].map((match) => match[1] ?? match[2])
    const isClass = /(?:^|\s)(?:[\w-]+:)*(?:-?(?:bg|text|border|ring|rounded|font|size|min-[wh]|max-[wh]|[wh]|[pm][xytblrse]?|gap|space-[xy]|items|justify|self|grid|flex|leading|tracking|opacity|z)-(?:[a-z]+(?:-\d+)?|\d[\d./]*|\[[^\]]+\]))(?=\s|$)/
    expect(texts.filter((text) => isClass.test(text))).toEqual([])
    expect(source).not.toMatch(/className|from "(?:cn|class-variance-authority)"/)
  })
})

describe("the shadcn items", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "nepali-items-"))
  execFileSync("node_modules/.bin/shadcn", ["build", "--output", dir], { stdio: "ignore" })
  execFileSync("node", ["scripts/registry-from-npm.mjs", dir])
  afterAll(() => rmSync(dir, { recursive: true }))

  type Item = { name: string; dependencies: string[]; registryDependencies?: string[]; files: { path: string; content: string }[] }
  const list: { items: Item[] } = json(path.join(dir, "registry.json"))
  const source: { items: Item[] } = json("registry.json")

  it("are all there", () => {
    expect(list.items.map(({ name }) => name)).toEqual(source.items.map(({ name }) => name))
    expect(readdirSync(dir).length).toBe(source.items.length + 1)
  })

  it.each(source.items.map((item) => [item.name, item] as const))("%s has its logic from npm, and all it needs", (name, before) => {
    const item: Item = json(path.join(dir, `${name}.json`))
    const packages = new Set<string>()
    const shadcn = new Set<string>()
    for (const { path: file, content } of item.files) {
      if (logic.some((other) => other.endsWith(file))) expect(content).toBe(`export * from "${PACKAGE}/lib/${nameOf(file)}"\n`)
      else expect(content).toBe(readFileSync(file, "utf8"))
      for (const [from] of importsOf(content)) {
        if (from.startsWith("@/registry/")) expect(item.files.map(({ path }) => path.replace(/^src(.*)\.tsx?$/, "@$1"))).toContain(from)
        else if (from.startsWith("@/")) shadcn.add(from.replace("@/components/ui/", ""))
        else packages.add(packageOf(from))
      }
    }
    // An app may import any of them, such as `joinDays` from nepali-day-info.
    expect(item.files.map(({ path }) => path)).toEqual(before.files.map(({ path }) => path))
    // From npm come the fixes of this version, and no version that may take names away.
    const needs = [...packages].filter((name) => !["react", "react-dom"].includes(name))
    expect([...item.dependencies].sort()).toEqual(needs.map((name) => (name === PACKAGE ? `${PACKAGE}@^${pkg.version}` : name)).sort())
    expect([...(item.registryDependencies ?? [])].sort()).toEqual([...shadcn].sort())
    expect(list.items.find((other) => other.name === name)!.dependencies).toEqual(item.dependencies)
  })
})
