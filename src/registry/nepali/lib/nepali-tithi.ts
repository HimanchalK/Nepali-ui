/**
 * The lunar day (tithi) at sunrise in Kathmandu, worked out as Nepal's
 * Panchanga committee requires: by the Surya Siddhanta, not by modern
 * astronomy, which gives another tithi on about one day in twelve. No tables.
 */

import {
  formatBSDate,
  inTimeZone,
  toDayNumber,
  type NepaliDayInfo,
  type NepaliDayNote,
  type NepaliLocale as Locale,
} from "@/registry/nepali/lib/nepali-date"
import { toDayInfo } from "@/registry/nepali/lib/nepali-day-info"

export interface Tithi {
  /** 1 to 30. 15 is Purnima, 30 is Aunsi. */
  number: number
  /** The bright half (1 to 15) or the dark half (16 to 30). */
  paksha: "shukla" | "krishna"
  /** Lunar month, 0 (Baishakh) to 11 (Chaitra). It begins after Purnima. */
  month: number
  /** In an extra month (adhik mas), which comes about every three years. */
  isAdhik: boolean
  /** The moment the next one begins, right to within a few minutes. */
  endsAt: Date
  /** It is also the tithi of the day before or after. */
  isRepeated: boolean
  /** The tithi that begins and ends before the next sunrise, on no day. */
  skipped?: number
  /** It changes so close to sunrise that a printed patro may differ. */
  isClose: boolean
}

const RADIANS = Math.PI / 180
const MS_PER_DAY = 86_400_000
/** Julian day of 1 January 1970. */
const UNIX_EPOCH = 2_440_587.5

// Surya Siddhanta, chapters 1 and 2. Turns in an age of 1,577,917,828 days,
// counted from midnight at Ujjain, 17/18 February 3102 BC.
const DAYS_IN_AGE = 1_577_917_828
const AGE_START = 588_465.5
const UJJAIN = 75.7683
const SUN_TURNS = 4_320_000
const MOON_TURNS = 57_753_336
/** The text has 488,203. Almanacs use this one, and so match the sky better. */
const MOON_APOGEE_TURNS = 488_199
const SUN_APOGEE = 77.29

const wrap = (degrees: number) => ((degrees % 360) + 360) % 360

const mean = (turns: number, days: number) =>
  360 * (((turns * days) / DAYS_IN_AGE) % 1)

/** Moves a mean place to the true one, by an epicycle of that many degrees. */
function correct(place: number, apogee: number, epicycle: number) {
  const sine = Math.sin((apogee - place) * RADIANS)
  const size = epicycle - Math.abs(sine) / 3
  return place + Math.asin((size / 360) * sine) / RADIANS
}

const daysOfAge = (julian: number) => julian - AGE_START + UJJAIN / 360

const sunAt = (julian: number) =>
  correct(mean(SUN_TURNS, daysOfAge(julian)), SUN_APOGEE, 14)

function moonAt(julian: number) {
  const days = daysOfAge(julian)
  const apogee = 90 + mean(MOON_APOGEE_TURNS, days)
  return correct(mean(MOON_TURNS, days), apogee, 32)
}

/** Degrees from the sun to the moon. A tithi is 12 of them. */
const elongation = (julian: number) => wrap(moonAt(julian) - sunAt(julian))

/** The moment near `guess` when the moon is `angle` degrees from the sun. */
function momentOf(angle: number, guess: number) {
  let julian = guess
  for (let i = 0; i < 8; i++) {
    julian -= (wrap(elongation(julian) - angle + 180) - 180) / 12.19
  }
  return julian
}

const LATITUDE = 27.7172
const LONGITUDE = 85.324
/** The sun's height at the sunrises printed in the Rashtriya Panchangam. */
const SUNRISE_HEIGHT = -0.55

/** Julian day of sunrise in Kathmandu, `day` days after 1 January 1970. */
function sunriseOf(day: number) {
  const sin = (degrees: number) => Math.sin(degrees * RADIANS)
  const cos = (degrees: number) => Math.cos(degrees * RADIANS)
  let julian = day + UNIX_EPOCH
  for (let i = 0; i < 3; i++) {
    const days = julian - 2_451_545
    const anomaly = 357.528 + 0.9856003 * days
    const meanSun = 280.46 + 0.9856474 * days
    const sun = meanSun + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly)
    const tilt = 23.439
    const ascension = Math.atan2(cos(tilt) * sin(sun), cos(sun)) / RADIANS
    const sine = sin(tilt) * sin(sun)
    const equationOfTime = wrap(meanSun - ascension + 180) - 180
    const halfDay =
      Math.acos(
        (sin(SUNRISE_HEIGHT) - sin(LATITUDE) * sine) /
          (cos(LATITUDE) * Math.sqrt(1 - sine * sine))
      ) / RADIANS
    julian =
      day + UNIX_EPOCH + 0.5 - (LONGITUDE + equationOfTime + halfDay) / 360
  }
  return julian
}

/** 0 to 29, at sunrise. */
const indexOf = (day: number) =>
  Math.floor(elongation(sunriseOf(day)) / 12)

/** Minutes within which a printed patro may round the other way. */
const CLOSE = 5

/** The tithi of a calendar day, which is the one at sunrise in Kathmandu. */
export function getTithi(date: Date): Tithi | null {
  // UTC maths on the day itself, so the time zone of the computer has no say.
  const day =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  if (Number.isNaN(day)) return null

  const sunrise = sunriseOf(day)
  const angle = elongation(sunrise)
  const index = Math.floor(angle / 12)
  const start = momentOf(index * 12, sunrise - (angle - index * 12) / 12.19)
  const end = momentOf(
    (index + 1) * 12,
    sunrise + ((index + 1) * 12 - angle) / 12.19
  )
  const next = (indexOf(day + 1) - index + 30) % 30

  // A lunar month is named after the sign the sun enters during it. One in
  // which it enters none is extra, and has the name of the month after it.
  const newMoon = momentOf(0, sunrise - angle / 12.19)
  const nextNewMoon = momentOf(0, newMoon + 29.53)
  const sign = Math.floor(wrap(sunAt(newMoon)) / 30)
  const isAdhik = sign === Math.floor(wrap(sunAt(nextNewMoon)) / 30)
  const isKrishna = index >= 15
  // In Nepal the dark half belongs to the month to come, but an extra month
  // is left whole.
  const month = (sign + (isKrishna && !isAdhik ? 1 : 0)) % 12

  const minutes = Math.min(sunrise - start, end - sunrise) * 1440
  return {
    number: index + 1,
    paksha: isKrishna ? "krishna" : "shukla",
    month,
    isAdhik,
    endsAt: new Date((end - UNIX_EPOCH) * MS_PER_DAY),
    isRepeated: next === 0 || indexOf(day - 1) === index,
    skipped: next === 2 ? ((index + 1) % 30) + 1 : undefined,
    isClose: minutes < CLOSE,
  }
}

const NAMES: Record<Locale, readonly string[]> = {
  en: [
    "Pratipada",
    "Dwitiya",
    "Tritiya",
    "Chaturthi",
    "Panchami",
    "Shashthi",
    "Saptami",
    "Ashtami",
    "Navami",
    "Dashami",
    "Ekadashi",
    "Dwadashi",
    "Trayodashi",
    "Chaturdashi",
    "Purnima",
    "Aunsi",
  ],
  ne: [
    "प्रतिपदा",
    "द्वितीया",
    "तृतीया",
    "चतुर्थी",
    "पञ्चमी",
    "षष्ठी",
    "सप्तमी",
    "अष्टमी",
    "नवमी",
    "दशमी",
    "एकादशी",
    "द्वादशी",
    "त्रयोदशी",
    "चतुर्दशी",
    "पूर्णिमा",
    "औंसी",
  ],
}

/** "Ekadashi" or "एकादशी", for a number from 1 to 30. */
export function tithiName(number: number, locale: Locale = "en"): string {
  return NAMES[locale][number === 30 ? 15 : (number - 1) % 15]
}

const MONTHS: Record<Locale, readonly string[]> = {
  en: [
    "Baishakh",
    "Jestha",
    "Ashadh",
    "Shrawan",
    "Bhadra",
    "Ashwin",
    "Kartik",
    "Marga",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
  ],
  ne: [
    "वैशाख",
    "ज्येष्ठ",
    "आषाढ",
    "श्रावण",
    "भाद्र",
    "आश्विन",
    "कार्तिक",
    "मार्ग",
    "पौष",
    "माघ",
    "फाल्गुन",
    "चैत्र",
  ],
}

const WORDS = {
  en: { adhik: "Adhik", shukla: "Shukla", krishna: "Krishna" },
  ne: { adhik: "अधिक", shukla: "शुक्ल", krishna: "कृष्ण" },
}

/** "Kartik Krishna Chaturdashi" or "कार्तिक कृष्ण चतुर्दशी". */
export function formatTithi(tithi: Tithi, locale: Locale = "en"): string {
  const words = WORDS[locale]
  return [
    tithi.isAdhik && words.adhik,
    MONTHS[locale][tithi.month],
    words[tithi.paksha],
    tithiName(tithi.number, locale),
  ]
    .filter(Boolean)
    .join(" ")
}

/** "until 10:54 AM, then Aunsi", by the clock in Nepal. */
function whenItEnds(date: Date, tithi: Tithi, locale: Locale) {
  const ne = locale === "ne"
  const ends = inTimeZone(tithi.endsAt, "Asia/Kathmandu")
  const isTomorrow = toDayNumber(ends) > toDayNumber(date)
  const tomorrow = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  if (tithi.isRepeated && getTithi(tomorrow)?.number === tithi.number) {
    return ne ? "दिनभर, र भोलि पनि" : "all day, and tomorrow too"
  }
  const next = tithiName((tithi.number % 30) + 1, locale)
  if (ne) {
    const time = formatBSDate(ends, "H:mm", "ne")
    return `${isTomorrow ? "भोलि बिहान " : ""}${time} सम्म, त्यसपछि ${next}`
  }
  const time = formatBSDate(ends, "h:mm a")
  return `until ${time}${isTomorrow ? " tomorrow" : ""}, then ${next}`
}

/** For `dayInfo` of the calendars: the tithi under the date, and its details. */
export function tithiInfo(
  date: Date,
  locale: Locale
): NepaliDayInfo | undefined {
  const tithi = getTithi(date)
  if (!tithi) return undefined
  const ne = locale === "ne"
  const notes: NepaliDayNote[] = [
    {
      kind: "tithi",
      text: formatTithi(tithi, locale),
      detail: whenItEnds(date, tithi, locale),
    },
  ]
  if (tithi.skipped) {
    const name = tithiName(tithi.skipped, locale)
    notes.push({
      kind: "none",
      text: ne
        ? `${name} क्षय: भोलिको सूर्योदयअघि नै सकिन्छ।`
        : `${name} is skipped: it is over before the next sunrise.`,
    })
  }
  if (tithi.isClose) {
    notes.push({
      kind: "none",
      text: ne
        ? "सूर्योदय नजिकै फेरिने भएकाले छापिएको पात्रोमा फरक हुन सक्छ।"
        : "It changes close to sunrise, so a printed patro may differ.",
    })
  }
  return { ...toDayInfo(notes), tithi: tithiName(tithi.number, locale) }
}
