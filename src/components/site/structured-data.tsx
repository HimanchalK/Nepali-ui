import { docsTrail, type DocsEntry } from "@/lib/docs"
import {
  AUTHOR,
  GITHUB_URL,
  NPM_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site"

const person = { "@type": "Person", ...AUTHOR }

/** Says what a page is in the words of schema.org, for search engines. */
function StructuredData({ graph }: { graph: object[] }) {
  const data = { "@context": "https://schema.org", "@graph": graph }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  )
}

export function HomeData() {
  return (
    <StructuredData
      graph={[
        // The name that Google shows above a result. Only read on this page.
        {
          "@type": "WebSite",
          name: SITE_NAME,
          alternateName: "nepali-ui",
          url: `${SITE_URL}/`,
          description: SITE_DESCRIPTION,
          author: person,
        },
        {
          "@type": "SoftwareSourceCode",
          name: SITE_NAME,
          description: SITE_DESCRIPTION,
          url: `${SITE_URL}/`,
          codeRepository: GITHUB_URL,
          programmingLanguage: "TypeScript",
          runtimePlatform: ["React", "Vue", "Laravel", "HTML", "Node.js"],
          sameAs: NPM_URL,
          license: "https://opensource.org/license/mit",
          author: person,
        },
      ]}
    />
  )
}

export function DocsData({ page }: { page: DocsEntry }) {
  const url = SITE_URL + page.href
  const trail = [
    { title: SITE_NAME, href: "/" },
    ...docsTrail(page.href),
    { title: page.title, href: page.href },
  ]
  return (
    <StructuredData
      graph={[
        {
          "@type": "BreadcrumbList",
          itemListElement: trail.map(({ title, href }, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: title,
            item: SITE_URL + href,
          })),
        },
        {
          "@type": "TechArticle",
          headline: page.fullTitle ?? page.title,
          description: page.description,
          url,
          author: person,
          isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
        },
      ]}
    />
  )
}
