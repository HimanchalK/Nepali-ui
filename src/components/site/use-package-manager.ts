import * as React from "react"

import { RUNNERS } from "@/lib/site"

export type PackageManager = keyof typeof RUNNERS
export const PACKAGE_MANAGERS = Object.keys(RUNNERS) as PackageManager[]

const KEY = "nepali-ui-package-manager"
const listeners = new Set<() => void>()
/** For windows that refuse to store anything. */
let chosen: string | null = null

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  addEventListener("storage", onChange)
  return () => {
    listeners.delete(onChange)
    removeEventListener("storage", onChange)
  }
}

function read(): PackageManager {
  let stored = chosen
  try {
    stored = localStorage.getItem(KEY) ?? chosen
  } catch {}
  return PACKAGE_MANAGERS.find((name) => name === stored) ?? "npm"
}

function choose(name: PackageManager) {
  chosen = name
  try {
    localStorage.setItem(KEY, name)
  } catch {}
  listeners.forEach((listener) => listener())
}

/** The package manager for every command on the site, kept for the next visit. */
export const usePackageManager = () =>
  [React.useSyncExternalStore(subscribe, read, () => "npm" as const), choose] as const
