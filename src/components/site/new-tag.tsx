import { cn } from "@/lib/utils"

/** Marks what came with the latest version. */
export function NewTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full border border-primary/30 bg-tint px-1.5 text-xs leading-none font-medium text-primary",
        className
      )}
    >
      New
    </span>
  )
}
