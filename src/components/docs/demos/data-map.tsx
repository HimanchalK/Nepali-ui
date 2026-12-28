"use client"

import { useLanguage } from "@/lib/language"
import { formatCompactAmount } from "@/registry/nepali/lib/nepali-amount"
import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import { NepaliDataMap } from "@/registry/nepali/ui/nepali-data-map"

/*
 * From the National Population and Housing Census 2078, National Statistics
 * Office: https://censusresults.nsonepal.gov.np/downloads/census-dataset
 */

/** Of the people aged 5 and over, those who can read and write, in percent. */
export const LITERACY = {
  Taplejung: 82.2, Sankhuwasabha: 79.7, Solukhumbu: 76.9, Okhaldhunga: 73.9,
  Khotang: 76.0, Bhojpur: 78.9, Dhankuta: 81.4, Tehrathum: 81.9,
  Panchthar: 82.3, Ilam: 83.4, Jhapa: 82.8, Morang: 78.6, Sunsari: 78.1,
  Udayapur: 77.2, Saptari: 67.7, Siraha: 65.1, Dhanusha: 65.2, Mahottari: 59.8,
  Sarlahi: 60.3, Rautahat: 57.8, Bara: 64.5, Parsa: 69.1, Dolakha: 72.3,
  Sindhupalchok: 68.0, Rasuwa: 69.6, Dhading: 72.4, Nuwakot: 69.1,
  Kathmandu: 89.2, Bhaktapur: 88.0, Lalitpur: 88.1, Kavrepalanchok: 75.7,
  Ramechhap: 68.1, Sindhuli: 72.6, Makwanpur: 77.8, Chitwan: 83.7, Gorkha: 72.4,
  Manang: 78.4, Mustang: 75.1, Myagdi: 79.7, Kaski: 87.7, Lamjung: 77.5,
  Tanahun: 81.6, "Nawalparasi East": 82.4, Syangja: 81.7, Parbat: 80.1,
  Baglung: 80.0, "Rukum East": 71.4, Rolpa: 75.6, Pyuthan: 80.1, Gulmi: 80.3,
  Arghakhanchi: 80.0, Palpa: 83.7, "Nawalparasi West": 78.0, Rupandehi: 81.2,
  Kapilvastu: 71.8, Dang: 81.4, Banke: 73.4, Bardiya: 76.9, Dolpa: 67.0,
  Mugu: 68.1, Humla: 63.8, Jumla: 70.2, Kalikot: 72.7, Dailekh: 75.5,
  Jajarkot: 75.5, "Rukum West": 75.7, Salyan: 77.3, Surkhet: 82.7, Bajura: 71.2,
  Bajhang: 70.5, Darchula: 77.8, Baitadi: 76.8, Dadeldhura: 78.2, Doti: 70.7,
  Achham: 72.6, Kailali: 77.6, Kanchanpur: 79.6,
}

export const POPULATION = {
  Koshi: 4961412,
  Madhesh: 6114600,
  Bagmati: 6116866,
  Gandaki: 2466427,
  Lumbini: 5122078,
  Karnali: 1688412,
  Sudurpashchim: 2694783,
}

export function LiteracyMapDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliDataMap
      locale={locale}
      caption={say("People aged 5 and over who can read and write, 2078 BS")}
      values={LITERACY}
      formatValue={(value) =>
        `${locale === "ne" ? toDevanagariDigits(value) : value}%`
      }
    />
  )
}

export function PopulationMapDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliDataMap
      level="province"
      locale={locale}
      caption={say("Population in 2078 BS")}
      values={POPULATION}
      formatValue={(value) => formatCompactAmount(value, locale)}
    />
  )
}

export function StepsMapDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliDataMap
      level="province"
      locale={locale}
      caption={say("Orders this week (made up)")}
      values={{ Koshi: 24, Madhesh: 8, Bagmati: 131, Gandaki: 50, Lumbini: 0 }}
      steps={[10, 50, 100]}
    />
  )
}
