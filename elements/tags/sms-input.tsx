import { NepaliSmsInput } from "@/registry/nepali/ui/nepali-sms-input"

import { define } from "../base"
import { Field } from "../field"

class SmsInput extends Field {
  protected typed = true

  protected view(value: string) {
    return <NepaliSmsInput {...this.common} value={value} onValueChange={(text) => this.picked(text)} />
  }
}

define("nui-sms-input", SmsInput)
