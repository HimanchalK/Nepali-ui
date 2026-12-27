import {
  convertADToBS,
  parseBSDate,
  toDayNumber,
  type NepaliDayInfo,
  type NepaliDayNote,
  type NepaliLocale,
} from "@/registry/nepali/lib/nepali-date"
import { toDayInfo } from "@/registry/nepali/lib/nepali-day-info"

export interface Festival {
  id: string
  name: { en: string; ne: string }
  date: Date
  /** Id of the public holiday it falls in, in `nepali-holidays`. */
  holiday?: string
  /** That holiday has another name, so both are worth showing. */
  hasOwnName: boolean
}

type Entry = [
  day: string,
  id: string,
  en: string,
  ne: string,
  holiday?: string,
  hasOwnName?: boolean,
]

/**
 * The days festivals are kept on, by BS year, from the Rashtriya Panchangam of
 * the Panchanga committee. These are not worked out from the tithi: Laxmi Puja
 * goes by the evening and Shivaratri by midnight, so the tithi at sunrise
 * gives another day. Add a year when its almanac is published, not before.
 */
const YEARS: Readonly<Record<number, readonly Entry[]>> = {
  2083: [
    ["01-01", "new-year", "Nepali New Year", "नयाँ वर्ष", "new-year"],
    ["01-04", "mata-tirtha-aunsi", "Mata Tirtha Aunsi", "मातातीर्थ औंसी"],
    ["01-07", "akshaya-tritiya", "Akshaya Tritiya", "अक्षय तृतीया"],
    ["01-18", "buddha-jayanti", "Buddha Jayanti", "बुद्ध जयन्ती", "buddha-jayanti"],
    ["01-18", "ubhauli", "Ubhauli", "उभौली पर्व", "buddha-jayanti"],
    ["03-06", "sithi-nakha", "Sithi Nakha", "सिठी नखः"],
    ["03-06", "bhoto-jatra", "Bhoto Jatra", "भोटो जात्रा", "bhoto-jatra"],
    ["03-11", "nirjala-ekadashi", "Nirjala Ekadashi", "निर्जला एकादशी"],
    ["03-15", "ropain", "Asar 15, Paddy Day", "असार १५, धान दिवस"],
    ["04-01", "saune-sankranti", "Saune Sankranti", "साउने सङ्क्रान्ति"],
    ["04-09", "harishayani-ekadashi", "Harishayani Ekadashi", "हरिशयनी एकादशी"],
    ["04-13", "guru-purnima", "Guru Purnima", "गुरु पूर्णिमा"],
    ["04-15", "kheer-khane-din", "Kheer Khane Din", "खीर खाने दिन"],
    ["04-26", "gathemangal", "Gathemangal", "गठेमङ्गल (घण्टाकर्ण)"],
    ["05-01", "nag-panchami", "Nag Panchami", "नागपञ्चमी"],
    ["05-12", "janai-purnima", "Janai Purnima", "जनै पूर्णिमा", "raksha-bandhan", true],
    ["05-12", "raksha-bandhan", "Raksha Bandhan", "रक्षाबन्धन", "raksha-bandhan"],
    ["05-13", "gai-jatra", "Gai Jatra", "गाईजात्रा", "gai-jatra"],
    ["05-19", "janmashtami", "Krishna Janmashtami", "श्रीकृष्ण जन्माष्टमी", "janmashtami"],
    ["05-19", "gaura", "Gaura", "गौरा पर्व", "gaura"],
    ["05-26", "kushe-aunsi", "Kushe Aunsi", "कुशे औंसी"],
    ["05-28", "dar-khane-din", "Dar Khane Din", "दर खाने दिन"],
    ["05-29", "teej", "Haritalika Teej", "हरितालिका तीज", "teej"],
    ["05-29", "ganesh-chaturthi", "Ganesh Chaturthi", "गणेश चतुर्थी"],
    ["05-30", "rishi-panchami", "Rishi Panchami", "ऋषिपञ्चमी"],
    ["06-01", "vishwakarma-puja", "Vishwakarma Puja", "विश्वकर्मा पूजा"],
    ["06-09", "indra-jatra", "Indra Jatra", "इन्द्रजात्रा", "indra-jatra"],
    ["06-11", "sorha-shraddha", "Sorha Shraddha begins", "सोह्र श्राद्ध सुरु"],
    ["06-18", "jitiya", "Jitiya", "जितिया पर्व", "jitiya"],
    ["06-24", "pitri-visarjan", "Sorha Shraddha ends", "सोह्र श्राद्ध समाप्ति"],
    ["06-25", "ghatasthapana", "Ghatasthapana", "घटस्थापना", "ghatasthapana"],
    ["06-31", "fulpati", "Fulpati", "फूलपाती", "dashain", true],
    ["07-01", "maha-ashtami", "Maha Ashtami", "महाअष्टमी", "dashain", true],
    ["07-03", "maha-navami", "Maha Navami", "महानवमी", "dashain", true],
    ["07-04", "vijaya-dashami", "Vijaya Dashami", "विजया दशमी", "dashain", true],
    ["07-08", "kojagrat-purnima", "Kojagrat Purnima", "कोजाग्रत पूर्णिमा"],
    ["07-20", "dhanteras", "Dhanteras", "धनतेरस"],
    ["07-21", "kag-tihar", "Kag Tihar", "काग तिहार"],
    ["07-22", "kukur-tihar", "Kukur Tihar", "कुकुर तिहार", "tihar", true],
    ["07-22", "laxmi-puja", "Laxmi Puja", "लक्ष्मीपूजा", "tihar", true],
    ["07-23", "gai-puja", "Gai Puja", "गाईपूजा", "tihar", true],
    ["07-24", "govardhan-puja", "Govardhan Puja", "गोवर्धन पूजा", "tihar", true],
    ["07-24", "mha-puja", "Mha Puja, Nepal Sambat 1147", "म्हपूजा, नेपाल संवत् ११४७", "tihar", true],
    ["07-25", "bhai-tika", "Bhai Tika", "भाइटीका", "tihar", true],
    ["07-29", "chhath", "Chhath", "छठ पर्व", "chhath"],
    ["08-04", "haribodhini-ekadashi", "Haribodhini Ekadashi", "हरिबोधिनी एकादशी"],
    ["08-08", "guru-nanak-jayanti", "Guru Nanak Jayanti", "गुरु नानक जयन्ती", "guru-nanak-jayanti"],
    ["08-21", "bala-chaturdashi", "Bala Chaturdashi", "बालाचतुर्दशी"],
    ["08-28", "vivah-panchami", "Vivah Panchami", "विवाह पञ्चमी"],
    ["09-09", "udhauli", "Udhauli", "उधौली पर्व", "udhauli"],
    ["09-09", "yomari-punhi", "Yomari Punhi", "योमरी पुन्हि", "udhauli"],
    ["09-10", "christmas", "Christmas", "क्रिसमस", "christmas"],
    ["09-15", "tamu-lhosar", "Tamu Lhosar", "तमु ल्होछार", "tamu-lhosar"],
    ["09-24", "tola-lhosar", "Tola Lhosar", "तोल ल्होसार"],
    ["10-01", "maghe-sankranti", "Maghe Sankranti", "माघे सङ्क्रान्ति", "maghe-sankranti"],
    ["10-08", "swasthani-begins", "Swasthani Brata begins", "स्वस्थानी व्रत सुरु"],
    ["10-24", "sonam-lhosar", "Sonam Lhosar", "सोनाम ल्होछार", "sonam-lhosar"],
    ["10-28", "saraswati-puja", "Saraswati Puja", "सरस्वती पूजा", "basanta-panchami", true],
    ["11-08", "swasthani-ends", "Swasthani Brata ends", "स्वस्थानी व्रत समाप्ति"],
    ["11-22", "maha-shivaratri", "Maha Shivaratri", "महाशिवरात्रि", "maha-shivaratri"],
    ["11-25", "gyalpo-lhosar", "Gyalpo Lhosar", "ग्याल्पो ल्होसार", "gyalpo-lhosar"],
    ["12-07", "holi-hills", "Holi in the hills", "होली (पहाड)", "holi-hills"],
    ["12-08", "holi-terai", "Holi in the Terai", "होली (तराई)", "holi-terai"],
    ["12-23", "ghode-jatra", "Ghode Jatra", "घोडेजात्रा", "ghode-jatra"],
  ],
}

/** The festivals of a BS year. `isPublished` is false until we have its almanac. */
export function getFestivals(year: number): {
  isPublished: boolean
  festivals: Festival[]
} {
  const entries = YEARS[year]
  return {
    isPublished: entries !== undefined,
    festivals: (entries ?? []).map(([day, id, en, ne, holiday, hasOwnName = false]) => ({
      id,
      name: { en, ne },
      date: parseBSDate(`${year}-${day}`)!,
      holiday,
      hasOwnName,
    })),
  }
}

/** The festivals of BS years as events, for the event calendar and lists. */
export function festivalEvents(
  years: number | readonly number[],
  {
    locale = "en",
    besides = [],
  }: {
    locale?: NepaliLocale
    /** Events of `holidayEvents` shown too. Leaves out what they name already. */
    besides?: readonly { id: string | number }[]
  } = {}
) {
  const shown = new Set(besides.map(({ id }) => id))
  return [years].flat().flatMap((year) =>
    getFestivals(year as number)
      .festivals.filter(
        ({ holiday, hasOwnName }) =>
          hasOwnName || !shown.has(`holiday-${year}-${holiday}`)
      )
      .map(({ id, name, date }) => ({
        id: `festival-${year}-${id}`,
        title: name[locale],
        from: date,
        color: "var(--festival, oklch(0.62 0.12 75))",
      }))
  )
}

/** Festivals by day number, for the years that were asked for. */
const days = new Map<number, Map<number, Festival[]>>()

function festivalsOn(date: Date, year: number) {
  let known = days.get(year)
  if (!known) {
    known = new Map()
    for (const festival of getFestivals(year).festivals) {
      const day = toDayNumber(festival.date)
      known.set(day, [...(known.get(day) ?? []), festival])
    }
    days.set(year, known)
  }
  return known.get(toDayNumber(date)) ?? []
}

/** For `dayInfo` of the calendars: a dot, and the names of the festivals. */
export function festivalInfo(
  date: Date,
  locale: NepaliLocale
): NepaliDayInfo | undefined {
  const bs = convertADToBS(date)
  if (!bs) return undefined
  const notes = festivalsOn(date, bs.year).map<NepaliDayNote>(
    ({ name, holiday, hasOwnName }) => ({
      kind: "festival",
      text: name[locale],
      sameAs: hasOwnName ? undefined : holiday,
    })
  )
  return notes.length > 0 ? toDayInfo(notes) : undefined
}
