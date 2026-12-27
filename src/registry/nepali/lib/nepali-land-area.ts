import { groupDigits, type NepaliLocale } from "@/registry/nepali/lib/nepali-amount"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"

export type { NepaliLocale }

/** Ropani in the hills and the Kathmandu Valley, bigha in the Terai. */
export type LandSystem = "hills" | "terai"

export type LandUnit =
  | "ropani"
  | "aana"
  | "paisa"
  | "daam"
  | "bigha"
  | "kattha"
  | "dhur"

/** How much there is of each unit, such as `{ ropani: 2, aana: 4 }`. */
export type LandParts = Partial<Record<LandUnit, number>>

/** The units of each system, from the largest to the smallest. */
export const LAND_SYSTEMS: Record<LandSystem, LandUnit[]> = {
  hills: ["ropani", "aana", "paisa", "daam"],
  terai: ["bigha", "kattha", "dhur"],
}

/**
 * Square feet in each unit. A computer holds all of these numbers exactly,
 * down to the daam, which is why an area is kept in square feet.
 */
export const LAND_UNITS: Record<LandUnit, { squareFeet: number } & Record<NepaliLocale, string>> = {
  ropani: { squareFeet: 5476, en: "ropani", ne: "रोपनी" },
  aana: { squareFeet: 342.25, en: "aana", ne: "आना" },
  paisa: { squareFeet: 85.5625, en: "paisa", ne: "पैसा" },
  daam: { squareFeet: 21.390625, en: "daam", ne: "दाम" },
  bigha: { squareFeet: 72900, en: "bigha", ne: "बिघा" },
  kattha: { squareFeet: 3645, en: "kattha", ne: "कठ्ठा" },
  dhur: { squareFeet: 182.25, en: "dhur", ne: "धुर" },
}

/** From the foot of exactly 0.3048 metres. */
export const SQUARE_METRES_PER_SQUARE_FOOT = 0.09290304

const isArea = (area: number | null | undefined): area is number =>
  area != null && Number.isFinite(area) && area >= 0

type AreaUnit = LandUnit | "square-feet" | "square-metres"

const sizeOf = (unit: AreaUnit) =>
  unit === "square-feet"
    ? 1
    : unit === "square-metres"
      ? 1 / SQUARE_METRES_PER_SQUARE_FOOT
      : LAND_UNITS[unit].squareFeet

/** `convertLandArea(1, "bigha", "ropani")` is 13.3126… Nothing is rounded. */
export function convertLandArea(amount: number, from: AreaUnit, to: AreaUnit) {
  return (amount * sizeOf(from)) / sizeOf(to)
}

/**
 * Square feet in an area given by its units: `{ ropani: 2, aana: 4 }` is 12321.
 * It may have more of a unit than fits, such as 20 aana.
 */
export function joinLandArea(parts: LandParts): number {
  const units = Object.keys(parts) as LandUnit[]
  const sum = units.reduce(
    (total, unit) => total + (parts[unit] ?? 0) * LAND_UNITS[unit].squareFeet,
    0
  )
  // Takes off the noise of decimals such as 0.1. A hundredth of a daam has 8.
  return Number(sum.toFixed(8))
}

/**
 * Splits square feet into the units of a system: 12321 is 2 ropani, 4 aana,
 * 0 paisa and 0 daam. Only the smallest unit has decimals, and rounding it up
 * carries over to the larger ones.
 */
export function splitLandArea(
  area: number,
  system: LandSystem = "hills",
  decimals = 2
): LandParts {
  const units = LAND_SYSTEMS[system]
  const smallest = LAND_UNITS[units.at(-1)!].squareFeet
  const scale = 10 ** decimals
  let left = Math.round((area / smallest) * scale)
  const parts: LandParts = {}
  for (const unit of units.slice(0, -1)) {
    const size = (LAND_UNITS[unit].squareFeet / smallest) * scale
    parts[unit] = Math.floor(left / size)
    left %= size
  }
  parts[units.at(-1)!] = left / scale
  return parts
}

/**
 * "2-4-1-3", as on land papers: ropani, aana, paisa and daam, or bigha, kattha
 * and dhur. Returns "" for a missing or negative area.
 */
export function formatLandArea(
  area: number | null | undefined,
  system: LandSystem = "hills",
  locale: NepaliLocale = "en"
): string {
  if (!isArea(area)) return ""
  const parts = splitLandArea(area, system)
  const text = LAND_SYSTEMS[system].map((unit) => parts[unit]).join("-")
  return locale === "ne" ? toDevanagariDigits(text) : text
}

/**
 * "2 ropani 4 aana 1 paisa 3 daam", or "२ रोपनी ४ आना १ पैसा ३ दाम". Units with
 * nothing in them are left out.
 */
export function landAreaInWords(
  area: number | null | undefined,
  system: LandSystem = "hills",
  locale: NepaliLocale = "en"
): string {
  if (!isArea(area)) return ""
  const units = LAND_SYSTEMS[system]
  const parts = splitLandArea(area, system)
  const filled = units.filter((unit) => parts[unit])
  return (filled.length ? filled : units.slice(0, 1))
    .map((unit) => `${groupDigits(String(parts[unit]), locale)} ${LAND_UNITS[unit][locale]}`)
    .join(" ")
}

const rounded = (amount: number, locale: NepaliLocale) =>
  groupDigits(String(Number(amount.toFixed(2))), locale)

/** "12,470.73 sq ft" or "१२,४७०.७३ वर्ग फिट", rounded to two decimals. */
export function formatSquareFeet(
  area: number | null | undefined,
  locale: NepaliLocale = "en"
): string {
  if (!isArea(area)) return ""
  return `${rounded(area, locale)} ${locale === "ne" ? "वर्ग फिट" : "sq ft"}`
}

/** The same area, still given in square feet, as "1,158.57 sq m". */
export function formatSquareMetres(
  area: number | null | undefined,
  locale: NepaliLocale = "en"
): string {
  if (!isArea(area)) return ""
  const metres = area * SQUARE_METRES_PER_SQUARE_FOOT
  return `${rounded(metres, locale)} ${locale === "ne" ? "वर्ग मिटर" : "sq m"}`
}
