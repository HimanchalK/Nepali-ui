"use client"

import * as React from "react"

import { SETUP_KEY, type Setup } from "@/lib/setup-script"

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributeFilter: ["data-setup"] })
  return () => observer.disconnect()
}

export function setSetup(setup: Setup) {
  root().dataset.setup = setup
  try {
    localStorage.setItem(SETUP_KEY, setup)
  } catch {
    // Private windows may refuse. It then lasts until the page closes.
  }
}

/** The setup chosen on the site. What is only for one has `data-for`. */
export const useSetup = () =>
  React.useSyncExternalStore<Setup>(
    subscribe,
    () => (root().dataset.setup === "tag" ? "tag" : "react"),
    () => "react"
  )
