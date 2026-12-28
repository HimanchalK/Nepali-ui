import { preetiToUnicode } from "@/registry/nepali/lib/nepali-preeti"

/** Web and email addresses, which are never in Preeti. */
const ADDRESS = /(https?:\/\/\S+|www\.\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/

/** Nobody writes a longer word, and it could take seconds to convert. */
const LONGEST_WORD = 200

const LETTERS = "(?:[क-ह]़?्[\\u200c\\u200d]?)*[क-ह]़?"
/** Signs only where they can be written, and nothing left of the old keys. */
const WELL_FORMED = new RegExp(
  `^(?:(?:${LETTERS}[ा-ौ]?|[अ-औ])[ँंः]?)+[^\\p{L}\\p{M}\\p{N}]*$`,
  "u"
)

/** and/or, Name/Address. In Preeti "/" is र, but seldom between such words. */
const EITHER_OR = /^(?:[a-z]+(?:\/[a-z]+)+|[A-Z][a-z]*(?:\/[A-Z][a-z]*)+)$/
/** don't, it's */
const SHORT_FORM = /'(?:s|t|re|ve|ll|d|m)$/i

const convertWord = (word: string) =>
  word
    .split(ADDRESS)
    .map((part, i) => (i % 2 ? part : preetiToUnicode(part)))
    .join("")

/**
 * What shows that a word is in Preeti: a sign or a number between its letters,
 * if it is also a possible word once converted. Undefined if nothing does.
 */
function markOf(word: string): "sign" | "number" | undefined {
  if (word.length > LONGEST_WORD || ADDRESS.test(word)) return
  const bare = word.replace(/^["'“‘(]+/, "").replace(/["'”’).,;:!?]+$/, "")
  if (!/[A-Za-z]/.test(bare) || EITHER_OR.test(bare) || SHORT_FORM.test(bare))
    return
  const mark = /[^A-Za-z0-9.,-]/.test(bare)
    ? "sign"
    : /[A-Za-z]\d|\d[A-Za-z]/.test(bare)
      ? "number"
      : undefined
  // A virama at the end is fine if it was typed, as in "5g\".
  const converted = mark && preetiToUnicode(bare.replace(/\\$/, ""))
  return converted && WELL_FORMED.test(converted) ? mark : undefined
}

/**
 * Whether text looks like it was typed in the Preeti font: "g]kfn ;/sf/" does.
 * A guess, from the words with a sign or a number in them. A word of letters
 * alone, such as "gfd", could be anything, and Unicode is never Preeti.
 */
export function looksLikePreeti(text: string): boolean {
  if (/[\u0900-\u097f]/.test(text)) return false
  const words = text.split(/\s+/).filter((word) => /[A-Za-z]/.test(word))
  const marks = words.map(markOf).filter(Boolean)
  return marks.includes("sign") && marks.length >= words.length * 0.3
}

/** A line of several words, none of which shows that it is in Preeti. */
function isOtherText(line: string) {
  const words = line.split(/\s+/).filter((word) => /[A-Za-z]/.test(word))
  return words.length > 3 && !words.some(markOf)
}

/**
 * `preetiToUnicode` for text from a document: web and email addresses stay as
 * they are. With `keepEnglish`, so do lines that look like English.
 */
export function convertPreeti(
  text: string,
  { keepEnglish = false }: { keepEnglish?: boolean } = {}
): string {
  return text
    .split("\n")
    .map((line) =>
      keepEnglish && isOtherText(line)
        ? line
        : line
            .split(/(\s+)/)
            .map((word) => (word.length > LONGEST_WORD ? word : convertWord(word)))
            .join("")
    )
    .join("\n")
}
