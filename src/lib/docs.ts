import type { Metadata } from "next"

import type { SceneName } from "@/components/scenes/scenes"
import { SITE_NAME } from "@/lib/site"

export interface DocsEntry {
  href: string
  title: string
  /** The heading of the page, for people who come from a search engine. */
  fullTitle?: string
  /** For the results of a search engine, where it should say more than that. */
  searchTitle?: string
  description: string
  /** The file on GitHub the page is about. */
  source?: string
  /** The film that shows it. */
  scene?: SceneName
  /** The same as an HTML tag, for projects without React or shadcn/ui. */
  tag?: string
  /** Came with the latest version. Take these out before the next one. */
  isNew?: boolean
  /** What it is about, in a word or two of Nepali. */
  sample?: string
  /**
   * The same from today's date, in this format. A date that is a day behind
   * looks like a mistake. `sample` is there until the page is in a browser.
   */
  sampleToday?: string
  /** More words people search with, in Nepali and in English letters. */
  keywords?: string
}

const component = ({
  slug,
  ...entry
}: { slug: SceneName } & Omit<DocsEntry, "href" | "scene">) => ({
  href: `/docs/components/${slug}`,
  source: `src/registry/nepali/ui/nepali-${slug}.tsx`,
  scene: slug,
  tag: `nui-${slug}`,
  ...entry,
})

/** All pages, in reading order: for the menu, the search, page titles and the sitemap. */
export const DOCS: {
  title: string
  /** A group of the menu. The pages of the others are links of their own there, or in a guide. */
  inMenu?: boolean
  pages: DocsEntry[]
}[] = [
  {
    title: "Start here",
    pages: [
      {
        href: "/docs",
        title: "Get started",
        fullTitle: "Get Started with Nepali UI",
        description:
          "Nepali dates, addresses, rupees and phone numbers for your forms. Choose what you build with, and add the first field.",
        keywords: "install setup npm shadcn suru सुरु",
      },
      {
        href: "/docs/components",
        title: "All components",
        fullTitle: "All Nepali Components",
        searchTitle: "All Nepali Components for React and HTML",
        description: "Every field and block, and what each of them does.",
        keywords: "list overview",
      },
    ],
  },
  {
    title: "Functions",
    pages: [
      {
        href: "/docs/npm",
        title: "Functions",
        fullTitle: "Nepali Functions from npm",
        searchTitle: "Nepali Date and Text Functions for npm",
        description:
          "Convert dates, write rupees and check phone numbers in any JavaScript project.",
        keywords: "package node server javascript typescript install library convert",
      },
      {
        href: "/docs/date-functions",
        title: "Date functions",
        fullTitle: "Nepali Date Conversion Functions",
        description:
          "Convert, format and parse Bikram Sambat dates. Works without React.",
        source: "src/registry/nepali/lib/nepali-date.ts",
        scene: "date-functions",
        sample: "वि.सं.",
        keywords: "miti मिति convert ad bs",
      },
      {
        href: "/docs/date",
        title: "Dates alone",
        fullTitle: "Nepali Dates in 2 KB",
        searchTitle: "Small Nepali Date Converter for JavaScript",
        description:
          "Convert Bikram Sambat dates, add months and years, get an age or the days of a month. No other packages.",
        keywords: "nepali-date-converter alternative bs ad add months years age umer उमेर मिति calendar roster react native node small",
      },
      {
        href: "/docs/text-functions",
        title: "Text functions",
        fullTitle: "Preeti to Unicode and Text Functions",
        description:
          "Preeti to Unicode and back, Nepali slugs and Nepali digits. Small, and without React or other packages.",
        source: "src/registry/nepali/lib/nepali-preeti.ts",
        scene: "text-functions",
        sample: "प्रीति",
        keywords: "preeti प्रीति font unicode slug digits numbers",
      },
    ],
  },
  {
    title: "Dates and calendars",
    inMenu: true,
    pages: [
      component({
        slug: "date-picker",
        title: "Date picker",
        fullTitle: "Nepali Date Picker",
        searchTitle: "Nepali Date Picker for React, Vue and Laravel",
        description:
          "Pick one Bikram Sambat (BS) date, or a range of them, from a calendar.",
        sample: "मिति",
        sampleToday: "yyyy LLLL d",
        keywords: "miti मिति din दिन bida बिदा leave booking range bs datepicker",
      }),
      component({
        slug: "date-input",
        title: "Date input",
        fullTitle: "Nepali Date Input",
        description:
          "Type a Bikram Sambat date in English or Nepali digits, or pick it from a calendar.",
        sample: "२०५५-०४-१२",
        keywords: "miti मिति janma जन्म birthday dob",
      }),
      component({
        slug: "date-converter",
        title: "Date converter",
        fullTitle: "Nepali Date Converter",
        searchTitle: "Nepali Date Converter: BS to AD and AD to BS",
        description:
          "Convert between Bikram Sambat (BS), the calendar of Nepal, and AD. Type either date, and the other follows.",
        sample: "वि.सं. ⇄ ई.सं.",
        keywords: "miti मिति rupantaran रूपान्तरण parivartan परिवर्तन convert bs to ad ad to bs english date date of birth dob janma जन्म",
      }),
      component({
        slug: "date-filter",
        title: "Date filter",
        fullTitle: "Nepali Date Filter",
        description:
          "A bar above a list or report: today, this month, this fiscal year, or dates of your own.",
        sample: "यो महिना",
        keywords: "miti मिति mahina महिना report",
      }),
      component({
        slug: "leave-request",
        tag: undefined,
        title: "Leave request",
        fullTitle: "Nepali Leave Request",
        searchTitle: "Leave Request in BS with Working Days",
        description:
          "Choose the first and last day of leave, and see how many working days it takes and which days are left out.",
        sample: "५ कार्यदिन",
        keywords:
          "bida बिदा nibedan निवेदन karyadin कार्यदिन karyalaya कार्यालय leave application working days holiday hajiri हाजिरी hr office",
      }),
      component({
        slug: "wheel-picker",
        title: "Wheel picker",
        fullTitle: "Nepali Date Wheel Picker",
        description:
          "Turn three wheels for the year, month and day. Made for a date of birth on a phone.",
        sample: "साउन १२",
        keywords: "miti मिति janma जन्म birthday dob mobile",
      }),
      component({
        slug: "time-input",
        title: "Time input",
        fullTitle: "Nepali Time Input",
        description:
          "Type a time or choose it from a list, with बिहान, दिउँसो, साँझ, बेलुकी and रात in place of AM and PM.",
        source: "src/registry/nepali/ui/nepali-time-input.tsx",
        sample: "बेलुकी ७:३०",
        keywords:
          "samay समय baje बजे ghadi घडी bihana बिहान diuso दिउँसो sanjha साँझ beluka बेलुका बेलुकी rati रात clock hour minute time picker am pm",
      }),
      component({
        slug: "calendar",
        tag: undefined,
        title: "Calendar",
        fullTitle: "Nepali Calendar",
        description:
          "A Bikram Sambat calendar that stays open on the page, with AD dates in small print.",
        sample: "पात्रो",
        sampleToday: "LLLL",
        keywords: "miti मिति patro पात्रो",
      }),
      component({
        slug: "event-calendar",
        title: "Event calendar",
        fullTitle: "Nepali Event Calendar",
        description:
          "A month in BS with your own events and holidays on it, and a list of them below.",
        sample: "दसैं",
        keywords: "miti मिति patro पात्रो karyakram कार्यक्रम bida बिदा holiday festival",
      }),
      component({
        slug: "fiscal-year-picker",
        title: "Fiscal year picker",
        fullTitle: "Nepali Fiscal Year Picker",
        description:
          "Pick a Nepali fiscal year, Shrawan to Asar, or one quarter or month of it.",
        sample: "२०८३/८४",
        keywords: "aarthik आर्थिक barsa वर्ष kar कर tax quarter",
      }),
      component({
        slug: "countdown",
        title: "Countdown",
        fullTitle: "Nepali Countdown",
        description:
          "“SEE सुरु हुन १२ दिन बाँकी”, or boxes that count days, hours, minutes and seconds.",
        sample: "१२ दिन",
        keywords: "miti मिति din दिन baki बाँकी exam timer",
      }),
      component({
        slug: "tithi",
        tag: undefined,
        title: "Tithi",
        fullTitle: "Nepali Tithi",
        source: "src/registry/nepali/lib/nepali-tithi.ts",
        description:
          "The lunar day under each date, worked out the way the official Panchangam does it.",
        sample: "एकादशी",
        keywords: "तिथि patro पात्रो panchang पञ्चाङ्ग purnima पूर्णिमा aunsi औंसी ekadashi lunar",
      }),
      component({
        slug: "holidays",
        tag: undefined,
        title: "Holidays",
        fullTitle: "Public Holidays of Nepal",
        source: "src/registry/nepali/lib/nepali-holidays.ts",
        description:
          "Public holidays from the Nepal Gazette, in red on the calendar, with who each one is for.",
        sample: "बिदा",
        keywords: "bida बिदा chhutti छुट्टी sarbajanik सार्वजनिक sarkari सरकारी government public gazette",
      }),
      component({
        slug: "festivals",
        tag: undefined,
        title: "Festivals",
        fullTitle: "Festivals of Nepal",
        source: "src/registry/nepali/lib/nepali-festivals.ts",
        description:
          "Dashain, Tihar, Teej and the rest of the year, on the days of the official Panchangam.",
        sample: "तिहार",
        keywords: "chad चाड parba पर्व dashain दसैँ tihar तिहार jatra जात्रा",
      }),
      component({
        slug: "upcoming-days",
        title: "Upcoming days",
        fullTitle: "Upcoming Days",
        description:
          "What comes next, from any holidays, festivals and events, with long weekends in one piece.",
        sample: "४ दिन बिदा",
        keywords: "aaune आउने bida बिदा long weekend lamo लामो holiday",
      }),
      component({
        slug: "opening-hours",
        title: "Opening hours",
        fullTitle: "Opening Hours",
        searchTitle: "Opening Hours with Nepal Time and Holidays",
        description:
          "The week’s hours of a shop or office, and whether it is open now in Nepal.",
        sample: "अहिले खुला छ",
        keywords:
          "khulne खुल्ने samaya समय banda बन्द khula खुला pasal पसल karyalaya कार्यालय business hours open now closed shop office clinic",
      }),
    ],
  },
  {
    title: "People and places",
    inMenu: true,
    pages: [
      component({
        slug: "name-input",
        title: "Name input",
        fullTitle: "Nepali Name Input",
        description:
          "A name in English and Nepali side by side. Type the English, and the Nepali is written for you.",
        sample: "सीता",
        keywords: "naam नाम full name",
      }),
      component({
        slug: "text-input",
        title: "Text input",
        fullTitle: "Nepali Text Input",
        description:
          "Type romanized Nepali on any keyboard and get Devanagari, with spellings to choose from.",
        sample: "नमस्ते",
        keywords: "lekhnu लेख्नु typing keyboard romanized unicode textarea",
      }),
      component({
        slug: "preeti-input",
        title: "Preeti input",
        fullTitle: "Preeti to Unicode Input",
        searchTitle: "Preeti Input that Turns Pasted Text into Unicode",
        description:
          "A text area for text in the old Preeti font. It offers to turn what is pasted into Unicode, and shows the result first.",
        source: "src/registry/nepali/ui/nepali-preeti-input.tsx",
        sample: "g]kfn",
        keywords:
          "preeti प्रीति font फन्ट unicode युनिकोड convert converter paste textarea",
      }),
      component({
        slug: "phone-input",
        title: "Phone input",
        fullTitle: "Nepal Phone Number Input",
        description:
          "Nepali mobile and landline numbers, typed any way people write them.",
        sample: "९८४१",
        keywords: "phone फोन mobile मोबाइल number नम्बर",
      }),
      component({
        slug: "national-id-input",
        title: "National ID input",
        fullTitle: "Nepal National ID Number Input",
        description:
          "The 10 digits of a National Identity Number (NIN), in either script, with the dashes put in for you.",
        sample: "१२३-४५६",
        keywords:
          "nin rastriya राष्ट्रिय parichaya परिचय parichayapatra परिचयपत्र number नम्बर identity card mask",
      }),
      component({
        slug: "avatar",
        title: "Avatar",
        fullTitle: "Nepali Avatar",
        description:
          "A photo or initials that respect Nepali letters: श्रेष्ठ becomes श्रे, not श.",
        sample: "श्रे",
        keywords: "naam नाम photo फोटो initials picture",
      }),
      component({
        slug: "photo-input",
        title: "Photo input",
        fullTitle: "Nepali Photo Input",
        description:
          "A photo for an application form, moved and zoomed in a frame and saved within the pixels and KB you set.",
        sample: "५० KB",
        keywords: "photo फोटो passport size upload crop resize jpeg kb signature हस्ताक्षर",
      }),
      component({
        slug: "code-input",
        title: "Code input",
        fullTitle: "Nepali Code Input",
        description:
          "The code of a text message, in English or Nepali digits, with “send again” that counts down.",
        sample: "४ ८ २ १",
        keywords: "otp sms code कोड verify login",
      }),
      component({
        slug: "sms-input",
        title: "SMS input",
        fullTitle: "Nepali SMS Input",
        searchTitle: "SMS Length Counter for English and Nepali",
        description:
          "A text message with the number of parts it is sent as, the room that is left and the characters that raise the count.",
        sample: "१६० / ७०",
        keywords: "sms सन्देश sandesh message text length counter unicode gsm parts segments sparrow",
      }),
      component({
        slug: "citizenship-input",
        title: "Citizenship input",
        fullTitle: "Nepali Citizenship Certificate Input",
        description:
          "The number, district, date and type of a citizenship certificate, with the districts that only older ones name.",
        sample: "नागरिकता",
        keywords: "nagarikta नागरिकता praman patra प्रमाणपत्र jilla जिल्ला kyc id number certificate",
      }),
      component({
        slug: "address-picker",
        title: "Address picker",
        fullTitle: "Nepal Address Picker",
        description:
          "Province, district, municipality and ward, step by step or found by name.",
        sample: "कास्की",
        keywords: "thegana ठेगाना jilla जिल्ला palika पालिका wada वडा pradesh प्रदेश",
      }),
      component({
        slug: "postal-code-input",
        title: "Postal code input",
        fullTitle: "Nepal Postal Code Input",
        description:
          "The new postal code of any address, filled in from the municipality. Or type a code to find the place.",
        sample: "३०६०८",
        keywords: "hulak हुलाक कोड zip pin postcode post office 44600",
      }),
      component({
        slug: "map-picker",
        title: "Map picker",
        fullTitle: "Nepal Map Picker",
        description:
          "Choose a province or a district on a map of Nepal. Shares its values with the address picker.",
        sample: "७ प्रदेश",
        keywords: "naksa नक्सा thegana ठेगाना jilla जिल्ला pradesh प्रदेश",
      }),
      component({
        slug: "data-map",
        title: "Data map",
        fullTitle: "Nepal Data Map",
        searchTitle: "Nepal Map of Districts by Value",
        description:
          "Provinces or districts shaded by your own numbers, with a legend and the values as a table.",
        sample: "७७ जिल्ला",
        keywords:
          "naksa नक्सा tathyanka तथ्याङ्क jilla जिल्ला pradesh प्रदेश choropleth heatmap chart dashboard report statistics census janaganana जनगणना",
      }),
      component({
        slug: "land-area",
        tag: "nui-land-area-input",
        title: "Land area input",
        fullTitle: "Nepali Land Area Input",
        searchTitle: "Ropani, Aana, Bigha and Kattha Input",
        description:
          "Land in ropani, aana, paisa and daam, or in bigha, kattha and dhur, with the square feet and square metres.",
        source: "src/registry/nepali/ui/nepali-land-area-input.tsx",
        sample: "२-४-१-३",
        keywords:
          "jagga जग्गा kshetrafal क्षेत्रफल ropani रोपनी aana आना paisa पैसा daam दाम bigha बिघा kattha कठ्ठा कट्ठा dhur धुर sq ft square feet metre converter",
      }),
    ],
  },
  {
    title: "Money and lists",
    inMenu: true,
    pages: [
      component({
        slug: "amount-input",
        title: "Amount input",
        fullTitle: "Nepali Rupee Input",
        description:
          "Rupees with lakh and crore commas as you type, and the amount in words.",
        sample: "१,५०,०००",
        keywords: "paisa पैसा rupiya रुपैयाँ rakam रकम talab तलब salary price currency",
      }),
      component({
        slug: "receipt",
        title: "Receipt",
        fullTitle: "Nepali Receipt and Tax Invoice",
        description:
          "A paper bill or tax invoice with a BS date, VAT and the amount in words. It prints without the page around it.",
        sample: "रसिद",
        keywords: "paisa पैसा bill बिल rasid रसिद invoice tax kar कर bijak बीजक vat pan print",
      }),
      component({
        slug: "bill-maker",
        title: "Bill maker",
        fullTitle: "Nepali Bill and Invoice Form",
        description:
          "A form for writing a bill, with a discount, VAT, the total in words and the buyer’s PAN. Its value goes into the receipt.",
        sample: "बिल",
        keywords: "bill बिल banaune बनाउने invoice form bijak बीजक bikri बिक्री chhut छुट discount vat pan प्यान pos shop pasal पसल",
      }),
      component({
        slug: "exchange-rates",
        title: "Exchange rates",
        fullTitle: "Nepali Exchange Rates and Converter",
        searchTitle: "Nepal Exchange Rates and Currency Converter",
        description:
          "The day’s rates of Nepal Rastra Bank, and a converter to and from rupees. INR is counted per 100, as the bank quotes it.",
        sample: "विनिमय दर",
        keywords: "binimaya विनिमय dar दर mudra मुद्रा currency converter nrb rastra bank forex dollar डलर usd inr भारु",
      }),
      component({
        slug: "search",
        title: "Search",
        fullTitle: "Nepali Search",
        description:
          "A dropdown that finds श्रेष्ठ when you type “shrestha”, in any list you give it.",
        sample: "shrestha",
        keywords: "khoj खोज find select dropdown combobox",
      }),
      component({
        slug: "data-table",
        title: "Data table",
        fullTitle: "Nepali Data Table",
        description:
          "Sorts क to ज्ञ, finds names typed in English letters, and shows BS dates and lakh and crore.",
        sample: "क–ज्ञ",
        keywords: "talika तालिका list sort",
      }),
      component({
        slug: "display",
        tag: "nui-date",
        title: "Display",
        fullTitle: "Nepali Date and Amount Display",
        description:
          "Show BS dates, “३ दिन अघि” and lakh and crore amounts in tables, cards and text.",
        sample: "३ दिन अघि",
        keywords: "miti मिति paisa पैसा time ago relative",
      }),
      component({
        slug: "timeline",
        title: "Timeline",
        fullTitle: "Nepali Timeline",
        description:
          "What happened when, in BS: the steps of an application, or a history by month or year.",
        sample: "२०७९",
        keywords: "itihas इतिहास history status",
      }),
      component({
        slug: "activity-graph",
        title: "Activity graph",
        fullTitle: "Nepali Activity Graph",
        description:
          "A square for each day, by Nepali month. For attendance, habits, sales or study.",
        sample: "हाजिरी",
        keywords: "hajiri हाजिरी attendance heatmap chart",
      }),
    ],
  },
  {
    title: "Forms",
    inMenu: true,
    pages: [
      {
        href: "/docs/forms",
        title: "Forms guide",
        fullTitle: "Nepali Dates in Forms",
        description:
          "Use the fields in a plain form or with React Hook Form, and send dates to a server safely.",
        keywords: "faram फारम submit validation server zod react hook form",
      },
      component({
        slug: "form-steps",
        tag: undefined,
        title: "Form steps",
        fullTitle: "Nepali Form Steps",
        description:
          "A long form in steps, १, २, ३. Each step is checked before the next, and nothing is lost.",
        sample: "१ २ ३",
        keywords: "faram फारम wizard multi step",
      }),
      {
        href: "/docs/blocks/application-form",
        title: "Application form",
        fullTitle: "Nepali Application Form",
        description:
          "A job application with names in both scripts, date of birth, phone, address and salary.",
        source: "src/registry/nepali/blocks/nepali-application-form.tsx",
        scene: "application-form",
        sample: "आवेदन",
        keywords: "faram फारम aabedan आवेदन jagir जागिर job block",
      },
      {
        href: "/docs/blocks/phone-sign-in",
        title: "Phone sign in",
        fullTitle: "Nepali Phone Sign In",
        description:
          "A mobile number, then the code sent to it, with “send again” and clear errors.",
        source: "src/registry/nepali/blocks/nepali-phone-sign-in.tsx",
        isNew: true,
        sample: "साइन इन",
        keywords: "login otp लगइन mobile मोबाइल code कोड block",
      },
      {
        href: "/docs/blocks/delivery-form",
        title: "Delivery form",
        fullTitle: "Nepali Delivery Form",
        description:
          "Who gets a parcel and where: name, phone, address down to the ward, and a landmark.",
        source: "src/registry/nepali/blocks/nepali-delivery-form.tsx",
        isNew: true,
        sample: "डेलिभरी",
        keywords: "checkout ठेगाना thegana address shop pasal पसल block",
      },
      {
        href: "/docs/blocks/billing",
        title: "Billing",
        fullTitle: "Nepali Billing Form with Print",
        description:
          "Write a bill, save it, print it with its number, and start the next.",
        source: "src/registry/nepali/blocks/nepali-billing.tsx",
        isNew: true,
        sample: "बिल",
        keywords: "bill invoice बिल pasal पसल print vat block",
      },
    ],
  },
  {
    title: "Guides",
    pages: [
      {
        href: "/docs/laravel",
        title: "Laravel",
        fullTitle: "Nepali Fields for Laravel",
        searchTitle: "Nepali Date Picker for Laravel",
        description:
          "Bikram Sambat dates, addresses and rupees as HTML tags in Blade, with old input and validation.",
        keywords: "blade php html tag cdn npm mysql migration web component",
      },
      {
        href: "/docs/vue",
        title: "Vue",
        fullTitle: "Nepali Fields for Vue",
        searchTitle: "Nepali Date Picker for Vue",
        description: "Bikram Sambat dates, addresses and rupees as HTML tags in Vue, with v-model.",
        keywords: "vite nuxt html tag npm web component custom element typescript",
      },
      {
        href: "/docs/html",
        title: "HTML and PHP",
        fullTitle: "Nepali Fields for HTML and PHP",
        searchTitle: "Nepali Date Picker for HTML and PHP",
        description:
          "Bikram Sambat dates, addresses and rupees on any page, with one script and no build step.",
        keywords:
          "cdn script web component custom element angular svelte javascript jquery bootstrap mysql any framework tag",
      },
      {
        href: "/docs/react",
        title: "React without shadcn/ui",
        fullTitle: "Nepali Fields for React without shadcn/ui",
        description:
          "Bikram Sambat dates, addresses and rupees as HTML tags in React 19, with nothing else to set up.",
        keywords: "npm html tag web component typescript mui bootstrap",
      },
      {
        href: "/docs/date-field",
        title: "Light date field",
        fullTitle: "Light Nepali Date Field",
        searchTitle: "Light Nepali Date Picker for Any Website",
        description:
          "A Bikram Sambat date field of 8 KB, typed or picked, for HTML, Laravel, Vue and React.",
        keywords: "small lightweight jquery nepali datepicker sajan maharjan bootstrap miti tarikh मिति min max today dark css part",
      },
      {
        href: "/docs/html-tags",
        title: "All HTML tags",
        description: "Every tag for Nepali dates, addresses, rupees and more, and what it sends or takes.",
        keywords: "list reference attributes events min max dark nui web component custom element",
      },
    ],
  },
  {
    title: "About",
    pages: [
      {
        href: "/docs/questions",
        title: "Questions",
        fullTitle: "Common Questions",
        searchTitle: "Nepali Date Picker and BS Date Questions",
        description:
          "Short answers about Nepali dates, rupees, addresses and Preeti in React, Laravel, Vue, HTML and JavaScript.",
        keywords: "faq help prashna प्रश्न how which database save store free license angular react native",
      },
      {
        href: "/docs/versions",
        title: "Versions and support",
        fullTitle: "Versions, Browsers and Support",
        description:
          "Which version this is, how updates reach you, and what it was tested with.",
        keywords:
          "version changelog update upgrade release browser safari chrome firefox accessibility keyboard screen reader bundle size license mit maintainer security",
      },
      {
        href: "/docs/sources",
        title: "Sources",
        fullTitle: "Sources of the Dates and Places",
        description:
          "Where the dates, places and tax rules come from, and how they were checked.",
        keywords: "srot स्रोत reference law rules data official license credits",
      },
    ],
  },
]

const SMALL_WORDS = /^(a|an|and|as|at|but|by|for|from|in|of|on|or|the|to|with)$/

/** Names that are never written with a capital letter. */
const OWN_SPELLING = /^(npm|shadcn\/ui|nepali-date-converter)$/

/** "Date of birth" to "Date of Birth". */
export const titleCase = (title: string) =>
  title
    .split(" ")
    .map((word, i) =>
      OWN_SPELLING.test(word) || (i > 0 && SMALL_WORDS.test(word))
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ")

for (const group of DOCS) {
  group.title = titleCase(group.title)
  for (const page of group.pages) page.title = titleCase(page.title)
}

export const DOCS_PAGES = DOCS.flatMap((group) => group.pages)

/** What most forms need. For whoever is new and faces the whole list. */
export const START_HERE = [
  "date-picker",
  "address-picker",
  "amount-input",
  "name-input",
].map((slug) => DOCS_PAGES.find((page) => page.scene === slug)!)

/** Only for React with shadcn/ui: no tag, and code of its own to copy. */
export const isReactOnly = ({ href, tag }: DocsEntry) =>
  !tag && /^\/docs\/(components\/|blocks\/|forms$)/.test(href)

const inMenu = DOCS.filter((group) => group.inMenu).flatMap(({ pages }) => pages)
const page = (href: string) => DOCS_PAGES.find((page) => page.href === href)!

/** The links of the menu that are in no group. */
export const MENU_TOP = ["/docs", "/docs/components", "/docs/npm"].map(page)
export const MENU_END = ["/docs/questions", "/docs/versions", "/docs/sources"].map(page)

/** The pages before and after one, in the order of the menu. */
export function neighbours(href: string, forTags: boolean) {
  const menu = [
    ...MENU_TOP,
    ...inMenu.filter((page) => !forTags || !isReactOnly(page)),
    ...MENU_END,
  ]
  const at = menu.findIndex((page) => page.href === href)
  if (at >= 0) return [menu[at - 1], menu[at + 1]]
  // Under "Functions", or a guide, which stands for "Get Started".
  if (href.endsWith("-functions")) return [page("/docs/npm"), page("/docs/components")]
  return [undefined, page("/docs/components")]
}

/** Where a page is on the site, from the docs down to its group. */
export function docsTrail(href: string): { title: string; href: string }[] {
  if (href === "/docs") return []
  const group = DOCS.find(({ pages }) => pages.some((page) => page.href === href))
  const docs = { title: "Docs", href: "/docs" }
  // Only these groups have a place in the list of all components.
  if (!group?.pages.some((page) => page.scene)) return [docs]
  return [
    docs,
    { title: group.title, href: `/docs/components#${slugify(group.title)}` },
  ]
}

/** For whom a page is, after its description in a search result. Left out where it does not fit. */
function searchDescription(page: DocsEntry) {
  const isItem = /^\/docs\/(components|blocks)\//.test(page.href)
  if (!isItem) return page.description
  const long = `${page.description} Free, for React${page.tag ? ", Vue, Laravel and HTML" : " with shadcn/ui"}.`
  return long.length <= 160 ? long : page.description
}

/** The picture that is shown with a shared link. Drawn in `app/og`. */
export const shareImage = (href: string) => `/og${href}.png`

export function docsMetadata(href: string): Metadata {
  const page = DOCS_PAGES.find((page) => page.href === href)!
  const description = searchDescription(page)
  const heading = page.fullTitle ?? page.title
  const isComponent = href.startsWith("/docs/components/")
  // As many of the frameworks as a result of Google shows whole.
  const title =
    page.searchTitle ??
    (isComponent && page.tag
      ? [`${heading} for React, Vue and Laravel`, `${heading} for React and HTML`].find(
          (title) => title.length + SITE_NAME.length + 3 <= 60
        ) ?? heading
      : isComponent
        ? `${heading} for React`
        : heading)
  const images = [
    { url: shareImage(href), width: 1200, height: 630, alt: heading },
  ]
  return {
    title,
    description,
    // These take the place of the ones in the layout as a whole.
    openGraph: {
      type: "article",
      locale: "en_US",
      url: href,
      siteName: SITE_NAME,
      title,
      description,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

/** "Date of birth" to "date-of-birth". */
export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
