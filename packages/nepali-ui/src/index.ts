// What the package promises: the functions that the documentation teaches.
export { toAD, toBS } from "./convert"

export {
  BS_MAX_YEAR,
  BS_MIN_YEAR,
  BS_MONTHS,
  convertADToBS,
  convertBSToAD,
  formatBSDate,
  getDaysInBSMonth,
  inTimeZone,
  isCalculatedBSYear,
  parseBSDate,
  toDateText,
  toRangeText,
  type BSDate,
  type DateCalendar,
  type DateRangeText,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
export { getPresetRange, type RangePreset } from "@/registry/nepali/lib/nepali-date-ranges"
export { formatRelativeTime } from "@/registry/nepali/lib/nepali-relative-time"
export * from "@/registry/nepali/lib/nepali-time"
export {
  formatFiscalPeriod,
  formatFiscalYear,
  getFiscalDate,
  getFiscalPeriod,
  type FiscalPeriod,
} from "@/registry/nepali/lib/nepali-fiscal-year"

export { getHolidays, holidayStatus } from "@/registry/nepali/lib/nepali-holidays"
export { getFestivals } from "@/registry/nepali/lib/nepali-festivals"
export { formatTithi, getTithi } from "@/registry/nepali/lib/nepali-tithi"
export { findLongWeekends } from "@/registry/nepali/lib/nepali-long-weekends"
export { countLeaveDays, type LeavePolicy } from "@/registry/nepali/lib/nepali-leave"
export { getOpeningDays, getOpeningState } from "@/registry/nepali/lib/nepali-opening-hours"

export * from "@/registry/nepali/lib/nepali-digits"
export {
  amountInWords,
  formatAmount,
  formatCompactAmount,
  parseAmount,
} from "@/registry/nepali/lib/nepali-amount"
export { getReceiptTotals } from "@/registry/nepali/lib/nepali-receipt"
export {
  fetchExchangeRates,
  fromRupees,
  toRupees,
} from "@/registry/nepali/lib/nepali-exchange-rates"
export {
  convertLandArea,
  formatLandArea,
  formatSquareFeet,
  formatSquareMetres,
  joinLandArea,
  landAreaInWords,
  splitLandArea,
} from "@/registry/nepali/lib/nepali-land-area"

export { formatPhone, isMobilePhone, parsePhone } from "@/registry/nepali/lib/nepali-phone"
export {
  formatNationalId,
  maskNationalId,
  parseNationalId,
} from "@/registry/nepali/lib/nepali-national-id"
export {
  CITIZENSHIP_TYPES,
  getCitizenshipDistrict,
  tidyCitizenshipNumber,
} from "@/registry/nepali/lib/nepali-citizenship"
export {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  formatNepaliAddress,
  formatShortAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
export { getPostalCode, parsePostalCode } from "@/registry/nepali/lib/nepali-postal"

export { preetiToUnicode, unicodeToPreeti } from "@/registry/nepali/lib/nepali-preeti"
export { convertPreeti, looksLikePreeti } from "@/registry/nepali/lib/nepali-preeti-detect"
export { toNepaliText, transliterate } from "@/registry/nepali/lib/nepali-text"
export { nepaliSlug, toRomanNepali } from "@/registry/nepali/lib/nepali-slug"
export { firstLetter, getInitials } from "@/registry/nepali/lib/nepali-initials"
export { compareNepali, sortNepali } from "@/registry/nepali/lib/nepali-sort"
export {
  createSearchIndex,
  searchIndex,
  searchNepali,
} from "@/registry/nepali/lib/nepali-search"
export { countSms, findSmsUnicode, toPlainSms } from "@/registry/nepali/lib/nepali-sms"
