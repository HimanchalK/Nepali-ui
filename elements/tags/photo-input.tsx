import { NepaliPhotoInput } from "@/registry/nepali/ui/nepali-photo-input"

import { define } from "../base"
import { Field } from "../field"
import { bad } from "../json"

/**
 * Sends a file, as `<input type="file">` does. `value` is "C:\fakepath\…" while
 * there is one, and a script may only empty it. The `value` attribute is ignored.
 */
class PhotoInput extends Field {
  static observedAttributes = [...Field.observedAttributes, "width", "height", "min-kb", "max-kb"]
  protected labels = "input[type=file]"
  protected messages: [string, string] = ["Please choose a photo.", "फोटो छान्नुहोस्"]
  /** The finished photo. */
  file: File | null = null
  private warned = false

  get files() {
    return this.file ? [this.file] : []
  }
  get value(): string {
    return super.value
  }
  set value(value: unknown) {
    if (value) return
    this.file = null
    super.value = ""
    // Also a photo that is being opened, which is not in the value yet.
    this.formResetCallback()
  }

  attributeChangedCallback(name: string) {
    if (name !== "value") this.draw()
  }
  formResetCallback() {
    this.file = null
    super.formResetCallback()
  }

  protected read() {
    return ""
  }
  protected formValue() {
    return this.file
  }

  protected view(_: string, label?: string) {
    const [width, height, minKB, maxKB] = ["width", "height", "min-kb", "max-kb"].map(
      (name) => Number(this.getAttribute(name)) || undefined
    )
    if (!(width! > 0 && height! > 0)) {
      if (!this.warned) bad(this, "width` or `height")
      this.warned = true
      return null
    }
    return (
      <NepaliPhotoInput
        {...this.common}
        width={width!}
        height={height!}
        minKB={minKB}
        maxKB={maxKB}
        value={this.file}
        aria-label={label}
        onValueChange={(file) => {
          this.file = file ?? null
          const next = file ? `C:\\fakepath\\${file.name}` : ""
          // A new crop has the old name, and is news all the same.
          if (next && next === super.value) this.forget()
          this.picked(next)
        }}
      />
    )
  }
}

define("nui-photo-input", PhotoInput)
