"use client"

import type { DocsEntry } from "@/lib/docs"
import { formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { useToday } from "@/registry/nepali/lib/use-now"

/** A word or two of Nepali for a page. Dates are those of today. */
export function PageSample({
  page: { sample, sampleToday },
}: {
  page: DocsEntry
}) {
  const today = useToday()
  return today && sampleToday ? formatBSDate(today, sampleToday, "ne") : sample
}
