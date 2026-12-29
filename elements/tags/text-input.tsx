import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

import { define, Field } from "../field"

class TextInput extends Field {
  protected typed = true

  protected view(value: string) {
    return <NepaliTextInput {...this.common} value={value} onValueChange={(text) => this.picked(text)} />
  }
}

define("nui-text-input", TextInput)
