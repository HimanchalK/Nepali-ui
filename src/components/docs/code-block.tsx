import { codeToHtml } from "shiki"

import { CopyButton } from "@/components/site/copy-button"
import { shorter } from "@/lib/code-colours"
import { withReact } from "@/lib/example-code"
import { PACKAGE } from "@/lib/site"
import { cn } from "@/lib/utils"

/** Code, highlighted when the page is built. */
export async function CodeBlock({
  code,
  lang = "tsx",
  className,
  fromPackage = false,
}: {
  code: string
  lang?: "tsx" | "bash" | "css" | "html" | "php"
  className?: string
  /** Functions, which come from `@/lib` with shadcn/ui and from npm for all others. */
  fromPackage?: boolean
}) {
  if (fromPackage)
    return (
      <>
        <div data-for="react">
          <CodeBlock code={code} lang={lang} className={className} />
        </div>
        <div data-for="none laravel vue html plain">
          <CodeBlock
            code={code.replace(/@\/lib\/[\w-]+/g, PACKAGE)}
            lang={lang}
            className={className}
          />
        </div>
      </>
    )
  const whole = lang === "tsx" ? withReact(code) : code
  const html = shorter(
    await codeToHtml(whole, {
      lang,
      themes: { light: "github-light-default", dark: "github-dark-default" },
      defaultColor: false,
    })
  )
  return (
    <div
      translate="no"
      className={cn(
        "flex min-w-0 items-start rounded-lg border bg-code font-mono text-[0.8125rem] leading-6",
        className
      )}
    >
      <div
        className="code min-w-0 flex-1"
        // Shiki escapes the code.
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <CopyButton text={whole} className="m-1.5 ml-0 shrink-0" />
    </div>
  )
}
