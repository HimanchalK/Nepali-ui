import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"

import { date, list, text, webLink } from "./data"

/** Keeps only the fields the components know, and only web links. */
export const cleanEvents = (data: unknown): NepaliEvent[] =>
  list(data, "events").map((event, i) => ({
    id: text(event.id) ?? `row-${i}`,
    title: text(event.title) ?? "",
    from: date(event.from)!,
    to: date(event.to) || undefined,
    description: text(event.description) || undefined,
    color: typeof event.color === "string" ? event.color : undefined,
    holiday: Boolean(event.holiday),
    href: webLink(event.href),
  }))
