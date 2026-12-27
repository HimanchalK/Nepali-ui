export interface Source {
  title: string
  href?: string
  /** What was taken from it, or compared with it. */
  use: string
  /** It only confirms what was taken from the others. */
  compared?: boolean
}

export interface SourceGroup {
  title: string
  /** The short answer, for the list at the top of the page. */
  summary: string
  /** Day it was last compared, as yyyy-MM-dd. */
  checked: string
  /** What is made with it, as addresses in `docs.ts`. */
  usedBy: string[]
  sources: Source[]
  /** How sure each part of it is. */
  parts?: { title: string; text: string }[]
  /** Its limits. */
  note?: string
}

/**
 * Where the facts come from, for the page at /docs/sources. A new component or
 * tool that states a rate, a rule or a list adds what it is based on here.
 */
export const SOURCES: SourceGroup[] = [
  {
    title: "Dates",
    summary: "126 years of month lengths, compared with four packages and Hamro Patro.",
    checked: "2026-12-27",
    usedBy: [
      "/docs/components/date-picker",
      "/docs/components/calendar",
      "/docs/date-functions",
    ],
    parts: [
      {
        title: "2000 to 2083 BS",
        text: "All 1,008 months are the same in our table and in four separate packages.",
      },
      {
        title: "1975 to 1999 BS",
        text: "21 of 25 years are the same in every package that goes back this far. The packages differ among themselves on 1975, 1989, 1991 and 1993.",
      },
      {
        title: "2084 BS onwards",
        text: "Worked out ahead, up to 2100, so that you can plan. The official calendar comes out year by year, and may move a month by a day.",
      },
    ],
    sources: [
      {
        title: "Public repositories on GitHub",
        use: "The first table of month lengths, put together from several of them. Every year was then compared with the packages below.",
      },
      {
        title: "Hamro Patro",
        href: "https://www.hamropatro.com",
        use: "Month lengths of 2062, 2083 and 2087, corrected after its calendar. Six months of 2084 and 2085 were compared too, and match.",
      },
      {
        title: "Rat32 Nepali Calendar",
        href: "https://nepalicalendar.rat32.com",
        use: "Month lengths of 1993, corrected after its calendar.",
      },
      {
        title: "bikram-sambat",
        href: "https://www.npmjs.com/package/bikram-sambat",
        use: "1975 to 2090. Differs on 1975 and 1989.",
        compared: true,
      },
      {
        title: "@sbmdkl/nepali-date-converter",
        href: "https://www.npmjs.com/package/@sbmdkl/nepali-date-converter",
        use: "1978 to 2099. Differs on 1989 and 2099.",
        compared: true,
      },
      {
        title: "ad-bs-converter",
        href: "https://www.npmjs.com/package/ad-bs-converter",
        use: "1975 to 2100. Differs on 1991 and 1993.",
        compared: true,
      },
      {
        title: "nepali-datetime",
        href: "https://www.npmjs.com/package/nepali-datetime",
        use: "2000 to 2099. Differs on every year from 2084.",
        compared: true,
      },
    ],
    note: "Tithi, holidays and festivals have their own sources, below.",
  },
  {
    title: "Tithi",
    summary: "The rules of the Surya Siddhanta. All 730 days of 2082 and 2083 match the official Panchangam.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/tithi"],
    parts: [
      {
        title: "Against the official Panchangam",
        text: "The tithi at sunrise is the same on all 730 days of 2082 and 2083, and ends within 3 minutes of the printed time. Modern astronomy gives another tithi on 60 of those days.",
      },
      {
        title: "Against Hamro Patro",
        text: "The same on 421 of 426 days, in 14 months between 2079 and 2083.",
      },
    ],
    sources: [
      {
        title: "Rashtriya Panchangam 2083, Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf",
        use: "The tithi, the time it ends and the sunrise of every day, to check ours.",
      },
      {
        title: "Rashtriya Panchangam 2082, Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/npnbs_2082_ussfian.pdf",
        use: "The same for the year before.",
      },
      {
        title: "Surya Siddhanta, translated by Ebenezer Burgess",
        href: "https://www.swaveda.com/texts/surya-siddhanta/1/",
        use: "How to work out the places of the sun and the moon. One number, the turns of the moon’s apogee, is the one that fits the almanac, not that of the text.",
      },
      {
        title: "Onlinekhabar: notice of the committee",
        href: "https://www.onlinekhabar.com/2026/09/2015441/calendar-decision-development-committee-calls-on-those-who-want-to-publish-calendars",
        use: "That calendars in Nepal have to follow the Surya Siddhanta.",
      },
      {
        title: "Hamro Patro",
        href: "https://www.hamropatro.com",
        use: "14 months of tithi.",
        compared: true,
      },
    ],
    note: "It is the tithi at sunrise in Kathmandu. Where one changes within five minutes of sunrise, a printed patro may differ, and the calendar says so. It is not for choosing the hour of a ritual.",
  },
  {
    title: "Public holidays",
    summary: "The Nepal Gazette, for 2083, and what was announced after it.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/holidays", "/docs/components/upcoming-days"],
    sources: [
      {
        title: "Ministry of Home Affairs: public holidays of 2083",
        href: "https://moha.gov.np/en/page/government-and-public-holidays-in-2083",
        use: "The notice in the Nepal Gazette (Part 5, Volume 75, No. 67, 2082/11/18): each holiday, its day and who it is for.",
      },
      {
        title: "Nepal Press: holidays in Poush 2083",
        href: "https://dev.nepalpress.com/2026/12/24/793260/4-consecutive-days-of-public-holidays-from-today-145-days-in-2083-bs/",
        use: "That Sundays were still off in December 2026.",
      },
      {
        title: "Al Jazeera: two-day weekends",
        href: "https://www.aljazeera.com/news/2026/4/5/nepal-announces-two-day-weekends-as-fuel-crisis-caused-by-iran-war-deepens",
        use: "That government offices close on Sundays too, since April 2026.",
      },
    ],
    parts: [
      {
        title: "Added after the Gazette",
        text: "Bakra Eid on Jestha 14, and Gen Z Martyrs’ Day on Bhadra 23, which the Gazette still had as a day with open offices.",
      },
      {
        title: "Without a date",
        text: "Eid al-Fitr, which goes by the moon, and Siruwa Pawani, for which the Gazette names no day.",
      },
    ],
    note: "2084 is not published yet. The government can add a holiday the evening before, and provinces have up to six of their own, which are not included. One report counts four days added during the year; we found two for everyone.",
  },
  {
    title: "Festivals",
    summary: "The days printed in the official Panchangam of 2083.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/festivals"],
    sources: [
      {
        title: "Rashtriya Panchangam 2083, Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf",
        use: "The day of each festival. Those that are also holidays agree with the Gazette.",
      },
    ],
    note: "Families and places keep some festivals on another day. Hours for rituals and wedding dates are left out on purpose.",
  },
  {
    title: "Places",
    summary: "All 753 local levels and 6,743 wards, with about 100 spellings corrected by us.",
    checked: "2026-12-24",
    usedBy: ["/docs/components/address-picker", "/docs/components/map-picker"],
    sources: [
      {
        title: "local-states-nepal",
        href: "https://github.com/sagautam5/local-states-nepal",
        use: "Provinces, districts, local levels and wards, with about 100 spellings corrected, mostly after Wikipedia. MIT, Sagar Gautam.",
      },
      {
        title: "nepali-geo-pro-max",
        href: "https://www.npmjs.com/package/nepali-geo-pro-max",
        use: "All 753 local levels match.",
        compared: true,
      },
      {
        title: "nepal-geojson",
        href: "https://github.com/Acesmndr/nepal-geojson",
        use: "Outlines of the map, simplified. MIT, Aashish Manandhar.",
      },
    ],
    note: "The number of wards in Janakpurdham and Ilam is disputed. Spellings have not been checked against a government list.",
  },
  {
    title: "Bills and tax",
    summary: "The tax department’s form of a tax invoice, and the VAT Act.",
    checked: "2026-12-26",
    usedBy: ["/docs/components/receipt"],
    sources: [
      {
        title: "Inland Revenue Department: form of a tax invoice, 2081",
        href: "https://bizsewa.com/wp-content/uploads/2024/07/New-Vat-Bill-Format.pdf",
        use: "What a कर बीजक has to show (अनुसूची ५), and HS codes. This is a copy on another site.",
      },
      {
        title: "VAT Act, Schedule 1: goods without VAT",
        href: "https://nepallaws.com/Laws/value-added-tax-act-2052/schedule-1-relating-to-sub-section-3-of-section-5-of-value-added-tax-act-2052-1996/list-of-vat-exempt-goods-and-services/",
        use: "Rice and vegetables are exempt.",
      },
      {
        title: "Nepal Taxes: rules for invoices",
        href: "https://nepaltaxes.com/provisions-relating-to-invoices-guide-to-invoice-abbreviated-tax-invoice/",
        use: "How to find the VAT in a price that has it: rate ÷ (100 + rate).",
      },
    ],
    note: "Tax rules change with the yearly budget. Ask an accountant before you rely on them.",
  },
  {
    title: "Phone numbers",
    summary: "Google’s libphonenumber, for the area codes.",
    checked: "2026-12-26",
    usedBy: ["/docs/components/phone-input"],
    sources: [
      {
        title: "libphonenumber",
        href: "https://github.com/google/libphonenumber",
        use: "Area codes of landlines.",
      },
    ],
    note: "Mobile numbers are only checked for how they begin and how long they are, because operators keep getting new prefixes.",
  },
  {
    title: "Preeti",
    summary: "The keys of the font, from two open packages.",
    checked: "2026-12-26",
    usedBy: ["/docs/text-functions"],
    sources: [
      {
        title: "preeti2unicode",
        href: "https://www.npmjs.com/package/preeti2unicode",
        use: "Keys of the Preeti font. MIT.",
      },
      {
        title: "nepali-keyboard-layouts",
        href: "https://www.npmjs.com/package/nepali-keyboard-layouts",
        use: "Keys of the Preeti font, a second time. MIT.",
      },
    ],
  },
]
