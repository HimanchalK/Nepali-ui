"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliPreetiInput } from "@/registry/nepali/ui/nepali-preeti-input"

const OLD_TEXT = `g]kfn ;/sf/
lzIff, lj1fg tyf k|ljlw dGqfno
kq ;+Vof M !@ cg';f/ ;Dks{ ug'{xf]nf .`

export function PreetiInputDemo() {
  const { locale, t, say } = useLanguage()
  const [text, setText] = React.useState("")
  const [isCopied, setIsCopied] = React.useState(false)
  return (
    <div className="grid w-full max-w-lg gap-6">
      <div className="rounded-md border border-dashed p-3">
        <p className="text-sm text-muted-foreground">
          {t(
            "Copy this old text, and paste it below.",
            "यो पुरानो पाठ कपी गरेर तल पेस्ट गर्नुहोस्।"
          )}
        </p>
        <p className="my-2 font-mono text-sm break-words whitespace-pre-wrap">
          {OLD_TEXT}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="pointer-coarse:h-11"
          onClick={async () => {
            await navigator.clipboard.writeText(OLD_TEXT)
            setIsCopied(true)
          }}
        >
          {isCopied ? t("Copied", "कपी भयो") : t("Copy", "कपी गर्नुहोस्")}
        </Button>
      </div>
      <Field>
        <FieldLabel htmlFor="notice">{say("Notice")}</FieldLabel>
        <NepaliPreetiInput
          id="notice"
          rows={4}
          locale={locale}
          value={text}
          onValueChange={setText}
        />
      </Field>
    </div>
  )
}
