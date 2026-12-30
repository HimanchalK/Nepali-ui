import { NepaliNameInput } from "@/registry/nepali/ui/nepali-name-input"

import { define } from "../base"
import { Field } from "../field"
import { bad, readObject } from "../json"

/** {"en":"…","ne":"…"}, or null if the text is none. */
function readName(text: string) {
  const data = readObject(text)
  if (!data) return null
  const { en = "", ne = "" } = data
  return typeof en === "string" && typeof ne === "string" ? { en, ne } : null
}

const nameText = (name: { en: string; ne: string }) => (name.en || name.ne ? JSON.stringify(name) : "")

class NameInput extends Field {
  protected typed = true
  // The group has the label, and each field its own.
  protected labels = ""
  protected messages: [string, string] = ["Please enter the name in both.", "नाम अङ्ग्रेजी र नेपाली दुवैमा लेख्नुहोस्"]

  protected read(text: string) {
    const name = readName(text)
    if (!name) bad(this)
    return name ? nameText(name) : text
  }
  protected readable(value: string) {
    return Boolean(readName(value))
  }
  protected complete(value: string) {
    const name = readName(value)
    return Boolean(name?.en.trim() && name.ne.trim())
  }
  protected view(value: string, label?: string) {
    return (
      <NepaliNameInput
        {...this.common}
        value={readName(value) ?? undefined}
        aria-label={label}
        onValueChange={(name) => this.picked(nameText(name))}
      />
    )
  }
}

define("nui-name-input", NameInput)
