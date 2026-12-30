import { codeOf, saveOf, TAG_SETUPS } from "@/lib/tag-code"
import { FIELD_TAGS, SHOWN_TAGS, tagsOf } from "@/lib/tags"

const ALL = [...FIELD_TAGS, ...SHOWN_TAGS]
const FOREIGN = {
  react: /shadcn|@\/components|<Nepali/,
  laravel: /\{\{|@json|\$request|=>.*\],/,
  vue: /v-model|<template>|<script setup>/,
  plain: /useState|export function/,
}

test.each(TAG_SETUPS)("every tag has code for %s, and none of another setup", (setup) => {
  for (const tag of ALL) {
    const code = codeOf([tag], setup).map(({ code }) => code).join("\n")
    expect(code).toContain(`<${tag.name}`)
    expect(code).not.toMatch(/undefined|\[object/)
    for (const [other, sign] of Object.entries(FOREIGN))
      if (other !== setup) expect(code).not.toMatch(sign)
  }
})

const tag = (name: string) => tagsOf(name)
const first = (name: string, setup: (typeof TAG_SETUPS)[number]) => codeOf(tag(name), setup)[0].code

test("a field in Blade gets its old input back, and a photo can't", () => {
  expect(first("nui-date-input", "laravel")).toBe(
    `<nui-date-input name="date" value="{{ old('date') }}" required></nui-date-input>`
  )
  expect(first("nui-photo-input", "laravel")).not.toContain("old(")
  expect(saveOf(tag("nui-date-input"), "laravel")!.code).toContain("'date' => 'required|date_format:Y-m-d',")
  expect(saveOf(tag("nui-map-picker"), "laravel")!.code).toContain("'district' => 'nullable|json',")
})

test("lists are data of the script, not text in the tag", () => {
  const [blade, controller] = codeOf(tag("nui-timeline"), "laravel")
  expect(blade.code).toBe(`<nui-timeline items='@json($items)'></nui-timeline>`)
  expect(controller.code).toContain("$items = [")
  expect(controller.code).toContain("'title' => 'Applied'")
  expect(first("nui-timeline", "vue")).toContain(`<nui-timeline :items="items" />`)
  expect(first("nui-data-map", "plain")).toContain(`values={values} caption="Literacy"`)
})

test("names with a dash become names of a script", () => {
  expect(first("nui-postal-code-input", "vue")).toContain(`v-model="postalCode"`)
  expect(first("nui-postal-code-input", "plain")).toContain("setPostalCode(event.currentTarget.value)")
})

test("only fields are read on a server, and only where there is one", () => {
  expect(saveOf(tag("nui-timeline"), "laravel")).toBeUndefined()
  expect(saveOf(tag("nui-date-input"), "vue")).toBeUndefined()
  expect(saveOf(tag("nui-address-picker"), "html")!.code).toBe(
    "$address = json_decode((string) filter_input(INPUT_POST, 'address'), true);"
  )
})
