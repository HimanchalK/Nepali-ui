import type {
  NepaliDayInfo,
  NepaliDayInfoOf,
  NepaliDayNote,
} from "@/registry/nepali/lib/nepali-date"

/** Notes about a day, with what screen readers say for it. */
export function toDayInfo(notes: readonly NepaliDayNote[]): NepaliDayInfo {
  const spoken = notes.filter(({ kind }) => kind !== "none")
  return {
    notes,
    isFestival: spoken.some(({ kind }) => kind === "festival") || undefined,
    label:
      spoken
        .map(({ kind, text, detail }) =>
          kind === "holiday" && detail ? `${text}, ${detail}` : text
        )
        .join(", ") || undefined,
  }
}

/**
 * Puts several sources together for `dayInfo` of a calendar:
 * `joinDays(holidayInfo(), festivalInfo, tithiInfo)`. A festival with the name
 * of a holiday that is shown is not said twice.
 */
export function joinDays(...sources: readonly NepaliDayInfoOf[]): NepaliDayInfoOf {
  return (date, locale) => {
    const infos = sources.flatMap((source) => source(date, locale) ?? [])
    if (infos.length < 2) return infos[0]
    const all = infos.flatMap(({ notes }) => notes ?? [])
    const holidays = new Set(all.flatMap(({ id }) => id ?? []))
    const notes = all.filter(
      ({ sameAs }) => sameAs === undefined || !holidays.has(sameAs)
    )
    return {
      ...toDayInfo(notes),
      // Also for a source of your own, without notes.
      label:
        [
          toDayInfo(notes).label,
          ...infos.map((info) => (info.notes ? undefined : info.label)),
        ]
          .filter(Boolean)
          .join(", ") || undefined,
      isHoliday: infos.some(({ isHoliday }) => isHoliday) || undefined,
      isFestival: infos.some(({ isFestival }) => isFestival) || undefined,
      tithi: infos.find(({ tithi }) => tithi)?.tithi,
    }
  }
}
