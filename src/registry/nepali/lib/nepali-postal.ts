import {
  DISTRICTS,
  MUNICIPALITIES,
  type District,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import {
  OLD_POSTAL_DISTRICTS,
  POSTAL_ROWS,
} from "@/registry/nepali/lib/nepali-postal-data"

// 30608 is province 3, district 06 and local level 08. The ward can follow:
// 3060816. The codes of 1991, such as 44600, belonged to post offices.

const CODES = new Map<number, string>()
const PLACES = new Map<string, number>()
for (const [prefix, ...municipalities] of POSTAL_ROWS) {
  municipalities.forEach((id, i) => {
    const code = `${prefix}${String(i + 1).padStart(2, "0")}`
    CODES.set(id, code)
    PLACES.set(code, id)
  })
}

const findMunicipality = (id?: number) =>
  MUNICIPALITIES.find((place) => place.id === id)

/**
 * The postal code of an address: "30608" for Kathmandu. With `ward` it has the
 * ward too, if there is one: "3060816". Nothing without a municipality.
 */
export function getPostalCode(
  { municipality, ward }: NepaliAddress,
  { ward: withWard = false }: { ward?: boolean } = {}
): string | undefined {
  const place = findMunicipality(municipality)
  const code = place && CODES.get(place.id)
  return code && withWard && ward && ward <= place.wards
    ? code + String(ward).padStart(2, "0")
    : code
}

/** The digits of a code as people type it: "३०६०८-१६" is "3060816". */
export const toPostalDigits = (text: string) =>
  fromDevanagariDigits(text).replace(/\D/g, "")

/**
 * The address of a postal code with 5 or 7 digits, in either script. Null if no
 * place has it, and for the codes that were in use before 2025.
 */
export function parsePostalCode(text: string): NepaliAddress | null {
  const digits = toPostalDigits(text)
  if (digits.length !== 5 && digits.length !== 7) return null
  const place = findMunicipality(PLACES.get(digits.slice(0, 5)))
  if (!place) return null
  const { province } = DISTRICTS.find(({ id }) => id === place.district)!
  const address = { province, district: place.district, municipality: place.id }
  if (digits.length === 5) return address
  const ward = Number(digits.slice(5))
  return ward >= 1 && ward <= place.wards ? { ...address, ward } : null
}

/** The last district of each region that the old codes start with, 1 to 5. */
const REGION_ENDS = [9, 24, 40, 59, 75]

/**
 * The district of a code from before 2025: 44600 was Kathmandu. There are two
 * if it was divided since. Empty for anything else, and for the few numbers
 * that are a new code today: 10101 was in Darchula, and is now in Taplejung.
 */
export function getOldPostalDistricts(text: string): District[] {
  const digits = toPostalDigits(text)
  if (digits.length !== 5 || PLACES.has(digits)) return []
  const number = Number(digits.slice(1, 3))
  const region = REGION_ENDS.findIndex((end) => number <= end) + 1
  if (number < 1 || region !== Number(digits[0])) return []
  const ids = OLD_POSTAL_DISTRICTS[number - 1]
  return DISTRICTS.filter(({ id }) => ids.includes(id))
}
