"use client"

import * as React from "react"
import Link from "next/link"

import { WithNepali } from "@/components/site/with-nepali"
import { NewTag } from "@/components/site/new-tag"
import type { SceneName } from "@/components/scenes/scenes"
import { useReducedMotion } from "@/components/scenes/use-step"

/** Loaded when one is to play. Until then the still picture stays. */
const Scene = React.lazy(() =>
  import("@/components/scenes/scene").then(({ Scene }) => ({ default: Scene }))
)

/** A page of the docs with its scene, which plays under the pointer or focus. */
export function SceneCard({
  href,
  title,
  isNew,
  description,
  scene,
  children,
}: {
  href: string
  title: string
  isNew?: boolean
  description: string
  /** Without one, the picture stays as it is. */
  scene?: SceneName
  /** The `StillScene`, or another picture. */
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const [active, setActive] = React.useState(false)
  const playing = active && !reduced
  return (
    <Link
      href={href}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="lift group flex flex-col overflow-hidden rounded-xl border bg-card outline-none hover:border-input focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <React.Suspense fallback={children}>
        {playing && scene ? <Scene name={scene} playing /> : children}
      </React.Suspense>
      <span className="block px-4 pt-3.5 pb-4">
        <span className="block text-lg leading-snug font-semibold transition-colors group-hover:text-primary">
          {title}
          {isNew && <NewTag className="ml-2 align-[0.1em]" />}
        </span>
        <span className="mt-0.5 block leading-snug text-pretty text-muted-foreground">
          <WithNepali>{description}</WithNepali>
        </span>
      </span>
    </Link>
  )
}
