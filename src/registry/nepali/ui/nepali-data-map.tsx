"use client"

import * as React from "react"
import { cn } from "cn"

import type { NepaliLocale } from "@/registry/nepali/lib/nepali-address"
import { formatAmount } from "@/registry/nepali/lib/nepali-amount"
import {
  getMapGroup,
  getMapLimits,
  getMapPlaces,
  readMapValues,
  type MapLevel,
  type MapValues,
} from "@/registry/nepali/lib/nepali-data-map"
import {
  DISTRICT_SHAPES,
  MAP_HEIGHT,
  MAP_WIDTH,
  PROVINCE_SHAPES,
} from "@/registry/nepali/lib/nepali-map-data"

export interface NepaliDataMapProps {
  /**
   * A number for each place, by name in English or Nepali, or by the id of the
   * address picker. Places that are left out, or null, are shown as "No data".
   */
  values: MapValues
  /** What the values are of. They are not added up from one to the other. */
  level?: MapLevel
  /** What the numbers are. Shown above, and names the table. */
  caption: string
  /** Writes a value: `(value) => `${value}%``. Lakh commas by default. */
  formatValue?: (value: number) => string
  /** Where the shades change, such as [50, 70, 90]. Up to four read well. */
  steps?: readonly number[]
  locale?: NepaliLocale
  id?: string
  className?: string
}

const TEXT = {
  en: {
    province: "Province",
    district: "District",
    value: "Value",
    none: "No data",
    hint: "Choose a place to see its value.",
    below: (limit: string) => `Below ${limit}`,
    between: (from: string, to: string) => `${from} to below ${to}`,
    from: (limit: string) => `${limit} or more`,
  },
  ne: {
    province: "प्रदेश",
    district: "जिल्ला",
    value: "मान",
    none: "तथ्याङ्क छैन",
    hint: "मान हेर्न ठाउँ छान्नुहोस्।",
    below: (limit: string) => `${limit} भन्दा कम`,
    between: (from: string, to: string) => `${from} देखि ${to} भन्दा कम`,
    from: (limit: string) => `${limit} वा बढी`,
  },
}

/** Steps of the primary colour. The lightest still stands out from the card. */
function shadeOf(group: number, groups: number) {
  const part = groups > 1 ? 44 + (56 * group) / (groups - 1) : 72
  return `color-mix(in oklab, var(--primary) ${Math.round(part)}%, var(--card))`
}

/** An SVG, since high contrast modes and printers drop backgrounds. */
const Swatch = ({ fill }: { fill: string }) => (
  <svg aria-hidden viewBox="0 0 70 70" className="size-3.5 shrink-0 rounded-[3px]">
    <rect width="70" height="70" style={{ fill }} />
  </svg>
)

/**
 * The provinces or districts of Nepal, shaded by a number, with the values as a
 * table. The table says everything that the map does.
 */
export function NepaliDataMap({
  values,
  level = "district",
  caption,
  formatValue,
  steps,
  locale = "en",
  id,
  className,
}: NepaliDataMapProps) {
  const text = TEXT[locale]
  const ownId = React.useId()
  const captionId = `${ownId}-caption`
  const hatchId = `${ownId}-hatch`
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = React.useState<number>()
  const [hovered, setHovered] = React.useState<number>()

  const { byId, unknown } = React.useMemo(
    () => readMapValues(values, level),
    [values, level]
  )
  const unknownKeys = unknown.join(", ")
  React.useEffect(() => {
    if (unknownKeys)
      console.warn(`NepaliDataMap: there is no ${level} called ${unknownKeys}`)
  }, [unknownKeys, level])

  const limits = steps?.length
    ? [...new Set(steps)].sort((a, b) => a - b)
    : getMapLimits(byId.values())
  const format = (value: number) =>
    formatValue?.(value) ?? (formatAmount(value, locale) || String(value))

  const hatch = `url(#${hatchId})`
  const fillOf = (value: number | undefined) =>
    value === undefined
      ? hatch
      : shadeOf(getMapGroup(value, limits), limits.length + 1)

  // The highest first. Places without a value stay in their order, at the end.
  const rows = getMapPlaces(level)
    .map((place) => ({ ...place, value: byId.get(place.id) }))
    .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity) || 0)
  const describe = (place?: (typeof rows)[number]) =>
    place &&
    `${place.name[locale]}: ${place.value === undefined ? text.none : format(place.value)}`

  const active = rows.find((row) => row.id === (hovered ?? chosen))
  const shapes = level === "province" ? PROVINCE_SHAPES : DISTRICT_SHAPES
  const outline = shapes.find((shape) => shape[0] === active?.id)?.[4]

  const legend = [
    ...(byId.size === 0
      ? []
      : limits.length === 0
        ? [format([...byId.values()][0])]
        : [
            text.below(format(limits[0])),
            ...limits
              .slice(1)
              .map((to, i) => text.between(format(limits[i]), format(to))),
            text.from(format(limits[limits.length - 1])),
          ]
    ).map((label, i) => ({ label, fill: shadeOf(i, limits.length + 1) })),
    ...(byId.size < rows.length ? [{ label: text.none, fill: hatch }] : []),
  ]

  /** Moves the table and not the page, which would take the map away. */
  function show(place: number) {
    setHovered(undefined)
    setChosen(place)
    const box = scrollRef.current
    const row = box?.querySelector<HTMLElement>(`[data-place="${place}"]`)
    if (!box || !row) return
    const top = row.offsetTop
    const bottom = top + row.offsetHeight
    if (top < box.scrollTop) box.scrollTop = top
    else if (bottom > box.scrollTop + box.clientHeight)
      box.scrollTop = bottom - box.clientHeight
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const at = rows.findIndex((row) => row.id === chosen)
    const to = {
      ArrowDown: Math.min(at + 1, rows.length - 1),
      ArrowUp: Math.max(at - 1, 0),
      Home: 0,
      End: rows.length - 1,
    }[event.key]
    if (to === undefined) return
    event.preventDefault()
    show(rows[to].id)
  }

  /** Hovering is for a mouse. A finger or a pen chooses. */
  const hover = (event: React.PointerEvent, place?: number) => {
    if (event.pointerType === "mouse") setHovered(place)
  }

  return (
    <figure
      id={id}
      data-slot="nepali-data-map"
      lang={locale}
      className={cn("@container w-full min-w-0 text-sm", className)}
    >
      <figcaption id={captionId} className="text-base leading-snug font-medium">
        {caption}
      </figcaption>
      {/* Only what is chosen is said aloud, not all that a mouse passes. */}
      <p role="status" className="sr-only">
        {describe(rows.find((row) => row.id === chosen))}
      </p>
      <div className="mt-1 grid gap-x-8 gap-y-5 @3xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          <p aria-hidden className="min-h-5 text-muted-foreground print:hidden">
            {active ? (
              <span className="font-medium text-foreground tabular-nums">
                {describe(active)}
              </span>
            ) : (
              text.hint
            )}
          </p>
          <svg
            aria-hidden
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="mt-3 block w-full overflow-visible select-none"
            onPointerLeave={() => setHovered(undefined)}
          >
            <defs>
              <pattern
                id={hatchId}
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="24" height="24" className="fill-card" />
                <rect width="7" height="24" className="fill-muted-foreground/60" />
              </pattern>
            </defs>
            {shapes.map(([place, , , , path]) => (
              <path
                key={place}
                d={path}
                data-place={place}
                vectorEffect="non-scaling-stroke"
                style={{ fill: fillOf(byId.get(place)) }}
                className="cursor-pointer stroke-background stroke-1 transition-[fill] duration-300 ease-out motion-reduce:transition-none"
                onPointerEnter={(event) => hover(event, place)}
                onClick={() => show(place)}
              />
            ))}
            {/* Last, so that no neighbour lies over it. */}
            {["stroke-background stroke-[5]", "stroke-foreground stroke-2"].map(
              (stroke) => (
                <path
                  key={stroke}
                  d={outline}
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                  className={cn("pointer-events-none fill-none", stroke)}
                />
              )
            )}
          </svg>
          <ul
            data-slot="nepali-data-map-legend"
            className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-muted-foreground tabular-nums"
          >
            {legend.map(({ label, fill }) => (
              <li key={fill} className="flex items-center gap-2">
                <Swatch fill={fill} />
                {label}
              </li>
            ))}
          </ul>
        </div>
        <div
          ref={scrollRef}
          role="region"
          aria-labelledby={captionId}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerLeave={() => setHovered(undefined)}
          className="relative max-h-80 self-start overflow-y-auto overscroll-contain rounded-lg border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring print:max-h-none"
        >
          <table aria-labelledby={captionId} className="w-full">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-normal">
                  {text[level]}
                </th>
                <th scope="col" className="px-3 py-2 text-right font-normal">
                  {text.value}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.id}
                  data-place={row.id}
                  onPointerMove={(event) => hover(event, row.id)}
                  onClick={() => show(row.id)}
                  className={cn(
                    "h-9 border-b last:border-b-0 pointer-coarse:h-11",
                    row === active && "bg-accent text-accent-foreground"
                  )}
                >
                  <th scope="row" className="px-3 py-1.5 text-left font-normal">
                    <span className="flex items-center gap-2.5">
                      <Swatch fill={fillOf(row.value)} />
                      {row.name[locale]}
                    </span>
                  </th>
                  <td
                    className={cn(
                      "px-3 py-1.5 text-right tabular-nums",
                      row.value === undefined && "text-muted-foreground"
                    )}
                  >
                    {row.value === undefined ? text.none : format(row.value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </figure>
  )
}
