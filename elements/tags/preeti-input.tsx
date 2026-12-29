import { NepaliPreetiInput } from "@/registry/nepali/ui/nepali-preeti-input"

import { define, Field } from "../field"

class PreetiInput extends Field {
  protected typed = true

  protected view(value: string) {
    return <NepaliPreetiInput {...this.common} value={value} onValueChange={(text) => this.picked(text)} />
  }
}

define("nui-preeti-input", PreetiInput)
