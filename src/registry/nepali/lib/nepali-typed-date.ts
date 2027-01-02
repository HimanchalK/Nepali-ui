import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"

/**
 * Puts typed digits in the form 2081-01-15: "2081" becomes "2081-", and a month
 * or day that can only have one digit gets its zero. Text it can't follow, such
 * as "15-01-2081", is returned as it is.
 */
export function addDashes(text: string): string {
  // A space at the end counts: it ends a month, as in "2081 1 15".
  const match = /^(\d{4})(.*)$/.exec(text.trimStart())
  if (!match) return text
  const [, year, rest] = match

  // A separator ends a month of one digit. Others are already there.
  const [, month, ended, day] = /^\D*(\d{0,2})(\D*)(\d{0,2})/.exec(rest)!
  if (!month) return `${year}-`
  if (month.length === 1 && month < "2" && !(ended && month === "1")) {
    return `${year}-${month}`
  }
  const lastDay = day.length === 1 && day > "3" ? `0${day}` : day
  return `${year}-${month.padStart(2, "0")}-${lastDay}`
}

/** Nothing is missing, so if this is no date, it is a mistake. "2081-01-3" may become the 30th. */
export const isWhole = (text: string) =>
  /^\s*\d{4}\D+\d{1,2}\D+\d{2}|^(\D*\d){8}/.test(fromDevanagariDigits(text))
