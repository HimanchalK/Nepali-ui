/** Production address. Also in package.json and public/robots.txt. */
export const SITE_URL = "https://nepali-ui.vercel.app"

export const SITE_NAME = "Nepali UI"
export const SITE_TITLE = "Nepali UI: Nepali Date Picker for React, Laravel and Vue"
export const SITE_DESCRIPTION =
  "Free form fields for Nepal, for React, Laravel, Vue and HTML: Bikram Sambat (BS) date pickers, addresses, rupees, Nepali typing and Preeti to Unicode."

export const AUTHOR = {
  name: "Himanchal Khatiwada",
  url: "https://himanchalk.com.np",
}
export const AUTHOR_GITHUB = "https://github.com/HimanchalK"

export const GITHUB_REPO = "HimanchalK/Nepali-ui"
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`

export const RUNNERS = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
}

/** Our name in the shadcn directory, which points to the files under /r. */
export const NAMESPACE = "@nepali"

/** Install command for a registry item, resolved by the CLI through the shadcn directory. */
export const addCommand = (
  item: string,
  manager: keyof typeof RUNNERS = "npm"
) => `${RUNNERS[manager]} shadcn@latest add ${NAMESPACE}/${item}`

/** The npm package, with the functions and the HTML tags. */
export const PACKAGE = "@himanchal/nepali-ui"
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE}`

const ADDERS = {
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
  bun: "bun add",
}

export const packageCommand = (manager: keyof typeof ADDERS = "npm") =>
  `${ADDERS[manager]} ${PACKAGE}`
