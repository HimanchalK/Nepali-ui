import { toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"

export interface PhotoSize {
  width: number
  height: number
}

/** The part of a photo that is in the frame. */
export interface PhotoView {
  /** The middle of the frame on the photo, from 0 (left, top) to 1. */
  x: number
  y: number
  /** 1 fills the frame with as much of the photo as fits. */
  zoom: number
}

export interface PhotoArea extends PhotoSize {
  x: number
  y: number
}

export const PHOTO_START: PhotoView = { x: 0.5, y: 0.5, zoom: 1 }
export const MAX_PHOTO_ZOOM = 4

/** Old phones give up on a canvas of more than about 5 million pixels. */
export const MAX_PHOTO_PIXELS = 4_000_000

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

/** How much of the photo the frame shows, as a part of 1 in each direction. */
function shareOf(photo: PhotoSize, frame: PhotoSize, zoom: number) {
  // Above 1 for a photo that is wider than the frame.
  const ratio = photo.width / photo.height / (frame.width / frame.height)
  return {
    width: Math.min(1, 1 / ratio) / zoom,
    height: Math.min(1, ratio) / zoom,
  }
}

/** Brings a view back to where the photo fills the whole frame. */
export function clampPhotoView(
  photo: PhotoSize,
  frame: PhotoSize,
  view: PhotoView
): PhotoView {
  const zoom = clamp(view.zoom, 1, MAX_PHOTO_ZOOM)
  const { width, height } = shareOf(photo, frame, zoom)
  return {
    x: clamp(view.x, width / 2, 1 - width / 2),
    y: clamp(view.y, height / 2, 1 - height / 2),
    zoom,
  }
}

/**
 * Moves the photo under the frame. The way is in parts of the frame: 0.5 to
 * the right is half of its width.
 */
export function movePhoto(
  photo: PhotoSize,
  frame: PhotoSize,
  view: PhotoView,
  right: number,
  down: number
): PhotoView {
  const { width, height } = shareOf(photo, frame, view.zoom)
  return clampPhotoView(photo, frame, {
    x: view.x - right * width,
    y: view.y - down * height,
    zoom: view.zoom,
  })
}

/**
 * Zooms, and keeps one point of the photo where it is. The point is in parts
 * of the frame, and its middle by default.
 */
export function zoomPhoto(
  photo: PhotoSize,
  frame: PhotoSize,
  view: PhotoView,
  zoom: number,
  point = { x: 0.5, y: 0.5 }
): PhotoView {
  const next = clamp(zoom, 1, MAX_PHOTO_ZOOM)
  const before = shareOf(photo, frame, view.zoom)
  const after = shareOf(photo, frame, next)
  return clampPhotoView(photo, frame, {
    x: view.x + (point.x - 0.5) * (before.width - after.width),
    y: view.y + (point.y - 0.5) * (before.height - after.height),
    zoom: next,
  })
}

/** The part of the photo in the frame, in pixels of the photo. */
export function getPhotoArea(
  photo: PhotoSize,
  frame: PhotoSize,
  view: PhotoView
): PhotoArea {
  const { x, y, zoom } = clampPhotoView(photo, frame, view)
  const share = shareOf(photo, frame, zoom)
  return {
    x: (x - share.width / 2) * photo.width,
    y: (y - share.height / 2) * photo.height,
    width: share.width * photo.width,
    height: share.height * photo.height,
  }
}

/** The same shape with no more than so many pixels. */
export function limitPhotoSize(
  { width, height }: PhotoSize,
  maxPixels = MAX_PHOTO_PIXELS
): PhotoSize {
  const scale = Math.min(1, Math.sqrt(maxPixels / (width * height)))
  return {
    width: Math.max(1, Math.floor(width * scale)),
    height: Math.max(1, Math.floor(height * scale)),
  }
}

export interface PhotoLimits {
  /** The smallest and the largest file, in KB. */
  minKB?: number
  maxKB?: number
}

/**
 * The limits in bytes. Some forms count 1,000 bytes as a KB and others 1,024,
 * so the file is made to suit both, unless the limits are too close for that.
 */
export function getPhotoLimits({ minKB = 0, maxKB = Infinity }: PhotoLimits) {
  const min = minKB * 1024
  const max = maxKB * 1000
  return { min, max: max < min ? maxKB * 1024 : max }
}

export type PhotoProblem = "too-small" | "too-large"

export interface PhotoFit<T> {
  file: T
  /** From 1 to 100. */
  quality: number
  /** Why this file, which is the closest one, is still not allowed. */
  problem: PhotoProblem | null
}

/** Below this a face has visible blocks in it, above it nobody sees more. */
const LOWEST_QUALITY = 40
const GOOD_QUALITY = 92

/**
 * Looks for the JPEG quality that keeps a file within the limits, in at most
 * eight tries. A better quality is taken to never give a smaller file.
 */
export async function fitPhoto<T extends { size: number }>(
  encode: (quality: number) => Promise<T>,
  limits: PhotoLimits
): Promise<PhotoFit<T>> {
  const { min, max } = getPhotoLimits(limits)
  const check = (file: T, quality: number): PhotoFit<T> => ({
    file,
    quality,
    problem:
      file.size > max ? "too-large" : file.size < min ? "too-small" : null,
  })

  const good = check(await encode(GOOD_QUALITY), GOOD_QUALITY)
  if (!good.problem) return good

  const isTooLarge = good.problem === "too-large"
  const last = isTooLarge ? LOWEST_QUALITY : 100
  let best = check(await encode(last), last)
  // If the far end fails in the same way, so does everything before it.
  if (best.problem === good.problem) return best

  // The best quality that is small enough, or the lowest that is large enough.
  let low = isTooLarge ? LOWEST_QUALITY + 1 : GOOD_QUALITY + 1
  let high = isTooLarge ? GOOD_QUALITY - 1 : 99
  while (low <= high) {
    const quality = (low + high) >> 1
    const next = check(await encode(quality), quality)
    const isEnough = next.problem !== good.problem
    if (isEnough) best = next
    if (isEnough === isTooLarge) low = quality + 1
    else high = quality - 1
  }
  return best
}

/** Why a file could not be opened, and its kind if that has a known name. */
export type PhotoError =
  | { reason: "unsupported"; kind: "HEIC" | "AVIF" | null }
  | { reason: "broken" }
  | { reason: "not-a-photo" }

const KNOWN_TYPES = /^image\/(jpe?g|png|webp|gif|bmp)$/

const KNOWN_STARTS = ["\xff\xd8\xff", "\x89PNG", "GIF8", "BM"]

/**
 * Explains why a browser could not open a file, from its first 12 bytes and
 * the type that the browser gives it.
 */
export function explainPhotoError(bytes: Uint8Array, type = ""): PhotoError {
  const start = String.fromCharCode(...bytes.subarray(0, 12))
  const brand = start.slice(4, 8) === "ftyp" ? start.slice(8, 12) : ""
  if (/^(hei|hev|mif1|msf1)/.test(brand) || /^image\/hei[cf]/.test(type))
    return { reason: "unsupported", kind: "HEIC" }
  if (/^avi[fs]/.test(brand) || type === "image/avif")
    return { reason: "unsupported", kind: "AVIF" }
  if (
    KNOWN_TYPES.test(type) ||
    KNOWN_STARTS.some((known) => start.startsWith(known)) ||
    (start.startsWith("RIFF") && start.endsWith("WEBP"))
  )
    return { reason: "broken" }
  return type.startsWith("image/")
    ? { reason: "unsupported", kind: null }
    : { reason: "not-a-photo" }
}

/** "IMG_0042.HEIC" to "IMG_0042.jpg". */
export function toPhotoName(name: string): string {
  return `${name.replace(/\.[^.]*$/, "") || "photo"}.jpg`
}

type Locale = "en" | "ne"

/** A number with at most one decimal: "38.2" or "३८.२". */
export function formatPhotoNumber(value: number, locale: Locale = "en") {
  const text = String(Math.round(value * 10) / 10)
  return locale === "ne" ? toDevanagariDigits(text) : text
}

/** "38.2 KB" or "३८.२ केबी", of 1,024 bytes each. */
export function formatPhotoKB(bytes: number, locale: Locale = "en") {
  const unit = locale === "ne" ? "केबी" : "KB"
  return `${formatPhotoNumber(bytes / 1024, locale)} ${unit}`
}

/** "300 × 400 pixels" or "३०० × ४०० पिक्सेल". */
export function formatPhotoPixels(
  { width, height }: PhotoSize,
  locale: Locale = "en"
) {
  const [w, h] = [width, height].map((side) => formatPhotoNumber(side, locale))
  return `${w} × ${h} ${locale === "ne" ? "पिक्सेल" : "pixels"}`
}

/** "20 to 50 KB", "at most 50 KB", or "" without limits. */
export function formatPhotoLimits(
  { minKB, maxKB }: PhotoLimits,
  locale: Locale = "en"
) {
  const min = minKB ? formatPhotoNumber(minKB, locale) : null
  const max = maxKB ? formatPhotoNumber(maxKB, locale) : null
  if (locale === "ne") {
    if (min && max) return `${min} देखि ${max} केबी`
    return max ? `बढीमा ${max} केबी` : min ? `कम्तीमा ${min} केबी` : ""
  }
  if (min && max) return `${min} to ${max} KB`
  return max ? `at most ${max} KB` : min ? `at least ${min} KB` : ""
}
