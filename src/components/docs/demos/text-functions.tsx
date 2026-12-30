"use client"

import * as React from "react"

import { CopyButton } from "@/components/site/copy-button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useLanguage } from "@/lib/language"
import {
  fromDevanagariDigits,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-date"
import {
  preetiToUnicode,
  unicodeToPreeti,
} from "@/registry/nepali/lib/nepali-preeti"
import { nepaliSlug } from "@/registry/nepali/lib/nepali-slug"

export function PreetiDemo() {
  const { t } = useLanguage()
  const [text, setText] = React.useState("g]kfn ;/sf/\nlzIff dGqfno")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="preeti">{t("Text in Preeti", "प्रीतिमा लेखिएको")}</FieldLabel>
        <Textarea
          id="preeti"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="font-mono"
        />
      </Field>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="font-medium">{t("Unicode", "युनिकोड")}</p>
          <CopyButton text={preetiToUnicode(text)} label="Copy the Unicode text" className="pointer-coarse:size-11" />
        </div>
        <output
          htmlFor="preeti"
          lang="ne"
          className="block min-h-16 rounded-md border bg-card px-3 py-2 text-lg leading-relaxed break-words whitespace-pre-wrap"
        >
          {preetiToUnicode(text)}
        </output>
      </div>
    </FieldGroup>
  )
}

export function UnicodeDemo() {
  const { t } = useLanguage()
  const [text, setText] = React.useState("नेपाल सरकार\nशिक्षा मन्त्रालय")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="unicode">{t("Text in Unicode", "युनिकोडमा लेखिएको")}</FieldLabel>
        <Textarea
          id="unicode"
          lang="ne"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
        />
      </Field>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <p className="font-medium">{t("Preeti", "प्रीति")}</p>
          <CopyButton text={unicodeToPreeti(text)} label="Copy the Preeti text" className="pointer-coarse:size-11" />
        </div>
        <output
          htmlFor="unicode"
          className="block min-h-16 rounded-md border bg-card px-3 py-2 font-mono leading-relaxed break-words whitespace-pre-wrap"
        >
          {unicodeToPreeti(text)}
        </output>
      </div>
    </FieldGroup>
  )
}

export function SlugDemo() {
  const { t } = useLanguage()
  const [title, setTitle] = React.useState("मेरो नाम")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="slug-title">{t("Title", "शीर्षक")}</FieldLabel>
        <Input
          id="slug-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <output htmlFor="slug-title" className="font-mono text-sm break-all">
        example.com/blog/
        <strong>{nepaliSlug(title)}</strong>
      </output>
    </FieldGroup>
  )
}

export function DigitsDemo() {
  const { t } = useLanguage()
  const [text, setText] = React.useState("वडा 12, फोन 9841234567")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="digits">{t("Text with numbers", "अङ्क भएको लेख")}</FieldLabel>
        <Input
          id="digits"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      <output htmlFor="digits" className="space-y-1 break-words">
        <span className="block">{toDevanagariDigits(text)}</span>
        <span className="block">{fromDevanagariDigits(text)}</span>
      </output>
    </FieldGroup>
  )
}
