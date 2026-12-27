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
    note: "Public holidays, festivals and tithi are not included yet.",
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
