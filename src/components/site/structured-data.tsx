import { docsTrail, shareImage, type DocsEntry } from "@/lib/docs"
import { plainAnswer, QUESTIONS } from "@/lib/questions"
import {
  AUTHOR,
  AUTHOR_GITHUB,
  GITHUB_URL,
  NPM_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site"

const person = { "@type": "Person", "@id": `${AUTHOR.url}/#person`, ...AUTHOR, sameAs: AUTHOR_GITHUB }
const website = { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/` }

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
          ...website,
          alternateName: "nepali-ui",
          inLanguage: "en",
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

/** Pages with a tool that works right there. */
const CONVERTERS = ["/docs/components/date-converter", "/docs/text-functions"]

export function QuestionsData() {
  return (
    <StructuredData
      graph={[
        {
          "@type": "FAQPage",
          url: `${SITE_URL}/docs/questions`,
          isPartOf: website,
          mainEntity: QUESTIONS.map(({ question, answer, code }) => ({
            "@type": "Question",
            name: question,
            acceptedAnswer: {
              "@type": "Answer",
              text: [plainAnswer(answer), code?.text].filter(Boolean).join("\n\n"),
            },
          })),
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
          image: SITE_URL + shareImage(page.href),
          inLanguage: "en",
          author: person,
          isPartOf: website,
        },
        ...(CONVERTERS.includes(page.href)
          ? [
              {
                "@type": "WebApplication",
                name: page.fullTitle,
                description: page.description,
                url,
                applicationCategory: "UtilitiesApplication",
                operatingSystem: "Any",
                isAccessibleForFree: true,
                offers: { "@type": "Offer", price: 0, priceCurrency: "NPR" },
                author: person,
              },
            ]
          : []),
      ]}
    />
  )
}
