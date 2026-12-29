import { NepaliDateConverter } from "@/registry/nepali/ui/nepali-date-converter"

import { shown } from "../shown"
import { define } from "../base"

define("nui-date-converter", shown({ view: ({ locale }) => <NepaliDateConverter locale={locale} /> }))
