import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { LETTER, LETTER_PLACE } from "@/components/site/logo"
import { DOCS_PAGES, docsTrail, shareImage } from "@/lib/docs"
import { AUTHOR, SITE_NAME, SITE_URL } from "@/lib/site"

export const dynamic = "force-static"
export const dynamicParams = false

export const generateStaticParams = () =>
  DOCS_PAGES.map(({ href }) => ({
    slug: shareImage(href).split("/").slice(2),
  }))

const RED = "#c23c29"
const INK = "#16243f"

/** The picture of a shared link: the page's name under the line of the site. */
export async function GET(
  _: Request,
  { params }: { params: Promise<{ slug: string[] }> }
) {
  const path = `/og/${(await params).slug.join("/")}`
  const page = DOCS_PAGES.find(({ href }) => shareImage(href) === path)
  if (!page) return new Response(null, { status: 404 })
  const font = await readFile(join(process.cwd(), "src/assets/figtree-500.ttf"))
  const heading = page.fullTitle ?? page.title
  const group = docsTrail(page.href).at(-1)?.title ?? "Docs"

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "0 80px 52px",
          color: INK,
          fontFamily: "Figtree",
          backgroundImage:
            "linear-gradient(#b9dcf8, #dcebfb 45%, #fce9e3 88%, #ffffff)",
        }}
      >
        {/* The line is at 18.74 of 64 in the logo, which is 160 pixels here. */}
        <div style={{ position: "absolute", top: 60, left: 0, width: 1200, height: 18.5, background: RED }} />
        <div style={{ display: "flex", alignItems: "flex-end", height: 164 }}>
          <svg width="160" height="160" viewBox="0 0 64 64" style={{ position: "absolute", left: -22, top: 13 }}>
            <path transform={LETTER_PLACE} d={LETTER} fill={RED} />
          </svg>
          <div style={{ marginLeft: 130, fontSize: 40, lineHeight: 1 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 32, color: "#4c5a75" }}>{group}</div>
          <div style={{ marginTop: 8, fontSize: heading.length > 26 ? 72 : 84, lineHeight: 1.05, letterSpacing: "-0.025em", textWrap: "balance" }}>
            {heading}
          </div>
          <div style={{ marginTop: 24, maxWidth: 940, textWrap: "balance", fontSize: 34, lineHeight: 1.35, color: "#4c5a75" }}>
            {/* The font has no Nepali letters, so a sentence with some is left out. */}
            {/[ऀ-ॿ]/.test(page.description)
              ? page.tag
                ? "Free and open source, for React, Laravel, Vue and HTML."
                : "Free and open source, for React and shadcn/ui."
              : page.description}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#4c5a75" }}>
          <span>{new URL(SITE_URL).host}</span>
          <span>{AUTHOR.name}</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Figtree", data: font, weight: 500 }],
    }
  )
}
