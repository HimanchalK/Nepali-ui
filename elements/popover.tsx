// The build swaps this in for `@/components/ui/popover`. The library's one puts
// the popup on <body>, outside the shadow root, where it would have no styles.
import * as React from "react"
import { cn } from "cn"
import { Popover as Primitive } from "radix-ui"

export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger

export function PopoverContent({
  className,
  ...props
}: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Content
      sideOffset={4}
      collisionPadding={8}
      // Above Bootstrap's sticky and fixed bars.
      className={cn("z-[1070] rounded-md border bg-popover text-popover-foreground shadow-md outline-hidden", className)}
      // The calendar focuses the chosen day itself; Radix would pick the first button.
      onOpenAutoFocus={(event) => event.preventDefault()}
      {...props}
    />
  )
}
