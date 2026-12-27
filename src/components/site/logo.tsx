import { cn } from "@/lib/utils"

/** ने without its line, on 64 by 64 with `LETTER_PLACE`. */
export const LETTER =
  "M1087 -1136H790V0H1087ZM729 -1061H1267L1251 -1282H713ZM1167 -1061 1151 -1282H-51L-35 -1061ZM909 -795H347V-556H909ZM205 -225H455V-795H198L60 -701Q68 -608 87 -525Q107 -442 137 -367Q167 -292 205 -225ZM153 -1779V-1750L355 -1563Q411 -1510 458 -1470Q506 -1430 554 -1399Q603 -1368 658 -1342Q714 -1317 785 -1292V-1236H1054V-1269Q1024 -1298 971 -1349Q919 -1399 855 -1460Q792 -1522 728 -1583Q664 -1645 611 -1697Q558 -1748 526 -1779Z"
export const LETTER_PLACE = "translate(12.19 60.5) scale(0.0325)"

/** ने, hanging from a line of its own. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      aria-hidden
      className={cn("pointer-events-none text-brand", className)}
    >
      <path
        transform={LETTER_PLACE}
        d={LETTER}
      />
      <path d="M2 18.74h60v7.38H2z" />
    </svg>
  )
}
