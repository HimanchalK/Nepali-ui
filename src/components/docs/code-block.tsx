import { codeToHtml } from "shiki"

import { CopyButton } from "@/components/site/copy-button"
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
  const html = await codeToHtml(code, {
    lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
  })
  return (
    <div
      translate="no"
      className={cn(
        "flex min-w-0 items-start rounded-lg border bg-code font-mono text-[0.8125rem] leading-6",
        className
      )}
    >
      <div
        className="min-w-0 flex-1 [&_pre]:scroll-fade-x [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:py-3.5 [&_pre]:pr-4 [&_pre]:pl-4 [&_pre]:outline-none [&_pre]:focus-visible:ring-2 [&_pre]:focus-visible:ring-ring"
        // Shiki escapes the code.
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <CopyButton text={code} className="m-1.5 ml-0 shrink-0" />
    </div>
  )
}
