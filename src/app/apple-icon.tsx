import { ImageResponse } from "next/og"

import { LETTER, LETTER_PLACE } from "@/components/site/logo"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

/** For the home screen of an iPhone, which does not take an SVG. */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffffff" }}>
        <svg width="180" height="180" viewBox="-8 -8 80 80">
          <path transform={LETTER_PLACE} d={LETTER} fill="#c23c29" />
          <path d="M-8 18.74h80v7.38h-80z" fill="#c23c29" />
        </svg>
      </div>
    ),
    size
  )
}
