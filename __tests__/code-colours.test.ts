import { readFileSync } from "node:fs"

import { CODE_COLOURS, shorter } from "@/lib/code-colours"

const word = (light: string, dark: string, text: string) =>
  `<span style="--shiki-light:${light};--shiki-dark:${dark}">${text}</span>`

test("a word keeps its colour under a shorter name, and the text stays the same", () => {
  const html = `<pre class="shiki shiki-themes a b" style="--shiki-light:#1f2328" tabindex="0"><code><span class="line">${word("#CF222E", "#FF7B72", "const")}${word("#1F2328", "#F0F6FC", " a &#x3C; b")}</span>\n<span class="line"></span>\n<span class="line">${word("#123456", "#654321", "new")}</span></code></pre>`
  expect(shorter(html)).toBe(
    `<pre class="shiki" tabindex="0"><code><span class="c1">const</span> a &#x3C; b\n\n${word("#123456", "#654321", "new")}</code></pre>`
  )
})

test("the stylesheet has every colour", () => {
  const css = readFileSync("src/app/globals.css", "utf8")
  CODE_COLOURS.forEach(([light, dark], i) => {
    expect(css).toContain(`.shiki .c${i + 1} { --shiki-light: ${light}; --shiki-dark: ${dark}; }`)
  })
})
