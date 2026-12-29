import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"

import { shown } from "../data"
import { define } from "../field"

define("nui-date-converter", shown({ view: ({ locale }) => <NepaliDateConverter locale={locale} /> }))
