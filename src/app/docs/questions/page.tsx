import Link from "next/link"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, Text } from "@/components/docs/page"
import { QuestionsData } from "@/components/site/structured-data"
import { docsMetadata } from "@/lib/docs"
import { answerParts, QUESTIONS } from "@/lib/questions"

export const metadata = docsMetadata("/docs/questions")

export default function Page() {
  return (
    <>
      <QuestionsData />
      <DocsPage
        href="/docs/questions"
        sections={QUESTIONS.map(({ question, answer, code }) => ({
          title: question,
          content: (
            <>
              <Text>
                {answerParts(answer).map((part, i) =>
                  part.code ? (
                    <code key={i}>{part.code}</code>
                  ) : part.href ? (
                    <Link key={i} href={part.href}>{part.text}</Link>
                  ) : (
                    part.text
                  )
                )}
              </Text>
              {code && <CodeBlock lang={code.lang} code={code.text} />}
            </>
          ),
        }))}
      />
    </>
  )
}
