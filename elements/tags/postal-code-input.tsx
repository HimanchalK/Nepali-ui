import { getPostalCode, parsePostalCode } from "@/registry/nepali/lib/nepali-postal"
import { NepaliPostalCodeInput } from "@/registry/nepali/ui/nepali-postal-code-input"

import { define } from "../base"
import { Field } from "../field"

/** The code of five digits, or of seven with the ward. */
const codeOf = (address: Parameters<typeof getPostalCode>[0]) => getPostalCode(address, { ward: true }) ?? ""

class PostalCodeInput extends Field {
  protected typed = true
  protected messages: [string, string] = ["Please enter a postal code.", "हुलाक कोड लेख्नुहोस्"]

  protected read(text: string) {
    const address = parsePostalCode(text)
    return address ? codeOf(address) : text
  }
  protected readable(value: string) {
    return Boolean(parsePostalCode(value))
  }
  protected view(value: string) {
    return (
      <NepaliPostalCodeInput
        {...this.common}
        // A saved code with a ward is shown with it.
        ward={value.length === 7}
        value={parsePostalCode(value) ?? undefined}
        onValueChange={(address) => this.picked(codeOf(address))}
      />
    )
  }
}

define("nui-postal-code-input", PostalCodeInput)
