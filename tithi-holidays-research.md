# Tithi, holidays, festivals, upcoming days: research

Checked 2026-12-27. Nothing is built yet. The PDFs and scripts behind this are in `.claude/research/tithi-holidays/` (ignored by git).

## Tithi

- **The official source exists.** The Panchanga committee (नेपाल पञ्चाङ्ग निर्णायक विकास समिति) publishes राष्ट्रिय-पञ्चाङ्गम् for 2082 and 2083 as PDFs, linked from npns.gov.np: [2083](https://giwmscdnone.gov.np/media/pages/files/FORMAT-2083-A_7f75xmb.pdf), [2082](https://giwmscdnone.gov.np/media/pages/files/npnbs_2082_ussfian.pdf). The site itself returned errors on the day; its pages were read through archive.org.
- **The method is confirmed.** The committee's chair said calendars must use the सौरोक्त method (Surya Siddhanta) for the panchanga part, and that 2083 was approved that way ([Online Khabar, 26 Bhadau 2083](https://www.onlinekhabar.com/2026/09/2015441/calendar-decision-development-committee-calls-on-those-who-want-to-publish-calendars)).
- **Measured.** Our own code, written from Burgess's translation, against all 730 days of both volumes, read by eye from the scans:

| Compared with | Days | Surya Siddhanta | Modern astronomy |
| --- | --- | --- | --- |
| Rashtriya Panchangam 2082 and 2083 | 730 | 730 | 670 |
| Hamro Patro, 14 months of 2079 to 2083 | 426 | 421 | 388 |
| NepDate 2078 and 2081 (origin not stated) | 730 | 730 | 655 |

- The time each tithi ends is within 3 minutes of the almanac on every day that has one.
- One constant is not from the translation: 488,199 turns of the moon's apogee, not 488,203. With 488,203, 725 of 730 days match and times are up to 20 minutes off. The published description by Reingold and Dershowitz uses 488,199 too.
- The five Hamro Patro misses: 6 Mangsir 2079, and 23 to 26 Shrawan 2080. On those four days it follows modern astronomy, unlike in its other months. NepDate has the same five values. No official almanac for those years was found.
- **Skipped and repeated tithi**: over 20 years (2075 to 2094) 280 are skipped and 163 repeated. The almanac prints both, and all of 2082 and 2083 are right.
- **Adhik month**: 2083 has one, अधिक ज्येष्ठ, 3 Jestha to 1 Asar. The lunar month and the adhik month can be worked out too. They agree with the headings read so far (the first 11 of 2083, the first 3 of 2082); the rest are to be checked in the tests.
- **Close to sunrise**: with a 3 minute error, a tithi that ends within about 5 minutes of sunrise could be off by a day in a year we have not checked. The add-on should say so for that day.

## Public holidays

- **Source**: Nepal Gazette, Part 5, Khanda 75, No. 67, 2082/11/18, from the [Ministry of Home Affairs](https://moha.gov.np/en/page/government-and-public-holidays-in-2083). All 12 pages read. Second source: [Pradhan & Associates](https://www.pradhanlaw.com/file-upload/files/ListofPubl-1773204479.pdf). The dates of the religious holidays also agree with the Panchangam.
- **Where the two differ, the Gazette counts**: Women's Day (24 Falgun) is for everyone in the Gazette (6.1), only for women at Pradhan. Gaura is listed on its own for those who keep it (2.2), on the same day as Janmashtami.
- **Kinds of audience in the Gazette**: everyone; Kathmandu Valley; Newar, Dura, Kirat, Muslim, Sikh communities; women employees; employees with disabilities; schools; named districts (Holi on 7 or 8 Chaitra, Siruwa Pawani).
- **Settled during the year**:

| Day | Date | For | Source |
| --- | --- | --- | --- |
| Bakra Eid | 14 Jestha | everyone | [Education Samachar](https://www.educationsamachar.com.np/news/3865/) |
| Bhoto Jatra | 6 Asar | Kathmandu Valley | [Kantipur](https://ekantipur.com/national/2026/06/20/president-poudel-observes-bhoto-jatra-37-00.html) for the day; the holiday from the Gazette's rule |
| Mohammad Jayanti | 10 Bhadau | Muslims | [Nepal Press](https://www.nepalpress.com/2026/08/25/756955/wednesday-is-a-public-holiday-only-for-muslims/) |
| Gen Z Martyrs' Day | 23 Bhadau | everyone, added later; the Gazette had offices open | [Artha Bazar](https://arthabazar.com/133060) |
| Guru Nanak Jayanti | 8 Mangsir | Sikhs | [Radio Nepal](https://radionepalonline.com/2026/11/24/750614.html), Panchangam |

- **Still open in 2083**: Eid al-Fitr, not announced. Siruwa Pawani has no date in the Gazette. Shown as "date not announced".
- **Not settled**: Nepal Press (24 December) counts four days added during the year. We found two for everyone. The other two were not found.
- **2084**: no notice found. Shown as "not published yet".
- Provinces may add up to 6 days each. Not included; people can add their own.

## Festivals

- **Source**: the festival column of the Panchangam, a printed patro by the committee that decides them. The committee's [Dashain notice](https://giwmscdnone.gov.np/media/pdf_upload/Dashain%202083_dzoktsj.pdf) agrees with it for Dashain 2083.
- **Festivals are data, not a calculation.** Examples from 2083 of why the sunrise tithi is not enough:

| Festival | Kept on | Tithi at sunrise |
| --- | --- | --- |
| Laxmi Puja | 22 Kartik | चतुर्दशी, औंसी comes at 10:54 |
| Maha Shivaratri | 22 Falgun | त्रयोदशी |
| Holi in the hills | 7 Chaitra | चतुर्दशी |

- Haribodhini Ekadashi is on 4 Mangsir, a day with एकादशी. careerkyt shows दशमी there because it uses the modern method.

## Upcoming days and long weekends

- **Sunday is a weekly holiday now.** The cabinet decided on 22 Chaitra 2082 that government offices close on Saturday and Sunday, because of the fuel shortage ([Al Jazeera](https://www.aljazeera.com/news/2026/4/5/nepal-announces-two-day-weekends-as-fuel-crisis-caused-by-iran-war-deepens)). The government [denied ending it](https://www.ratopati.com/story/568580/sunday-holiday-is-not-being-abolished) in Jestha 2083, and it still applied on [24 December 2026](https://dev.nepalpress.com/2026/12/24/793260/4-consecutive-days-of-public-holidays-from-today-145-days-in-2083-bs/).
- It is a temporary measure and may end. Reports differ on whether schools are included. One municipality opens on Sundays. Many private offices only close on Saturday. So the weekend has to be a setting.
- The Gazette for 2083 was printed before that decision and only lists Saturdays.

## Plan (agreed on 2026-12-27, look A: tithi under the date, 48px a row)

**One small change to the plain components**: an optional `dayInfo` prop on `NepaliCalendar` and `NepaliEventCalendar`, a function from a date to `{ tithi?, holiday?, festival?, label? }`. Without it they draw exactly what they draw now. The pickers pass it on already, because they hand their other props to the calendar. No new dependency and no data.

| Item | What it adds |
| --- | --- |
| `nepali-tithi` | `getTithi(date)`: number, paksha, lunar month, adhik, when it ends, skipped or repeated, close to sunrise. `tithiInfo` for `dayInfo`. Code only, no tables. |
| `nepali-holidays` | The 2083 list with audience, status and "checked on" date. `getHolidays(year)` says `published: false` for 2084. `holidayInfo({ audience, change })` to choose who it is for and to add, move or remove days. |
| `nepali-festivals` | Festivals from the Panchangam, 2083. `festivalInfo`. A festival that is also a holiday points to it, so its name is not shown twice. |
| `nepali-upcoming-days` | A component and `findLongWeekends()`. Takes any list of days, so it holds no data and works with the user's own events. `weekend` is a setting. |

`joinDays(tithiInfo, holidayInfo(), festivalInfo)` puts them together. Holidays and festivals are also given as events for the event calendar.

**A full day cell**: the date in the middle (red on a holiday, like Saturday), the tithi under it, a small dot at the top left for a festival, and the AD date at the top right. A row is 48px with a tithi and 44px without. Names are in a note below for the chosen day, and in the label for screen readers.
