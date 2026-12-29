import { written, type Shown } from "./data"
import { shadow } from "./shadow"

/** The class of a tag that shows something with a look of its own. It is no form field. */
export const shown = (options: Shown) => written(options, shadow)
