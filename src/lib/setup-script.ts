/** How someone uses the library: shadcn/ui components, or HTML tags. */
export type Setup = "react" | "tag"

export const SETUP_KEY = "nepali-ui-setup"

/** Runs before the first paint, so that the other setup never flashes. */
export const SETUP_SCRIPT = `try{if(localStorage.getItem("${SETUP_KEY}")=="tag")document.documentElement.dataset.setup="tag"}catch(e){}`
