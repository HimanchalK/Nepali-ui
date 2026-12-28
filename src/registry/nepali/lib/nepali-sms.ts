/** The plain alphabet of text messages: 3GPP TS 23.038, 6.2.1. */
const PLAIN = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?" +
    "¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà"
)

/** These are sent as two characters: 3GPP TS 23.038, 6.2.1.1. */
const DOUBLE = new Set("^{}\\[~]|€\f")

const isPlain = (text: string) =>
  [...text].every((char) => PLAIN.has(char) || DOUBLE.has(char))

/** Forms send a line break as two characters, but show it as one. */
const joinBreaks = (text: string) => text.replace(/\r\n/g, "\n")

export interface SmsCount {
  /** One character outside the plain alphabet turns the whole message. */
  isUnicode: boolean
  /** How many messages it is sent as. 0 for an empty text. */
  parts: number
  /** Characters that still fit into the last part. */
  left: number
  /**
   * The parts with providers that count every character outside ASCII, such as
   * é and €, as Unicode. Never fewer than `parts`.
   */
  strictParts: number
}

function fill(text: string, isUnicode: boolean) {
  const [single, split] = isUnicode ? [70, 67] : [160, 153]
  const sizes = [...text].map((char) =>
    isUnicode ? char.length : DOUBLE.has(char) ? 2 : 1
  )
  const total = sizes.reduce((sum, size) => sum + size, 0)
  if (total <= single) return { parts: total ? 1 : 0, left: single - total }

  let parts = 1
  let used = 0
  for (const size of sizes) {
    // A character of two is not cut in half, so the part before stays short.
    if (used + size > split) {
      parts++
      used = 0
    }
    used += size
  }
  return { parts, left: split - used }
}

/** Counts the parts of a text message, by the rules of the standard. */
export function countSms(text: string): SmsCount {
  const message = joinBreaks(text)
  const isUnicode = !isPlain(message)
  const count = fill(message, isUnicode)
  const isAscii = !/[^\x00-\x7f]/.test(message)
  return {
    isUnicode,
    ...count,
    strictParts: isUnicode || isAscii ? count.parts : fill(message, true).parts,
  }
}

/** What people see as one character: a flag is two, and an emoji may be more. */
function splitCharacters(text: string): string[] {
  if (typeof Intl.Segmenter === "undefined") return [...text]
  const parts = new Intl.Segmenter(undefined, { granularity: "grapheme" })
  return Array.from(parts.segment(text), ({ segment }) => segment)
}

/** The characters that make a message Unicode, once each. */
export function findSmsUnicode(text: string): string[] {
  const characters = splitCharacters(joinBreaks(text))
  return [...new Set(characters.filter((char) => !isPlain(char)))]
}

/**
 * Replaces the quotes, dashes and spaces that Word and phones put in. A text
 * that would still be Unicode comes back as it was, so Nepali is never changed.
 */
export function toPlainSms(text: string): string {
  const plain = text
    .replace(/[‘’‚‛′ʼ`´]/g, "'")
    .replace(/[“”„‟″«»]/g, '"')
    .replace(/[\p{Pd}−•]/gu, "-")
    .replace(/…/g, "...")
    .replace(/[\p{Zs}\t]/gu, " ")
    .replace(/[\u2028\u2029]/g, "\n")
    // Characters without a shape, such as a zero-width space.
    .replace(/\p{Cf}/gu, "")
  return isPlain(plain) ? plain : text
}
