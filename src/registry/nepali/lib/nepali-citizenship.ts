import { DISTRICT_ROWS } from "@/registry/nepali/lib/nepali-address-data"
import { fromDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"

type Names = Record<"en" | "ne", string>

/** The kinds of the Citizenship Act and Rules of 2063. */
export const CITIZENSHIP_TYPES = [
  { value: "descent", name: { en: "By descent", ne: "वंशजको नाताले" } },
  { value: "birth", name: { en: "By birth", ne: "जन्मको आधारमा" } },
  { value: "naturalized", name: { en: "Naturalized", ne: "अङ्गीकृत" } },
  {
    value: "matrimonial",
    name: { en: "Naturalized by marriage", ne: "वैवाहिक अङ्गीकृत" },
  },
  { value: "non-resident", name: { en: "Non-resident", ne: "गैरआवासीय" } },
] as const

export type CitizenshipType = (typeof CITIZENSHIP_TYPES)[number]["value"]

/** What a form asks of a certificate. Anything not filled in yet is missing. */
export interface NepaliCitizenship {
  /** As on the certificate, tidied, in English digits. */
  number?: string
  /** `value` of a `CitizenshipDistrict`. */
  district?: string
  /** Local midnight of the day of issue. */
  issuedOn?: Date
  type?: CitizenshipType
}

export interface CitizenshipDistrict {
  /**
   * For a district of today its id in the address lists, as text: "27". For one
   * that is no more, its old name: "former-rukum". Neither ever changes.
   */
  value: string
  name: Names
  /** Only for a district that is no more: what became of it. */
  former?: Names
  /** Other names and spellings to find it by. */
  keywords?: readonly string[]
}

/**
 * Districts that were on the map of 1962 to 2015 and are no more. The districts
 * before 1962 were others altogether, and are not here.
 */
const FORMER: readonly CitizenshipDistrict[] = [
  {
    value: "former-nawalparasi",
    name: { en: "Nawalparasi", ne: "नवलपरासी" },
    former: {
      en: "Former district, now East and West",
      ne: "साविक जिल्ला, अहिले पूर्व र पश्चिम",
    },
  },
  {
    value: "former-rukum",
    name: { en: "Rukum", ne: "रुकुम" },
    former: {
      en: "Former district, now East and West",
      ne: "साविक जिल्ला, अहिले पूर्व र पश्चिम",
    },
  },
  {
    value: "former-tibrikot",
    name: { en: "Tibrikot", ne: "तिब्रिकोट" },
    former: {
      en: "Former district, until 1975",
      ne: "साविक जिल्ला, सन् १९७५ सम्म",
    },
  },
]

/** By id. The names of the Constitution, and spellings on older papers. */
const KEYWORDS: Record<number, readonly string[]> = {
  13: ["Terhathum"],
  20: ["Dhanusa"],
  28: ["Kabhre", "Kavre", "काभ्रे"],
  30: ["Makawanpur"],
  43: ["Nawalpur", "नवलपुर", "Bardaghat Susta East", "बर्दघाट सुस्ता पूर्व"],
  47: ["Kapilbastu"],
  48: ["Parasi", "परासी", "Bardaghat Susta West", "बर्दघाट सुस्ता पश्चिम"],
  56: ["Eastern Part", "पूर्वी भाग"],
  59: ["Western Part", "पश्चिम भाग"],
  60: ["Sallyan"],
}

/** The 77 districts of today, and the former ones on older certificates. */
export const CITIZENSHIP_DISTRICTS: readonly CitizenshipDistrict[] = [
  ...FORMER,
  ...DISTRICT_ROWS.map(([id, , en, ne]) => ({
    value: String(id),
    name: { en, ne },
    keywords: KEYWORDS[id],
  })),
]

/** The district a value stands for: "27" is Kathmandu. */
export const getCitizenshipDistrict = (value?: string | null) =>
  CITIZENSHIP_DISTRICTS.find((district) => district.value === value)

/**
 * The number as written, with English digits, plain dashes and slashes, and no
 * spare spaces: "२७ – ०१ – ७० – ०१२३४" becomes "27-01-70-01234". Nothing else
 * changes, because there is no one format to bring it into.
 */
export function tidyCitizenshipNumber(text: string): string {
  return fromDevanagariDigits(text.normalize("NFC"))
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2044\u2215\uff0f।]/g, "/")
    .replace(/\s+/g, " ")
    .replace(/ ?([-/]) ?/g, "$1")
    .trim()
}

/**
 * Whether the text could be a number at all: it has a digit, and only letters,
 * digits and the signs found between them. It does not say that a certificate
 * with this number exists, or that the number is right.
 */
export function couldBeCitizenshipNumber(text: string): boolean {
  const number = tidyCitizenshipNumber(text)
  return /\d/.test(number) && /^[\p{L}\p{M}\d\s./,:()-]+$/u.test(number)
}
