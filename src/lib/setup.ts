"use client"

import * as React from "react"

import { GUIDES, SETUP_KEY, SETUPS, type Setup } from "@/lib/setup-script"

export { GUIDES, SETUPS, type Setup }

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributeFilter: ["data-setup"] })
  return () => observer.disconnect()
}

const read = () => {
  const setup = root().dataset.setup
  return setup && Object.hasOwn(SETUPS, setup) ? (setup as Setup) : undefined
}

export function setSetup(setup: Setup, { keep = true } = {}) {
  root().dataset.setup = setup
  showInAddress(location.pathname)
  try {
    if (keep || !localStorage.getItem(SETUP_KEY)) localStorage.setItem(SETUP_KEY, setup)
  } catch {
    // Private windows may refuse. It then lasts until the page closes.
  }
}

/** So that the address of a component, when shared, opens with the same code. */
export function showInAddress(path: string) {
  const setup = read()
  if (!setup || !path.startsWith("/docs/components/")) return
  const url = new URL(location.href)
  if (url.searchParams.get("for") === setup) return
  url.searchParams.set("for", setup)
  history.replaceState(history.state, "", url)
}

/** What was chosen to build with. Nothing yet, for a new visitor. */
export const useSetup = () =>
  React.useSyncExternalStore<Setup | undefined>(subscribe, read, () => undefined)
