import {
  fromDevanagariDigits,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-digits"

export type NepaliLocale = "en" | "ne"

/** Digits in a National Identity Number. */
export const NATIONAL_ID_LENGTH = 10

/**
 * Puts the dashes into the digits so far: "1234" is "123-4", and all ten are
 * "123-456-789-0". The form of the Department of National ID and Civil
 * Registration asks for them there. Extra digits stay at the end.
 */
export function groupNationalId(
  digits: string,
  locale: NepaliLocale = "en"
): string {
  const text = [
    digits.slice(0, 3),
    digits.slice(3, 6),
    digits.slice(6, 9),
    digits.slice(9),
  ]
    .filter(Boolean)
    .join("-")
  return locale === "ne" ? toDevanagariDigits(text) : text
}

/**
 * Reads a number in either script, with or without dashes and spaces. Returns
 * its ten digits as "1234567890", or null. Only the shape is checked: nothing
 * here can know whether the number was given to anyone.
 */
export function parseNationalId(text: string | null | undefined): string | null {
  // Copied text brings long dashes and invisible direction marks.
  const digits = fromDevanagariDigits(text ?? "").replace(
    /[\s\u200b-\u200f\u2010-\u2015\u2212\u202a-\u202e\u2066-\u2069-]/g,
    ""
  )
  return digits.length === NATIONAL_ID_LENGTH && /^\d+$/.test(digits)
    ? digits
    : null
}

/** "123-456-789-0", or "" for anything that is not a whole number. */
export function formatNationalId(
  id: string | null | undefined,
  locale: NepaliLocale = "en"
): string {
  return groupNationalId(parseNationalId(id) ?? "", locale)
}

/**
 * "•••-•••-789-0", to show a saved number without giving it away. Returns ""
 * for anything that is not a whole number.
 */
export function maskNationalId(
  id: string | null | undefined,
  locale: NepaliLocale = "en"
): string {
  const text = formatNationalId(id, locale)
  return text && `•••-•••-${text.slice(8)}`
}
