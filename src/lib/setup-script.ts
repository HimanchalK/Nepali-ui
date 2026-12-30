/** What someone builds with, by the name that is shown. */
export const SETUPS = {
  react: "React",
  laravel: "Laravel",
  vue: "Vue",
  html: "HTML",
  plain: "React without shadcn/ui",
}
export type Setup = keyof typeof SETUPS

export const SETUP_KEY = "nepali-ui-setup"

/** The page to begin with. */
export const GUIDES: Record<Setup, string> = {
  react: "/docs",
  laravel: "/docs/laravel",
  vue: "/docs/vue",
  html: "/docs/html",
  plain: "/docs/react",
}

/**
 * Runs before the first paint, so that nothing flashes. A guide, or `?for=vue`
 * in the address, counts for this visit. It is only kept for the next one when
 * nothing was chosen before. "tag" is how all but React were kept until 0.2.1.
 */
export const SETUP_SCRIPT = `(function(){var d=document.documentElement,k="${SETUP_KEY}",a=${JSON.stringify(
  Object.keys(SETUPS)
)},g=${JSON.stringify(
  Object.fromEntries(
    Object.entries(GUIDES).flatMap(([setup, href]) => (setup === "react" ? [] : [[href, setup]]))
  )
)},s;try{s=localStorage.getItem(k)}catch(e){}if(s=="tag")s="html";if(a.indexOf(s)<0)s="";var n=g[location.pathname]||new URLSearchParams(location.search).get("for");if(a.indexOf(n)<0)n="";if(n&&!s)try{localStorage.setItem(k,n)}catch(e){}if(n||s)d.dataset.setup=n||s})();`
