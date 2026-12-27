import {
  placeEvents,
  type NepaliEvent,
} from "@/registry/nepali/lib/nepali-events"

export interface LongWeekend<Event extends NepaliEvent = NepaliEvent> {
  from: Date
  to: Date
  /** Days in a row, both ends included. */
  days: number
  /** The holidays in it. */
  holidays: Event[]
}

export interface LongWeekendOptions {
  /** Days of the week that are off, 0 for Sunday. */
  weekend?: readonly number[]
  /** How many days in a row count. */
  minimum?: number
  timeZone?: string
}

/**
 * Saturday and Sunday: government offices since April 2026. A measure to save
 * fuel that may end. Many private offices only close on Saturday, `[6]`.
 */
export const GOVERNMENT_WEEKEND: readonly number[] = [6, 0]

/**
 * Three days off in a row, or more, that a holiday makes out of a weekend.
 * Takes any events: those with `holiday: true` are days off.
 */
export function findLongWeekends<Event extends NepaliEvent>(
  events: readonly Event[],
  {
    weekend = GOVERNMENT_WEEKEND,
    minimum = 3,
    timeZone,
  }: LongWeekendOptions = {}
): LongWeekend<Event>[] {
  const holidays = placeEvents(events, timeZone).filter(
    ({ event }) => event.holiday
  )
  const off = new Set<number>()
  for (const { start, end } of holidays) {
    for (let day = start; day <= end; day++) off.add(day)
  }

  const found: LongWeekend<Event>[] = []
  let covered = -Infinity
  for (const { from, start } of holidays) {
    if (start <= covered) continue
    // Local dates, so that a change of clocks can't move a day.
    const dateOf = (day: number) =>
      new Date(from.getFullYear(), from.getMonth(), from.getDate() + day - start)
    const isWeekend = (day: number) => weekend.includes(dateOf(day).getDay())
    const isOff = (day: number) => off.has(day) || isWeekend(day)

    let first = start
    let last = start
    // Without a limit, a weekend of seven days would never end.
    while (last - first < 60 && isOff(first - 1)) first--
    while (last - first < 60 && isOff(last + 1)) last++
    covered = last

    const run = Array.from({ length: last - first + 1 }, (_, i) => first + i)
    // It takes both: a holiday on a working day, and a weekend beside it.
    if (
      run.length < minimum ||
      !run.some(isWeekend) ||
      run.every(isWeekend)
    ) {
      continue
    }
    found.push({
      from: dateOf(first),
      to: dateOf(last),
      days: run.length,
      holidays: holidays
        .filter((other) => other.start <= last && other.end >= first)
        .map(({ event }) => event),
    })
  }
  return found
}
