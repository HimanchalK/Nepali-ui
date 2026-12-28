import {
  DISTRICTS,
  PROVINCES,
  type Place,
} from "@/registry/nepali/lib/nepali-address"

export type MapLevel = "province" | "district"

/** Numbers by place: its id, or its name in English or Nepali. */
export type MapValues = Readonly<Record<string, number | null | undefined>>

export const getMapPlaces = (level: MapLevel): readonly Place[] =>
  level === "province" ? PROVINCES : DISTRICTS

/** "Rukum (East)" and "RUKUM EAST" are the same, and so are काठमाडौं and काठमाडौँ. */
const simplify = (name: string) =>
  name
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, "")
    .replace(/ँ/g, "ं")
    .replace(/[^\p{L}\p{M}\d]+/gu, " ")
    .trim()
    .replace(/ (province|district|प्रदेश|जिल्ला)$/, "")

const createLookup = (level: MapLevel, others: [string, number][]) =>
  new Map([
    ...getMapPlaces(level).flatMap(({ id, name }): [string, number][] => [
      [String(id), id],
      [simplify(name.en), id],
      [simplify(name.ne), id],
    ]),
    ...others,
  ])

/** With the spellings of the census of 2078 that differ from ours. */
const LOOKUP: Record<MapLevel, Map<string, number>> = {
  province: createLookup("province", [
    ["province 1", 1],
    ["sudurpaschim", 7],
  ]),
  district: createLookup("district", [
    ["terhathum", 13],
    ["dhanusa", 20],
    ["chitawan", 24],
    ["nawalparasi bardaghat susta east", 43],
    ["tanahu", 46],
    ["kapilbastu", 47],
    ["nawalparasi bardaghat susta west", 48],
  ]),
}

/**
 * The id of a province or district, from its name in either language or from
 * the id itself. Undefined if there is no such place.
 */
export const findMapPlace = (
  key: string | number,
  level: MapLevel = "district"
): number | undefined => LOOKUP[level].get(simplify(String(key)))

/** The values by id, and the keys that are no place of this level. */
export function readMapValues(values: MapValues, level: MapLevel) {
  const byId = new Map<number, number>()
  const unknown: string[] = []
  for (const [key, value] of Object.entries(values)) {
    const id = findMapPlace(key, level)
    if (id === undefined) unknown.push(key)
    // A rate of something divided by zero is no value either.
    else if (typeof value === "number" && Number.isFinite(value))
      byId.set(id, value)
  }
  return { byId, unknown }
}

/**
 * Where the shades change, for up to five with about as many different values
 * in each. Every limit is one of the values, and belongs to the shade above it.
 */
export function getMapLimits(values: Iterable<number>): number[] {
  const all = [...new Set(values)].sort((a, b) => a - b)
  const limits = [1, 2, 3, 4].map((k) => all[Math.floor((all.length * k) / 5)])
  return [...new Set(limits)].filter((limit) => limit > all[0])
}

/** Which shade a value has, from 0 for the lightest. */
export const getMapGroup = (value: number, limits: readonly number[]) =>
  limits.filter((limit) => value >= limit).length
