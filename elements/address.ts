import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"

import { readObject, toJSON } from "./json"

const PARTS = ["province", "district", "municipality", "ward"] as const

/** The ids in the JSON of an address, or null if the text is none. */
export function readAddress(text: string): NepaliAddress | null {
  const data = readObject(text)
  if (!data) return null
  const address: NepaliAddress = {}
  for (const part of PARTS) {
    // Ids may come back from a form as text.
    const id = Number(data[part])
    if (Number.isInteger(id) && id > 0) address[part] = id
  }
  return address
}

/** "" for an address with nothing chosen. */
export const addressText = (address: NepaliAddress) => toJSON(address)
