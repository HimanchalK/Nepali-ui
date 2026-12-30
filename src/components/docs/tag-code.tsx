"use client"

import * as React from "react"

const TagCodeContext = React.createContext<React.ReactNode>(null)

/** The HTML tag of a page, for the code of the example inside. */
export function TagCode({
  code,
  children,
}: {
  code: React.ReactNode
  children: React.ReactNode
}) {
  return <TagCodeContext value={code}>{children}</TagCodeContext>
}

export const useTagCode = () => React.useContext(TagCodeContext)
