import {
  fromDevanagariDigits,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-digits"

export type NepaliLocale = "en" | "ne"

/** 12 hours with a word such as बेलुकी or PM, or 24 hours without one. */
export type NepaliClock = 12 | 24

export type DayPart = "morning" | "afternoon" | "evening" | "late-evening" | "night"

/** Hours from the first up to the second, which may be on the next day. */
type Hours = readonly [from: number, until: number]

/**
 * The Nepali word for each part of the day. `hours` are those of the Unicode
 * standard. People also say बिहान ३ बजे and बेलुका ६ बजे, so a typed word is
 * read for the wider `reads`. No two of those are twelve hours apart, which
 * leaves one time for each word and hour.
 */
export const DAY_PARTS: readonly {
  part: DayPart
  ne: string
  hours: Hours
  reads: Hours
}[] = [
  { part: "morning", ne: "बिहान", hours: [4, 12], reads: [1, 12] },
  { part: "afternoon", ne: "दिउँसो", hours: [12, 16], reads: [10, 18] },
  { part: "evening", ne: "साँझ", hours: [16, 19], reads: [16, 22] },
  { part: "late-evening", ne: "बेलुकी", hours: [19, 22], reads: [16, 24] },
  { part: "night", ne: "रात", hours: [22, 4], reads: [19, 6] },
]

const isWithin = (hour: number, [from, until]: Hours) =>
  from < until ? hour >= from && hour < until : hour >= from || hour < until

/** Every word that is read, without the ँ and ं that are often left out. */
const WORDS: readonly [reads: Hours, words: string][] = [
  [DAY_PARTS[0].reads, "बिहान बिहानी बिहानै विहान विहानी"],
  [DAY_PARTS[1].reads, "दिउसो दिउसै"],
  [DAY_PARTS[2].reads, "साझ साझपख साज"],
  [DAY_PARTS[3].reads, "बेलुकी बेलुका बेलुकि बेलुकै"],
  [DAY_PARTS[4].reads, "रात राति राती"],
  [[0, 1], "मध्यरात मध्यराति midnight"],
  [[12, 13], "मध्यान्ह मध्याह्न noon"],
  [[0, 12], "am पूर्वाह्न पूर्वान्ह"],
  // अपरान्ह is the afternoon, but nearly the same word stands for PM.
  [[12, 24], "pm अपरान्ह अपराह्न अपराह्ण"],
]

const plain = (word: string) => word.normalize("NFC").replace(/[ँं\u200c\u200d]/g, "")

const READS = new Map(
  WORDS.flatMap(([reads, words]) =>
    words.split(" ").map((word) => [plain(word), reads] as const)
  )
)

const pad = (n: number) => String(n).padStart(2, "0")

/** Reads the 24-hour value. Databases send seconds too, which are left out. */
function readValue(value: string | null | undefined) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d(?:\.\d+)?)?$/.exec(value ?? "")
  return match ? { hour: Number(match[1]), minute: match[2] } : null
}

/** The part of the day at an hour from 0 to 23. 19 is the "late-evening", बेलुकी. */
export function getDayPart(hour: number): DayPart {
  return DAY_PARTS.find(({ hours }) => isWithin(hour, hours))!.part
}

export interface NepaliTimeOptions {
  /** 12 hours with a word, by default, or 24 hours. */
  clock?: NepaliClock
}

/**
 * Writes a time such as "19:30" as "7:30 PM" or "बेलुकी ७:३०", or as "19:30" and
 * "१९:३०" with a clock of 24 hours. Returns "" if the value isn't a time.
 */
export function formatNepaliTime(
  value: string | null | undefined,
  locale: NepaliLocale = "en",
  { clock = 12 }: NepaliTimeOptions = {}
): string {
  const time = readValue(value)
  if (!time) return ""
  const { hour, minute } = time
  const digits =
    clock === 24 ? `${pad(hour)}:${minute}` : `${hour % 12 || 12}:${minute}`
  const text = locale === "ne" ? toDevanagariDigits(digits) : digits
  if (clock === 24) return text
  if (locale === "en") return `${text} ${hour < 12 ? "AM" : "PM"}`
  return `${DAY_PARTS.find(({ hours }) => isWithin(hour, hours))!.ne} ${text}`
}

/**
 * Every time that typed text may stand for, as 24-hour text. "साँझ ६ बजे" is one,
 * "७:००" is two, "07:00" and "19:00", and "बिहान १९:००" is none.
 */
export function findNepaliTimes(
  text: string,
  { clock = 12 }: NepaliTimeOptions = {}
): string[] {
  // Many type the Nepali sign ः for a colon.
  const typed = fromDevanagariDigits(text).toLowerCase().replace(/ः/g, ":").trim()
  const match =
    /^(\D*?)(?:(\d{1,2})(?:\s*[:.]\s*(\d{2}))?|(\d{1,2})(\d{2}))(?!\d)[:.]?(\D*)$/.exec(typed)
  if (!match) {
    // Two words say the time on their own.
    const reads = READS.get(plain(typed))
    return reads && reads[1] - reads[0] === 1 ? [`${pad(reads[0])}:00`] : []
  }
  const [, before, hours, minutes = "00", joinedHours, joinedMinutes, after] = match
  const hour = Number(hours ?? joinedHours)
  const minute = joinedMinutes ?? minutes
  if (hour > 23 || Number(minute) > 59) return []

  const word = plain(`${before} ${after}`)
    .replace(/बजे(को)?/, "")
    .replace(/\b([ap])\.?\s?m\b\.?/, "$1m")
    .trim()
    .replace(/को$/, "")
  const reads = READS.get(word)
  if (word && !reads) return []

  // 0 and 13 to 23 are only on a clock of 24 hours.
  const isSure = hour === 0 || hour > 12 || (clock === 24 && !reads)
  const candidates = isSure ? [hour] : [hour % 12, (hour % 12) + 12]
  return candidates
    .filter((candidate) => !reads || isWithin(candidate, reads))
    .map((candidate) => `${pad(candidate)}:${minute}`)
}

/**
 * Reads a typed time in either script: "10:30 AM", "बेलुका ७ बजे" and "19.30" are
 * "10:30", "19:00" and "19:30". Returns null for text that isn't a time, and
 * for "7:00", which may be the morning or the evening. `findNepaliTimes` gives both.
 */
export function parseNepaliTime(
  text: string,
  options?: NepaliTimeOptions
): string | null {
  const times = findNepaliTimes(text, options)
  return times.length === 1 ? times[0] : null
}
