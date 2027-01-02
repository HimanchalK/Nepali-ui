export interface Source {
  title: string
  /** Who publishes it. */
  by: string
  href?: string
  /** What was taken from it, or compared with it. */
  use: string
  /** It only confirms what was taken from the others. */
  compared?: boolean
  /** Published by a government office or a UN agency. */
  official?: boolean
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

const GPO =
  "https://web.archive.org/web/20261001113959/https://gpo.gov.np/pages/postal-code-1259614658//"

/**
 * Where the facts come from, for the page at /docs/sources. A new component or
 * tool that states a rate, a rule or a list adds what it is based on here.
 */
export const SOURCES: SourceGroup[] = [
  {
    title: "Dates",
    summary: "126 years of month lengths, compared with the Nepal Gazette, Hamro Patro and four packages.",
    checked: "2026-12-27",
    usedBy: [
      "/docs/components/date-picker",
      "/docs/components/date-converter",
      "/docs/components/calendar",
      "/docs/date-functions",
      "/docs/date",
    ],
    parts: [
      {
        title: "2080 to 2083 BS",
        text: "Every Saturday falls on the day that the government printed in the Nepal Gazette.",
      },
      {
        title: "2000 to 2083 BS",
        text: "All 1,008 months are the same in our table and in four separate packages.",
      },
      {
        title: "1975 to 1999 BS",
        text: "21 of 25 years are the same in every package that goes back this far. The packages differ among themselves on 1975, 1989, 1991 and 1993. For 1991 no calendar was found to settle it, so our table follows two of the packages.",
      },
      {
        title: "2084 BS onwards",
        text: "Worked out ahead, up to 2100, so that you can plan. The official calendar comes out year by year, and may move a month by a day.",
      },
    ],
    sources: [
      {
        title: "Public repositories",
        by: "GitHub",
        use: "The first table of month lengths, put together from several of them. Every year was then compared with the packages below.",
      },
      {
        title: "Hamro Patro",
        by: "Online calendar",
        href: "https://www.hamropatro.com",
        use: "Month lengths of 2062, 2083 and 2087, corrected after its calendar. Six months of 2084 and 2085 were compared too, and match.",
      },
      {
        title: "Rat32 Nepali Calendar",
        by: "Online calendar",
        href: "https://nepalicalendar.rat32.com",
        use: "Month lengths of 1993, corrected after its calendar.",
      },
      {
        title: "Public holidays, in the Nepal Gazette",
        by: "Ministry of Home Affairs",
        href: "https://moha.gov.np/en/page/holidays",
        use: "The notices of 2080, 2081, 2082 and 2083 list every Saturday of the year. All of them match.",
        compared: true,
        official: true,
      },
      {
        title: "bikram-sambat",
        by: "npm package",
        href: "https://www.npmjs.com/package/bikram-sambat",
        use: "1975 to 2090. Differs on 1975 and 1989.",
        compared: true,
      },
      {
        title: "@sbmdkl/nepali-date-converter",
        by: "npm package",
        href: "https://www.npmjs.com/package/@sbmdkl/nepali-date-converter",
        use: "1978 to 2099. Differs on 1989 and 2099.",
        compared: true,
      },
      {
        title: "ad-bs-converter",
        by: "npm package",
        href: "https://www.npmjs.com/package/ad-bs-converter",
        use: "1975 to 2100. Differs on 1991 and 1993.",
        compared: true,
      },
      {
        title: "nepali-datetime",
        by: "npm package",
        href: "https://www.npmjs.com/package/nepali-datetime",
        use: "2000 to 2099. Differs on every year from 2084.",
        compared: true,
      },
    ],
  },
  {
    title: "Times",
    summary: "The parts of the day in the Unicode standard for languages, with one word changed.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/time-input"],
    sources: [
      {
        title: "Hours of each part of the day (dayPeriods.xml)",
        by: "Unicode CLDR",
        href: "https://github.com/unicode-org/cldr/blob/main/common/supplemental/dayPeriods.xml",
        use: "Where each part of the day begins and ends in Nepali: at 4, 12, 16, 19 and 22 o’clock.",
      },
      {
        title: "Nepali words (ne.xml)",
        by: "Unicode CLDR",
        href: "https://github.com/unicode-org/cldr/blob/main/common/main/ne.xml",
        use: "The words बिहान, साँझ, बेलुकी and रात. For the afternoon it has अपरान्ह.",
      },
      {
        title: "Nepali Wikipedia",
        by: "Wikipedia",
        href: "https://ne.wikipedia.org",
        use: "Its search finds दिउँसो on 146 pages and अपरान्ह on 14. Its articles also have बिहान ३ बजे, बेलुका ६ बजे and राति ८ बजे, so the field reads those words for more hours than the standard gives them.",
        compared: true,
      },
    ],
    note: "The afternoon is shown as दिउँसो, which is more common. अपरान्ह is nearly the word for PM in the same standard, अपराह्न, so it is read as PM.",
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
        title: "Rashtriya Panchangam 2083",
        by: "Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf",
        official: true,
        use: "The tithi, the time it ends and the sunrise of every day, to check ours.",
      },
      {
        title: "Rashtriya Panchangam 2082",
        by: "Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/npnbs_2082_ussfian.pdf",
        official: true,
        use: "The same, for 2082.",
      },
      {
        title: "Surya Siddhanta",
        by: "Translated by Ebenezer Burgess",
        href: "https://www.swaveda.com/texts/surya-siddhanta/1/",
        use: "How to work out the places of the sun and the moon. One number, the turns of the moon’s apogee, is the one that fits the almanac, not that of the text.",
      },
      {
        title: "Notice of the Panchanga committee",
        by: "Onlinekhabar",
        href: "https://www.onlinekhabar.com/2026/09/2015441/calendar-decision-development-committee-calls-on-those-who-want-to-publish-calendars",
        use: "That calendars in Nepal have to follow the Surya Siddhanta.",
      },
      {
        title: "Hamro Patro",
        by: "Online calendar",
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
    usedBy: ["/docs/components/holidays", "/docs/components/upcoming-days", "/docs/components/opening-hours"],
    sources: [
      {
        title: "Nepal Gazette, Part 5, Volume 75, No. 67 (2082/11/18)",
        by: "Ministry of Home Affairs",
        href: "https://moha.gov.np/en/page/government-and-public-holidays-in-2083",
        official: true,
        use: "The notice of public holidays of 2083: each holiday, its day and who it is for.",
      },
      {
        title: "Holidays in Poush 2083",
        by: "Nepal Press",
        href: "https://dev.nepalpress.com/2026/12/24/793260/4-consecutive-days-of-public-holidays-from-today-145-days-in-2083-bs/",
        use: "That Sundays were still off in December 2026.",
      },
      {
        title: "Two-day weekends",
        by: "Al Jazeera",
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
    title: "Leave",
    summary: "The Labour Act 2074, on who sets the days off. The holidays are those above.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/leave-request"],
    sources: [
      {
        title: "Labour Act, 2017 (2074), chapter 9",
        by: "Nepal Law Commission, in the library of the FAO",
        href: "https://faolex.fao.org/docs/pdf/NEP225978.pdf",
        official: true,
        use: "Section 41: the public holidays of a workplace are set by the authority that regulates it, if there is one, or else by the employer.",
      },
    ],
    note: "Read in an English translation. The chapter does not say whether holidays and weekly days off inside a leave count as leave, so the component has no default for it.",
  },
  {
    title: "Festivals",
    summary: "The days printed in the official Panchangam of 2083.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/festivals"],
    sources: [
      {
        title: "Rashtriya Panchangam 2083",
        by: "Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf",
        official: true,
        use: "The day of each festival. Those that are also holidays agree with the Gazette.",
      },
      {
        title: "Notice of Dashain 2083",
        by: "Panchanga committee of Nepal",
        href: "https://giwmscdnone.gov.np/media/pdf_upload/Dashain%202083_dzoktsj.pdf",
        official: true,
        use: "The days from Ghatasthapana to Kojagrat Purnima are the same.",
        compared: true,
      },
      {
        title: "Nepal Gazette, Part 5, Volume 75, No. 67 (2082/11/18)",
        by: "Ministry of Home Affairs",
        href: "https://moha.gov.np/en/page/government-and-public-holidays-in-2083",
        official: true,
        use: "Every festival that is also a public holiday is on the same day.",
        compared: true,
      },
    ],
    note: "Families and places keep some festivals on another day. Hours for rituals and wedding dates are left out on purpose.",
  },
  {
    title: "Places",
    summary: "All 753 local levels and 6,743 wards, compared with the Survey Department and the General Post Office.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/address-picker", "/docs/components/map-picker", "/docs/components/data-map"],
    sources: [
      {
        title: "local-states-nepal",
        by: "Sagar Gautam, MIT",
        href: "https://github.com/sagautam5/local-states-nepal",
        use: "Provinces, districts, local levels and wards, with about 100 spellings corrected, mostly after Wikipedia.",
      },
      {
        title: "Boundaries of Nepal",
        by: "Survey Department, through the United Nations",
        href: "https://data.humdata.org/dataset/cod-ab-npl",
        use: "The same 7 provinces, 77 districts and 753 local levels, each in the same district.",
        compared: true,
        official: true,
      },
      {
        title: "List of postal codes",
        by: "General Post Office",
        href: GPO,
        use: "All 753 local levels are in the same districts, with the same number of wards.",
        compared: true,
        official: true,
      },
      {
        title: "nepali-geo-pro-max",
        by: "npm package",
        href: "https://www.npmjs.com/package/nepali-geo-pro-max",
        use: "All 753 local levels match.",
        compared: true,
      },
      {
        title: "nepal-geojson",
        by: "Aashish Manandhar, MIT",
        href: "https://github.com/Acesmndr/nepal-geojson",
        use: "The outlines of the map, simplified.",
      },
      {
        title: "National Population and Housing Census 2078, datasets",
        by: "National Statistics Office",
        href: "https://censusresults.nsonepal.gov.np/downloads/census-dataset",
        use: "Population by province and literacy by district, in the examples of the data map. The names of all 77 districts are matched, in its spelling too.",
        official: true,
      },
    ],
    note: "Places are often spelled in more than one way. Mahakali in Kanchanpur is also called Dodhara Chandani.",
  },
  {
    title: "Postal codes",
    summary: "The General Post Office’s list of 2025, and how it differs from the old codes.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/postal-code-input"],
    parts: [
      {
        title: "New, 5 digits",
        text: "One code for each municipality. In 30608, 3 is Bagmati Province, 06 is Kathmandu district and 08 is Kathmandu Metropolitan City. Write this one on forms.",
      },
      {
        title: "New, 7 digits",
        text: "The same code with the ward after it. 3060816 is ward 16 of Kathmandu. It is the most exact, but many forms take only 5 digits.",
      },
      {
        title: "Old, from 1991",
        text: "One code for each post office. In 44600, 4 is a region, 46 is Kathmandu district and 00 is its main post office. Replaced in 2025.",
      },
      {
        title: "Why you see both",
        text: "Many websites, and forms with an old list behind them, still have the codes of 1991. If a form turns down the new code, it may only know the old one.",
      },
      {
        title: "Don’t mix them",
        text: "67 numbers are in both systems, for different places. 10101 was in Darchula, and is now Phaktanglung in Taplejung.",
      },
    ],
    sources: [
      {
        title: "List of postal codes",
        by: "General Post Office",
        href: GPO,
        use: "All 753 new codes, and the wards of each. Read from the copy that the Internet Archive made on 1 October 2026.",
        official: true,
      },
      {
        title: "Postal codes in Nepal",
        by: "Wikipedia",
        href: "https://en.wikipedia.org/wiki/Postal_codes_in_Nepal",
        use: "The 917 old codes, to tell which district one was from, and the year of the change.",
      },
      {
        title: "Addresses in Nepal",
        by: "Universal Postal Union",
        href: "https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/nplEn.pdf",
        use: "What the digits of the old codes stood for, and where the code goes: after the name of the city.",
        official: true,
      },
      {
        title: "Nepal Postal Codes",
        by: "Website",
        href: "https://nepalpostalcodes.com",
        use: "The codes of seven large cities match.",
        compared: true,
      },
    ],
    note: "An old code can’t be turned into a new one with certainty, because it belonged to a post office and not to a municipality.",
  },
  {
    title: "Land area",
    summary: "The table of units of a Land Revenue Office, and the foot in the Standard Measurement and Weight Act.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/land-area"],
    sources: [
      {
        title: "Units of land (जग्गा मापक इकाई)",
        by: "Land Revenue Office, Panchthar",
        href: "https://web.archive.org/web/20210730135016/http://panchthar.dolrm.gov.np/office/2/content/66",
        use: "How many of each unit are in the next, and the square feet: 5,476 in a ropani and 72,900 in a bigha. Read from the copy that the Internet Archive made on 30 July 2021.",
        official: true,
      },
      {
        title: "Standard Measurement and Weight Act, 2025 (1968)",
        by: "Nepal Law Commission",
        href: "https://web.archive.org/web/20220521000914/https://www.lawcommission.gov.np/en/wp-content/uploads/2018/10/standard-measurement-and-weight-act-2025-1968.pdf",
        use: "A foot is 0.3048 metres, so a square foot is 0.09290304 square metres. The Act does not mention ropani or bigha.",
        official: true,
      },
      {
        title: "Land converter",
        by: "Hamro Patro",
        href: "https://www.hamropatro.com/land-converter",
        use: "Every unit matches: the square feet exactly, the square metres to two decimals.",
        compared: true,
      },
      {
        title: "Nepalese customary units of measurement",
        by: "Wikipedia",
        href: "https://en.wikipedia.org/wiki/Nepalese_customary_units_of_measurement",
        use: "The square feet match. The square metres match in its first table.",
        compared: true,
      },
    ],
    note: "The Land Revenue Office gives a ropani as 508.72 square metres in one table and 508.74 in another. With the exact foot it is 508.737.",
  },
  {
    title: "Bills and tax",
    summary: "The VAT Act and Rules, as published by the Inland Revenue Department.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/receipt", "/docs/components/bill-maker"],
    sources: [
      {
        title: "VAT Rules, 2053",
        by: "Inland Revenue Department",
        href: "https://ird.gov.np/content/13412/value-added-tax-rules--2053--with-twenty-seventh/",
        use: "With all 27 amendments. What a कर बीजक has to show (अनुसूची ५), HS codes (rule 17), and how to find the VAT in a price that has it: rate ÷ (100 + rate) (rule 18). The form for shops (अनुसूची ५ख) asks for the buyer’s number only if there is one.",
        official: true,
      },
      {
        title: "VAT Act, 2052",
        by: "Inland Revenue Department",
        href: "https://ird.gov.np/content/13407/value-added-tax-act--2052--as-amended/",
        use: "The rate of 13% (section 7), and goods without VAT, such as rice and fresh vegetables (अनुसूची १).",
        official: true,
      },
      {
        title: "Tax policy, administration, service and incentives in Nepal",
        by: "Inland Revenue Department, slides of 15 May 2025",
        href: "https://www.britacom.org/zt/ThemeDay/NinthEVENT/SEMINAR/202507/P020250728523772975464.pdf",
        use: "A PAN has 9 digits. No rule for checking them was found, so only the digits are counted.",
        official: true,
      },
    ],
    note: "Tax rules change with the yearly budget. Ask an accountant before you rely on them.",
  },
  {
    title: "Exchange rates",
    summary: "The rates that Nepal Rastra Bank publishes for each day.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/exchange-rates"],
    sources: [
      {
        title: "Forex API",
        by: "Nepal Rastra Bank",
        href: "https://www.nrb.org.np/api-docs-v1",
        use: "The rates, and the unit of each currency: 100 for INR and KRW, 10 for JPY, and 1 for the rest.",
        official: true,
      },
      {
        title: "Foreign exchange rates",
        by: "Nepal Rastra Bank",
        href: "https://www.nrb.org.np/forex/",
        use: "The same units, and the note that the rates of other banks may differ.",
        compared: true,
        official: true,
      },
    ],
    note: "The rates go straight from the bank to the page, and we don’t change them. Your own bank may buy and sell at others.",
  },
  {
    title: "National Identity Number",
    summary: "The Department of National ID and Civil Registration, and the District Administration Office of Kaski.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/national-id-input"],
    sources: [
      {
        title: "Citizen portal",
        by: "Department of National ID and Civil Registration",
        href: "https://citizenportal.donidcr.gov.np/en",
        use: "Where the dashes go: xxx-xxx-xxx-x. The English message of its forms says so, and the forms check it.",
        official: true,
      },
      {
        title: "Questions about the national identity card (in Nepali)",
        by: "District Administration Office, Kaski",
        href: "https://daokaski.moha.gov.np/assets/8/faq_nin.pdf/file",
        use: "The number has 10 digits and is never given twice. It stays the same when details on the card are corrected.",
        official: true,
      },
    ],
    note: "The Nepali message of the portal reads xx-xxx-xxx-x, which is a digit short. The check itself is for 10 in both languages.",
  },
  {
    title: "Phone numbers",
    summary: "The numbering plan of the Nepal Telecommunications Authority, and Google’s libphonenumber.",
    checked: "2026-12-27",
    usedBy: ["/docs/components/phone-input"],
    sources: [
      {
        title: "libphonenumber",
        by: "Google",
        href: "https://github.com/google/libphonenumber",
        use: "Area codes of landlines.",
      },
      {
        title: "National Numbering Allocation Plan",
        by: "Nepal Telecommunications Authority",
        href: "https://nta.gov.np/content/national-numbering-allocation-plan",
        use: "Mobile numbers have 10 digits and begin with 96, 97 or 98. Landlines have 8, with the area code.",
        compared: true,
        official: true,
      },
      {
        title: "Numbering in Nepal",
        by: "International Telecommunication Union",
        href: "https://www.itu.int/oth/T0202000095/en",
        use: "Every area code that Nepal announced in 2003 is in ours.",
        compared: true,
        official: true,
      },
    ],
    note: "Mobile numbers are only checked for how they begin and how long they are, because operators keep getting new prefixes.",
  },
  {
    title: "Text messages",
    summary: "The standards of 3GPP for the alphabet and the length of text messages, compared with Sparrow SMS.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/sms-input"],
    sources: [
      {
        title: "TS 23.038, Alphabets and language-specific information",
        by: "3GPP, published by ETSI",
        href: "https://www.etsi.org/deliver/etsi_ts/123000_123099/123038/19.00.00_60/ts_123038v190000p.pdf",
        use: "The plain alphabet, and the characters that are sent as two.",
        official: true,
      },
      {
        title: "TS 23.040, Technical realization of the Short Message Service",
        by: "3GPP, published by ETSI",
        href: "https://www.etsi.org/deliver/etsi_ts/123000_123099/123040/19.00.00_60/ts_123040v190000p.pdf",
        use: "153 or 67 characters in each part of a longer message, and that a character sent as two is not split.",
        official: true,
      },
      {
        title: "SMS Length Calculator",
        by: "Sparrow SMS",
        href: "https://sparrowsms.com/sms-length-calculator/",
        use: "The same limits, and the same count for a line break and an emoji. It counts é, £ and € as Unicode, and [ ] once.",
        compared: true,
      },
      {
        title: "FAQs",
        by: "Sparrow SMS",
        href: "https://sparrowsms.com/faqs/",
        use: "The limits for up to six parts, and that text pasted from Word can raise the count.",
        compared: true,
      },
    ],
    note: "The standard says nothing about cutting an emoji in half. We keep it whole, so a part may end one character early.",
  },
  {
    title: "Citizenship certificates",
    summary: "The Citizenship Act and Rules of 2063, and the districts of Schedule 4 of the Constitution.",
    checked: "2026-12-28",
    usedBy: ["/docs/components/citizenship-input"],
    parts: [
      {
        title: "Districts of today",
        text: "The 77 of the address picker, with the names of the Constitution to find them by.",
      },
      {
        title: "Former districts",
        text: "Nawalparasi and Rukum, each in two parts since the Constitution of 2015, and Tibrikot, which was a district until 1975. The other 73 on the list of the 1971 census are still districts.",
      },
    ],
    sources: [
      {
        title: "Nepal Citizenship Rules, 2063",
        by: "Ministry of Home Affairs",
        href: "https://daobanke.moha.gov.np/upload/423b75b4fd65c86138bbeb700c27f502/files/nepal_citizenship_rules_2063_2006.pdf",
        use: "The certificates themselves (Schedules 2 and 8), with the number, the date and the type, and a certificate of its own for naturalization by marriage.",
        official: true,
      },
      {
        title: "Nepal Citizenship Act, 2063, as amended in 2082",
        by: "Ministry of Home Affairs",
        href: "https://daonawalparasiwest.moha.gov.np/upload/ae46aadf6d62d202d6e69722dd0f2de5/files/नेपाल_नागरिकता_ऐन_२०६३_२०८२_समेत.pdf",
        use: "The words for each type, in Nepali: descent (section 3), naturalized (section 5) and non-resident (section 7क).",
        official: true,
      },
      {
        title: "Application for non-resident citizenship, Schedule 8ग",
        by: "Ministry of Home Affairs",
        href: "https://daobara.moha.gov.np/assets/57/%E0%A4%85%E0%A4%A8%E0%A5%81%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A5%80_%E0%A5%AE%E0%A4%97.pdf/file",
        use: "It asks for the same four things: type, number, district and date of issue. The Nepali labels are from here.",
        official: true,
      },
      {
        title: "Constitution of Nepal, Schedule 4",
        by: "English translation, through ecoi.net",
        href: "https://www.ecoi.net/en/file/local/2122159/constitution_of_nepal.pdf",
        use: "The 77 districts, with the two parts of Nawalparasi and of Rukum.",
      },
      {
        title: "Nepal census of 1971",
        by: "Wikipedia",
        href: "https://en.wikipedia.org/wiki/1971_Nepal_census",
        use: "The 75 districts before 1975, among them Tibrikot, compared with those of today.",
      },
      {
        title: "Development in Karnali and the Food Crisis",
        by: "Martin Chautari",
        href: "https://www.martinchautari.org.np/storage/files/food-crisis-in-karnali-chapter-1.pdf",
        use: "That Tibrikot was one of the districts of Karnali Zone from 1962.",
        compared: true,
      },
    ],
    note: "No official format of the certificate number was found, so the field takes a number as it is written and does not say whether it is right.",
  },
  {
    title: "Preeti",
    summary: "The keys of the font, from two open packages and checked against the font. Recognising it was tried on real documents.",
    checked: "2026-12-28",
    usedBy: ["/docs/text-functions", "/docs/components/preeti-input"],
    sources: [
      {
        title: "preeti2unicode",
        by: "npm package, MIT",
        href: "https://www.npmjs.com/package/preeti2unicode",
        use: "Keys of the Preeti font.",
      },
      {
        title: "nepali-keyboard-layouts",
        by: "npm package, MIT",
        href: "https://www.npmjs.com/package/nepali-keyboard-layouts",
        use: "The same keys, from a second author.",
      },
      {
        title: "World Bank documents on Nepal, as text",
        by: "Copy on GitHub by paulmromer",
        href: "https://github.com/paulmromer/wbdocs/tree/master/txt",
        use: "Two reports typed in Preeti, 888660 and 902700, to see whether pasted text is recognised.",
        compared: true,
      },
      {
        title: "Documents of cities in the Kathmandu Valley, as text",
        by: "Copy on GitHub by Pankaj809",
        href: "https://github.com/Pankaj809/scrapktm/tree/main/extraction_output/text",
        use: "Seven documents typed in Preeti, for the same test.",
        compared: true,
      },
      {
        title: "A school book in Nepali, as text",
        by: "Copy on GitHub by ownerforai-byte",
        href: "https://github.com/ownerforai-byte/educational-platform-global/tree/main/tmp-nepali",
        use: "Its text in Preeti, for the same test.",
        compared: true,
      },
    ],
  },
]
