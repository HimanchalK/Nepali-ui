"use client"

import * as React from "react"
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckIcon,
  ImageIcon,
  MinusIcon,
  PlusIcon,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import {
  MAX_PHOTO_ZOOM,
  PHOTO_START,
  clampPhotoView,
  explainPhotoError,
  fitPhoto,
  formatPhotoKB,
  formatPhotoLimits,
  formatPhotoNumber,
  formatPhotoPixels,
  getPhotoArea,
  limitPhotoSize,
  movePhoto,
  toPhotoName,
  zoomPhoto,
  type PhotoError,
  type PhotoProblem,
  type PhotoView,
} from "@/registry/nepali/lib/nepali-photo"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"

export interface NepaliPhotoInputProps {
  /** Size of the finished photo in pixels. */
  width: number
  height: number
  /** The smallest and the largest file that is allowed, in KB. */
  minKB?: number
  maxKB?: number
  /** Id of the file field, for a label's `htmlFor`. */
  id?: string
  /** Name in a form, which receives the finished JPEG as a file. */
  name?: string
  /**
   * Controls the photo. A file of your own is opened like a chosen one, and
   * undefined takes the photo away.
   */
  value?: File | null
  /** A photo to start with. */
  defaultValue?: File
  /** The finished JPEG, or undefined while there is none within the limits. */
  onValueChange?: (file: File | undefined) => void
  /** Language of the digits and words: English or Nepali. */
  locale?: "en" | "ne"
  required?: boolean
  disabled?: boolean
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
  "aria-invalid"?: boolean
}

const TEXT = {
  en: {
    choose: "Choose a photo",
    drop: "or drop one here",
    opening: "Opening the photo…",
    another: "Choose another",
    remove: "Remove",
    frame: "Photo in the frame",
    drag: "Drag the photo to move it.",
    keys: "The arrow keys move it too, and plus and minus zoom.",
    zoom: "Zoom",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    left: "Move the photo left",
    right: "Move the photo right",
    up: "Move the photo up",
    down: "Move the photo down",
    needed: "Needed:",
    preparing: "Preparing the photo…",
    failed: "The photo could not be saved. Choose another one.",
    enlarged: "The photo has too few pixels here and will look blurred.",
    tooLarge: (size: string, limit: string) =>
      `This photo comes to ${size} KB, and at most ${limit} KB is allowed. One with a plain background makes a smaller file.`,
    tooSmall: (size: string, limit: string) =>
      `This photo comes to only ${size} KB, and at least ${limit} KB is needed. A sharper one makes a larger file.`,
    notAPhoto: "This file is not a photo. Choose a JPEG or PNG.",
    broken: "This photo can not be opened. The file may be damaged.",
    unsupported: (kind: string | null) =>
      `This browser can not open ${kind ? `${kind} photos` : "this kind of photo"}. Save it as a JPEG and choose that.`,
  },
  ne: {
    choose: "फोटो छान्नुहोस्",
    drop: "वा यहाँ ल्याएर छोड्नुहोस्",
    opening: "फोटो खुल्दै छ…",
    another: "अर्को छान्नुहोस्",
    remove: "हटाउनुहोस्",
    frame: "फ्रेमभित्रको फोटो",
    drag: "फोटो सार्न तान्नुहोस्।",
    keys: "एरो किले पनि फोटो सर्छ, अनि प्लस र माइनसले ठूलो र सानो हुन्छ।",
    zoom: "फोटोको आकार",
    zoomIn: "ठूलो पार्नुहोस्",
    zoomOut: "सानो पार्नुहोस्",
    left: "फोटो बायाँ सार्नुहोस्",
    right: "फोटो दायाँ सार्नुहोस्",
    up: "फोटो माथि सार्नुहोस्",
    down: "फोटो तल सार्नुहोस्",
    needed: "चाहिने:",
    preparing: "फोटो तयार हुँदै छ…",
    failed: "फोटो सेभ गर्न सकिएन। अर्को छान्नुहोस्।",
    enlarged: "यहाँ फोटोको पिक्सेल कम छ, त्यसैले धमिलो देखिन्छ।",
    tooLarge: (size: string, limit: string) =>
      `यो फोटो ${size} केबीको बन्छ, तर बढीमा ${limit} केबी हुनुपर्छ। पछाडिको भाग सादा भएको फोटो सानो बन्छ।`,
    tooSmall: (size: string, limit: string) =>
      `यो फोटो ${size} केबीको मात्र बन्छ, तर कम्तीमा ${limit} केबी हुनुपर्छ। अझ प्रस्ट फोटो ठूलो बन्छ।`,
    notAPhoto: "यो फाइल फोटो होइन। JPEG वा PNG छान्नुहोस्।",
    broken: "यो फोटो खुलेन। फाइल बिग्रिएको हुन सक्छ।",
    unsupported: (kind: string | null) =>
      `यो ब्राउजरमा ${kind ? `${kind} फोटो` : "यस्तो फोटो"} खुल्दैन। JPEG मा सेभ गरेर त्यही छान्नुहोस्।`,
  },
}

/** With these an iPhone turns its HEIC photos into JPEG by itself. */
const ACCEPT = "image/jpeg,image/png,image/webp"

const STEP = 0.02
const LONG_STEP = 0.1
const ZOOM_STEP = 1.15

/** The canvas is drawn at once. The file waits until the photo rests. */
const REST_MS = 150

interface OpenedPhoto {
  canvas: HTMLCanvasElement
  name: string
}

interface Photo extends OpenedPhoto {
  key: number
}

/** What came of one view of one photo. */
interface Result {
  photo: Photo
  view: PhotoView
  bytes: number
  /** Missing if there was a problem. */
  file?: File
  problem: PhotoProblem | "failed" | null
}

/** Opens a file, and draws it upright and on white on a canvas of its own. */
async function openPhoto(file: File): Promise<OpenedPhoto | PhotoError> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    await new Promise((resolve, reject) => {
      image.onload = resolve
      image.onerror = reject
      image.src = url
    })
    // An image turns itself upright, and so do its sizes and its drawing.
    const natural = { width: image.naturalWidth, height: image.naturalHeight }
    if (!natural.width || !natural.height) throw new Error("No size")
    const { width, height } = limitPhotoSize(natural)
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")!
    context.imageSmoothingQuality = "high"
    // A JPEG has no transparency, and would be black there.
    context.fillStyle = "#fff"
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)
    return { canvas, name: toPhotoName(file.name) }
  } catch {
    const start = await file.slice(0, 12).arrayBuffer().catch(() => new ArrayBuffer(0))
    return explainPhotoError(new Uint8Array(start), file.type)
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Gives the memory back now. Safari keeps it for long otherwise. */
function freeCanvas(canvas: HTMLCanvasElement | null) {
  if (canvas) canvas.width = canvas.height = 0
}

/** Puts the finished file into the file field, as if it had been chosen. */
function fillField(input: HTMLInputElement | null, file?: File) {
  if (!input) return
  if (!file) {
    input.value = ""
    return
  }
  const transfer = new DataTransfer()
  transfer.items.add(file)
  input.files = transfer.files
}

/**
 * A photo for an application form: chosen, moved and zoomed inside a frame,
 * and saved as a JPEG with the wanted pixels and KB. Nothing leaves the
 * browser before the form is sent.
 */
export function NepaliPhotoInput(props: NepaliPhotoInputProps) {
  const {
    width,
    height,
    minKB,
    maxKB,
    id,
    name,
    value,
    defaultValue,
    onValueChange,
    locale = "en",
    required,
    disabled,
    className,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedby,
    "aria-invalid": ariaInvalid,
  } = props
  const text = TEXT[locale]
  const frame = { width, height }
  const ownId = React.useId()
  const inputId = id ?? `${ownId}-file`
  const messageId = `${ownId}-message`
  const hintId = `${ownId}-hint`

  const inputRef = React.useRef<HTMLInputElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [photo, setPhoto] = React.useState<Photo | null>(null)
  const [view, setView] = React.useState(PHOTO_START)
  const [result, setResult] = React.useState<Result | null>(null)
  const [error, setError] = React.useState<PhotoError | null>(null)
  const [isOpening, setIsOpening] = React.useState(false)
  const [isOver, setIsOver] = React.useState(false)

  /** Counts the files, so that only the latest one is shown. */
  const turn = React.useRef(0)
  const source = React.useRef<HTMLCanvasElement | null>(null)
  /** The file the parent knows of, or null before the first one. */
  const known = React.useRef<{ file?: File } | null>(null)
  /** Files that were made here. They come back through `value`. */
  const made = React.useRef(new WeakSet<File>())
  const pointers = React.useRef(new Map<number, { x: number; y: number }>())

  /** A `<fieldset disabled>` around it counts too, but React isn't told. */
  const isOff = () => disabled || !!inputRef.current?.matches(":disabled")

  function tell(file?: File) {
    if (known.current && known.current.file === file) return
    known.current = { file }
    onValueChange?.(file)
  }

  function clear() {
    turn.current++
    freeCanvas(source.current)
    source.current = null
    made.current = new WeakSet()
    pointers.current.clear()
    fillField(inputRef.current)
    setPhoto(null)
    setResult(null)
    setError(null)
    setIsOpening(false)
  }

  async function open(file: File) {
    const mine = ++turn.current
    setError(null)
    setIsOpening(true)
    const opened = await openPhoto(file)
    if (mine !== turn.current) {
      if ("canvas" in opened) freeCanvas(opened.canvas)
      return
    }
    setIsOpening(false)
    if ("reason" in opened) {
      // The photo from before stays, if there is one.
      setError(opened)
      return
    }
    freeCanvas(source.current)
    source.current = opened.canvas
    pointers.current.clear()
    fillField(inputRef.current)
    setPhoto({ ...opened, key: mine })
    setView(PHOTO_START)
  }

  const isControlled = "value" in props
  const given = (isControlled ? value : defaultValue) ?? undefined
  function follow() {
    const isFirst = known.current === null
    if (!isFirst && (!isControlled || known.current!.file === given)) return
    known.current = { file: given }
    if (given && made.current.has(given)) return
    // Shown again after React had hidden it, with its photo still here.
    if (isFirst && source.current) return
    if (given) void open(given)
    else if (!isFirst) clear()
  }

  function finish(next: Result) {
    if (next.file) made.current.add(next.file)
    fillField(inputRef.current, next.file)
    setResult(next)
    tell(next.file)
  }

  /** For the effects, which would run too often if they depended on these. */
  const latest = React.useRef({ follow, finish })
  React.useEffect(() => {
    latest.current = { follow, finish }
  })

  React.useEffect(() => latest.current.follow(), [given])

  React.useEffect(
    () => () => {
      turn.current++
      known.current = null
      // What was opening is dropped, and must not hold the form when React
      // shows this again.
      setIsOpening(false)
    },
    []
  )

  useFormReset(inputRef, () => {
    clear()
    if (defaultValue) void open(defaultValue)
    else tell()
  })

  // What is seen in the frame is the finished photo, pixel for pixel.
  React.useLayoutEffect(() => {
    const context = canvasRef.current?.getContext("2d")
    if (!photo || !context) return
    const area = getPhotoArea(photo.canvas, { width, height }, view)
    context.imageSmoothingQuality = "high"
    context.fillStyle = "#fff"
    context.fillRect(0, 0, width, height)
    context.drawImage(
      photo.canvas,
      ...([area.x, area.y, area.width, area.height] as const),
      ...([0, 0, width, height] as const)
    )
  }, [photo, view, width, height])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!photo || !canvas) return
    let isOld = false
    const encode = (quality: number) =>
      new Promise<Blob>((resolve, reject) => {
        if (isOld) return reject(new Error("Moved on"))
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("No file"))),
          "image/jpeg",
          quality / 100
        )
      })
    const timer = setTimeout(async () => {
      let next: Result = { photo, view, bytes: 0, problem: "failed" }
      try {
        const { file: blob, problem } = await fitPhoto(encode, { minKB, maxKB })
        const file = problem
          ? undefined
          : new File([blob], photo.name, { type: "image/jpeg" })
        next = { photo, view, bytes: blob.size, file, problem }
      } catch {}
      if (!isOld) latest.current.finish(next)
    }, REST_MS)
    return () => {
      isOld = true
      clearTimeout(timer)
    }
  }, [photo, view, width, height, minKB, maxKB])

  // Zooming with two fingers on a trackpad. React listens passively, and
  // could not keep the page from zooming along.
  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!photo || !canvas || disabled) return
    const zoom = (event: WheelEvent) => {
      if (!event.ctrlKey || inputRef.current?.matches(":disabled")) return
      event.preventDefault()
      const box = canvas.getBoundingClientRect()
      setView((old) =>
        zoomPhoto(
          photo.canvas,
          { width, height },
          old,
          old.zoom * Math.exp(-event.deltaY / 100),
          {
            x: (event.clientX - box.left) / box.width,
            y: (event.clientY - box.top) / box.height,
          }
        )
      )
    }
    canvas.addEventListener("wheel", zoom, { passive: false })
    return () => canvas.removeEventListener("wheel", zoom)
  }, [photo, width, height, disabled])

  const shown = result?.photo === photo ? result : null
  const isSettled = shown?.view === view
  const problem = !shown?.problem
    ? null
    : shown.problem === "failed"
      ? text.failed
      : shown.problem === "too-large"
        ? // Rounded away from the limit, to never read "50 KB, at most 50".
          text.tooLarge(
            formatPhotoNumber(Math.ceil(shown.bytes / 1000), locale),
            formatPhotoNumber(maxKB!, locale)
          )
        : text.tooSmall(
            formatPhotoNumber(Math.floor(shown.bytes / 1024), locale),
            formatPhotoNumber(minKB!, locale)
          )
  const errorText =
    error &&
    (error.reason === "unsupported"
      ? text.unsupported(error.kind)
      : error.reason === "broken"
        ? text.broken
        : text.notAPhoto)

  // A photo that can be seen but not used must not be left out in silence.
  const blocked = isOpening
    ? text.opening
    : photo && (shown ? problem : text.preparing)
  // At once, so that no form gets away between a render and its effects.
  React.useLayoutEffect(() => {
    inputRef.current?.setCustomValidity(blocked ?? "")
  }, [blocked])

  function choose(files: FileList | null) {
    const file = files?.[0]
    // Until the new one is ready the form keeps the old one.
    fillField(inputRef.current, shown?.file)
    if (file) void open(file)
  }

  function move(right: number, down: number) {
    if (!photo) return
    setView((old) => movePhoto(photo.canvas, frame, old, right, down))
  }

  function zoomTo(change: (zoom: number) => number) {
    if (!photo) return
    setView((old) => zoomPhoto(photo.canvas, frame, old, change(old.zoom)))
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (isOff() || event.ctrlKey || event.metaKey || event.altKey) return
    const step = event.shiftKey ? LONG_STEP : STEP
    const keys: Record<string, () => void> = {
      ArrowLeft: () => move(-step, 0),
      ArrowRight: () => move(step, 0),
      ArrowUp: () => move(0, -step),
      ArrowDown: () => move(0, step),
      "+": () => zoomTo((zoom) => zoom * ZOOM_STEP),
      "=": () => zoomTo((zoom) => zoom * ZOOM_STEP),
      "-": () => zoomTo((zoom) => zoom / ZOOM_STEP),
    }
    if (!keys[event.key]) return
    event.preventDefault()
    keys[event.key]()
  }

  function handlePointerDown(event: React.PointerEvent<HTMLCanvasElement>) {
    if (isOff() || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
  }

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    const from = pointers.current.get(event.pointerId)
    if (!from || !photo || isOff()) return
    const box = event.currentTarget.getBoundingClientRect()
    const to = { x: event.clientX, y: event.clientY }
    // With two fingers, the other one is the fixed end.
    const other = [...pointers.current].find(([key]) => key !== event.pointerId)
    pointers.current.set(event.pointerId, to)
    const part = other ? 0.5 : 1
    const right = ((to.x - from.x) / box.width) * part
    const down = ((to.y - from.y) / box.height) * part
    let grown = 1
    let middle = { x: 0.5, y: 0.5 }
    if (other) {
      const end = other[1]
      const before = Math.hypot(from.x - end.x, from.y - end.y)
      grown = Math.hypot(to.x - end.x, to.y - end.y) / Math.max(before, 1)
      middle = {
        x: ((to.x + end.x) / 2 - box.left) / box.width,
        y: ((to.y + end.y) / 2 - box.top) / box.height,
      }
    }
    setView((old) => {
      const moved = movePhoto(photo.canvas, frame, old, right, down)
      return other
        ? zoomPhoto(photo.canvas, frame, moved, old.zoom * grown, middle)
        : moved
    })
  }

  const release = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId)
  }

  const drop = disabled
    ? undefined
    : {
        onDragOver: (event: React.DragEvent) => {
          if (isOff() || !event.dataTransfer.types.includes("Files")) return
          event.preventDefault()
          setIsOver(true)
        },
        onDragLeave: () => setIsOver(false),
        onDrop: (event: React.DragEvent) => {
          if (isOff() || !event.dataTransfer.types.includes("Files")) return
          event.preventDefault()
          setIsOver(false)
          choose(event.dataTransfer.files)
        },
      }

  const now = photo && clampPhotoView(photo.canvas, frame, view)
  const canMove = (right: number, down: number) => {
    if (!photo || !now) return false
    const next = movePhoto(photo.canvas, frame, now, right, down)
    return Math.abs(next.x - now.x) + Math.abs(next.y - now.y) > 1e-6
  }
  const isEnlarged =
    photo && getPhotoArea(photo.canvas, frame, view).width * 1.25 < width
  const limits = formatPhotoLimits({ minKB, maxKB }, locale)

  const moves = [
    [ArrowLeftIcon, text.left, -1, 0],
    [ArrowUpIcon, text.up, 0, -1],
    [ArrowDownIcon, text.down, 0, 1],
    [ArrowRightIcon, text.right, 1, 0],
  ] as const

  /** Stays in reach of the keyboard at the edge, unlike a disabled button. */
  const iconButton = (
    Icon: typeof PlusIcon,
    label: string,
    isPossible: boolean,
    onClick: () => void
  ) => (
    <Button
      key={label}
      type="button"
      variant="outline"
      size="icon"
      aria-label={label}
      aria-disabled={!isPossible}
      disabled={disabled}
      onClick={() => isPossible && onClick()}
      className="aria-disabled:cursor-default aria-disabled:opacity-40 pointer-coarse:size-11"
    >
      <Icon />
    </Button>
  )

  return (
    <div
      data-slot="photo-input"
      lang={locale}
      aria-busy={isOpening || undefined}
      className={cn(
        "group/photo flex w-full max-w-xl flex-wrap items-start gap-x-6 gap-y-4",
        className
      )}
    >
      <div
        data-slot="photo-input-frame"
        className={cn(
          "relative shrink-0 overflow-hidden rounded-md bg-muted transition-[box-shadow,background-color] duration-150",
          photo ? "ring-1 ring-border" : "bg-muted/50",
          isOver && "bg-accent ring-2 ring-ring"
        )}
        style={{
          aspectRatio: `${width} / ${height}`,
          width: `min(100%, 24rem, ${(width / height) * 16}rem)`,
        }}
        {...drop}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          name={name}
          accept={ACCEPT}
          required={required}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={ariaInvalid || !!problem || undefined}
          aria-describedby={cn(messageId, ariaDescribedby)}
          className="sr-only"
          onChange={(event) => choose(event.currentTarget.files)}
        />
        {photo ? (
          <canvas
            // A new element for each photo, which fades in.
            key={photo.key}
            ref={canvasRef}
            width={width}
            height={height}
            role="application"
            aria-label={text.frame}
            aria-describedby={hintId}
            aria-disabled={disabled}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={handleKeyDown}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={release}
            onPointerCancel={release}
            onLostPointerCapture={release}
            className={cn(
              "block size-full rounded-md transition-opacity duration-200 ease-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset motion-reduce:transition-none starting:opacity-0",
              "group-has-[[type=file]:disabled]/photo:pointer-events-none group-has-[[type=file]:disabled]/photo:opacity-50",
              !disabled && "cursor-grab touch-none active:cursor-grabbing",
              isOpening && "opacity-50"
            )}
          />
        ) : (
          <label
            htmlFor={inputId}
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input p-2 text-center transition-colors",
              "group-has-[[type=file]:focus-visible]/photo:border-ring group-has-[[type=file]:focus-visible]/photo:ring-[3px] group-has-[[type=file]:focus-visible]/photo:ring-ring/50 group-has-[[type=file]:focus-visible]/photo:ring-inset",
              "group-has-[[type=file]:disabled]/photo:pointer-events-none group-has-[[type=file]:disabled]/photo:opacity-50",
              !disabled && "cursor-pointer hover:bg-accent/60"
            )}
          >
            <ImageIcon aria-hidden className="size-5 text-muted-foreground" />
            <span className="text-sm font-medium">
              {isOpening ? text.opening : text.choose}
            </span>
            <span
              aria-hidden
              className="hidden text-xs text-muted-foreground pointer-fine:block"
            >
              {!isOpening && text.drop}
            </span>
          </label>
        )}
      </div>

      <div className="flex min-w-0 flex-1 basis-56 flex-col gap-3 text-sm">
        {photo && now && (
          <>
            <div className="flex items-center gap-2">
              {iconButton(MinusIcon, text.zoomOut, now.zoom > 1, () =>
                zoomTo((zoom) => zoom / ZOOM_STEP)
              )}
              <input
                type="range"
                aria-label={text.zoom}
                aria-valuetext={`${formatPhotoNumber(Math.round(now.zoom * 100), locale)}%`}
                min={1}
                max={MAX_PHOTO_ZOOM}
                step={0.01}
                value={now.zoom}
                disabled={disabled}
                onChange={(event) => {
                  const zoom = Number(event.currentTarget.value)
                  zoomTo(() => zoom)
                }}
                className="h-9 min-w-0 flex-1 cursor-pointer accent-primary disabled:cursor-default disabled:opacity-50 pointer-coarse:h-11"
              />
              {iconButton(PlusIcon, text.zoomIn, now.zoom < MAX_PHOTO_ZOOM, () =>
                zoomTo((zoom) => zoom * ZOOM_STEP)
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {moves.map(([Icon, label, right, down]) =>
                iconButton(Icon, label, canMove(right, down), () =>
                  move(right * STEP * 2, down * STEP * 2)
                )
              )}
            </div>
            <p id={hintId} className="text-muted-foreground">
              {text.drag}
              <span className="sr-only"> {text.keys}</span>
            </p>
          </>
        )}
        <div id={messageId} className="flex flex-col gap-1">
          <div role="status" className="flex flex-col gap-1 empty:hidden">
            {photo && !problem && (
              <p
                data-slot="photo-input-result"
                className={cn(
                  "flex items-start gap-1.5 font-medium tabular-nums transition-opacity duration-150",
                  !isSettled && "opacity-60"
                )}
              >
                {shown ? (
                  <>
                    <CheckIcon
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-primary"
                    />
                    {formatPhotoPixels(frame, locale)},{" "}
                    {formatPhotoKB(shown.bytes, locale)}
                  </>
                ) : (
                  text.preparing
                )}
              </p>
            )}
            {isEnlarged && (
              <p className="text-muted-foreground">{text.enlarged}</p>
            )}
          </div>
          <p role="alert" className="text-destructive empty:hidden">
            {/* About the file just chosen, before the photo that stayed. */}
            {errorText || problem}
          </p>
          <p className="text-muted-foreground tabular-nums">
            {text.needed} {formatPhotoPixels(frame, locale)}
            {limits && `, ${limits}`}
          </p>
        </div>
        {photo && (
          <div className="flex flex-wrap gap-2">
            <Button
              asChild
              variant="outline"
              className={cn(
                "cursor-pointer group-has-[[type=file]:focus-visible]/photo:border-ring group-has-[[type=file]:focus-visible]/photo:ring-[3px] group-has-[[type=file]:focus-visible]/photo:ring-ring/50 pointer-coarse:h-11",
                "group-has-[[type=file]:disabled]/photo:pointer-events-none group-has-[[type=file]:disabled]/photo:opacity-50"
              )}
            >
              <label htmlFor={inputId}>
                {isOpening ? text.opening : text.another}
              </label>
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              onClick={() => {
                clear()
                tell()
                inputRef.current?.focus()
              }}
              className="pointer-coarse:h-11"
            >
              {text.remove}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
