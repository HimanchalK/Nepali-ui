/** Who a holiday is for, when it isn't for everyone. */
export type HolidayAudience =
  | "kathmandu-valley"
  | "hills"
  | "terai"
  | "siruwa-districts"
  | "schools"
  | "women"
  | "jitiya"
  | "disability"
  | "newar"
  | "gaura"
  | "dura"
  | "kirat"
  | "muslim"
  | "sikh"

export interface HolidayEntry {
  id: string
  name: { en: string; ne: string }
  /** First day in BS, as "2083-01-18". Left out until it is announced. */
  from?: string
  /** Last day, which is included. */
  to?: string
  /** Only for these. Everyone, if left out. */
  for?: readonly HolidayAudience[]
}

export interface HolidayYear {
  /** Day the list was last compared with the notices, as yyyy-MM-dd. */
  checked: string
  holidays: readonly HolidayEntry[]
}

/**
 * Public holidays by BS year, from the notice of the Ministry of Home Affairs
 * in the Nepal Gazette (for 2083: Part 5, Khanda 75, No. 67, 2082/11/18), and
 * what the government announced later. Saturdays are not listed. Only years
 * that were published are here: never add one from a forecast.
 */
export const HOLIDAY_YEARS: Readonly<Record<number, HolidayYear>> = {
  2083: {
    checked: "2026-12-27",
    holidays: [
      { id: "new-year", name: { en: "Nepali New Year", ne: "नव वर्ष" }, from: "2083-01-01" },
      { id: "siruwa", name: { en: "Siruwa Pawani", ne: "सिरुवा पावनी" }, for: ["siruwa-districts"] },
      { id: "buddha-jayanti", name: { en: "Buddha Jayanti, Ubhauli", ne: "बुद्ध जयन्ती, उभौली पर्व" }, from: "2083-01-18" },
      { id: "labour-day", name: { en: "Labour Day", ne: "विश्व मजदुर दिवस" }, from: "2083-01-18" },
      { id: "eid-al-adha", name: { en: "Eid al-Adha (Bakra Eid)", ne: "बकर इद" }, from: "2083-02-14" },
      { id: "republic-day", name: { en: "Republic Day", ne: "गणतन्त्र दिवस" }, from: "2083-02-15" },
      { id: "bhoto-jatra", name: { en: "Bhoto Jatra", ne: "भोटो जात्रा" }, from: "2083-03-06", for: ["kathmandu-valley"] },
      { id: "mohammad-jayanti", name: { en: "Mohammad Jayanti", ne: "मोहम्मद जयन्ती" }, from: "2083-05-10", for: ["muslim"] },
      { id: "raksha-bandhan", name: { en: "Raksha Bandhan", ne: "रक्षाबन्धन" }, from: "2083-05-12" },
      { id: "gai-jatra", name: { en: "Gai Jatra", ne: "गाईजात्रा" }, from: "2083-05-13", for: ["kathmandu-valley", "newar"] },
      { id: "janmashtami", name: { en: "Krishna Janmashtami", ne: "श्रीकृष्ण जन्माष्टमी" }, from: "2083-05-19" },
      { id: "gaura", name: { en: "Gaura", ne: "गौरा पर्व" }, from: "2083-05-19", for: ["gaura"] },
      { id: "gen-z-martyrs-day", name: { en: "Gen Z Martyrs’ Day", ne: "जेनजी सहिद दिवस" }, from: "2083-05-23" },
      { id: "teej", name: { en: "Haritalika Teej", ne: "हरितालिका तीज" }, from: "2083-05-29", for: ["women"] },
      { id: "constitution-day", name: { en: "Constitution Day", ne: "संविधान दिवस" }, from: "2083-06-03" },
      { id: "indra-jatra", name: { en: "Indra Jatra", ne: "इन्द्रजात्रा" }, from: "2083-06-09", for: ["kathmandu-valley"] },
      { id: "jitiya", name: { en: "Jitiya", ne: "जितिया पर्व" }, from: "2083-06-18", for: ["jitiya"] },
      { id: "ghatasthapana", name: { en: "Ghatasthapana", ne: "घटस्थापना" }, from: "2083-06-25" },
      { id: "dashain", name: { en: "Dashain holiday", ne: "दसैँ बिदा" }, from: "2083-06-31", to: "2083-07-06" },
      { id: "tihar", name: { en: "Tihar holiday", ne: "तिहार बिदा" }, from: "2083-07-22", to: "2083-07-26" },
      { id: "falgunanda-jayanti", name: { en: "Falgunanda Jayanti", ne: "फाल्गुनन्द जयन्ती" }, from: "2083-07-25", for: ["kirat"] },
      { id: "chhath", name: { en: "Chhath", ne: "छठ पर्व" }, from: "2083-07-29" },
      { id: "guru-nanak-jayanti", name: { en: "Guru Nanak Jayanti", ne: "गुरु नानक जयन्ती" }, from: "2083-08-08", for: ["sikh"] },
      { id: "disability-day", name: { en: "Day of Persons with Disabilities", ne: "अन्तर्राष्ट्रिय अपाङ्गता दिवस" }, from: "2083-08-17", for: ["disability"] },
      { id: "udhauli", name: { en: "Dhanya Purnima, Udhauli, Yomari Punhi", ne: "धान्य पूर्णिमा, उधौली पर्व, योमरी पुन्हि" }, from: "2083-09-09" },
      { id: "christmas", name: { en: "Christmas", ne: "क्रिसमस डे" }, from: "2083-09-10" },
      { id: "tamu-lhosar", name: { en: "Tamu Lhosar", ne: "तमु ल्होछार" }, from: "2083-09-15" },
      { id: "dura-mhaipru-nakuma", name: { en: "Dura Mhaipru Nakuma", ne: "दुरा म्हैप्रु नकुमा" }, from: "2083-09-15", for: ["dura"] },
      { id: "prithvi-jayanti", name: { en: "Prithvi Jayanti", ne: "पृथ्वी जयन्ती" }, from: "2083-09-27" },
      { id: "maghe-sankranti", name: { en: "Maghe Sankranti, Maghi", ne: "माघे सङ्क्रान्ति, माघी पर्व" }, from: "2083-10-01" },
      { id: "martyrs-day", name: { en: "Martyrs’ Day", ne: "सहिद दिवस" }, from: "2083-10-16" },
      { id: "sonam-lhosar", name: { en: "Sonam Lhosar", ne: "सोनाम ल्होछार" }, from: "2083-10-24" },
      { id: "basanta-panchami", name: { en: "Basanta Panchami", ne: "वसन्त पञ्चमी" }, from: "2083-10-28", for: ["schools"] },
      { id: "democracy-day", name: { en: "Democracy Day", ne: "राष्ट्रिय प्रजातन्त्र दिवस" }, from: "2083-11-07" },
      { id: "maha-shivaratri", name: { en: "Maha Shivaratri", ne: "महाशिवरात्रि" }, from: "2083-11-22" },
      { id: "womens-day", name: { en: "International Women’s Day", ne: "अन्तर्राष्ट्रिय महिला दिवस" }, from: "2083-11-24" },
      { id: "gyalpo-lhosar", name: { en: "Gyalpo Lhosar", ne: "ग्याल्पो ल्होसार" }, from: "2083-11-25" },
      { id: "eid-al-fitr", name: { en: "Eid al-Fitr", ne: "इद उल फित्र" } },
      { id: "holi-hills", name: { en: "Holi in the hills and mountains", ne: "फागु पूर्णिमा (पहाड र हिमाल)" }, from: "2083-12-07", for: ["hills"] },
      { id: "holi-terai", name: { en: "Holi in the Terai", ne: "फागु पूर्णिमा (तराई)" }, from: "2083-12-08", for: ["terai"] },
      { id: "ghode-jatra", name: { en: "Ghode Jatra", ne: "घोडेजात्रा" }, from: "2083-12-23", for: ["kathmandu-valley"] },
    ],
  },
}
