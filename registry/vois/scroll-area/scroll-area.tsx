"use client"

// Vois ScrollArea. shadcn/ui's components/ui/scroll-area.tsx (Radix ScrollArea) with the same parts:
// ScrollArea and ScrollBar. A ScrollBar is added for you; add a second one for the other direction.
//
// From the Figma Scrollbar set (Selectors page, 8086:3446): a 16 wide track (--space-16) that is transparent,
// with an 8 wide thumb (--space-8) centered in it, so 4 on each side (--space-4), and a capsule end (--shape-pill). The
// thumb is --border-interactive at rest, so it reaches 3:1 on the page and on cards (WCAG 1.4.11), and
// --border-state-hover on hover and while it is dragged. A horizontal bar is the same turned 90 degrees.
// Radix shows the bar when the pointer is over the area, scrolls, or the area is in use (type="hover"). Pass
// type="always" to keep it on screen, which is better where the scrollbar is the only sign that there is more.
//
// The area is a region the keyboard can scroll: it takes focus when it has overflow and no focusable
// children (the viewport gets tabIndex 0 then, which Safari needs), and shows a 2px inset --border-state-focus ring
// on the viewport. The thumb and track are for the
// pointer and touch. Keyboard and screen reader users scroll the viewport itself.
//
// Which state wins: dragging and hover (the same color), then resting.
import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [contenteditable=""], [contenteditable="true"], [tabindex]:not([tabindex="-1"])'

// True while the viewport overflows and holds nothing the keyboard can reach. Chrome and Firefox make such a scroller
// a tab stop by themselves and Safari does not, so the viewport takes tabIndex 0 itself then (BHV-SCROLL-AREA-012).
function useNeedsTabStop(ref: React.RefObject<HTMLDivElement | null>) {
  const [needs, setNeeds] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      const overflows = el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1
      setNeeds(overflows && !el.querySelector(FOCUSABLE))
    }
    check()
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(check)
    ro?.observe(el)
    if (el.firstElementChild) ro?.observe(el.firstElementChild)
    const mo = typeof MutationObserver === "undefined" ? null : new MutationObserver(check)
    mo?.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex", "disabled", "href", "contenteditable"] })
    return () => { ro?.disconnect(); mo?.disconnect() }
  }, [ref])
  return needs
}

function ScrollArea({ className, children, ...props }: React.ComponentProps<typeof ScrollAreaPrimitive.Root>) {
  const viewport = React.useRef<HTMLDivElement>(null)
  const tabStop = useNeedsTabStop(viewport)
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={cn("relative", className)} {...props}>
      <ScrollAreaPrimitive.Viewport
        ref={viewport}
        tabIndex={tabStop ? 0 : undefined}
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none p-[var(--space-4)] select-none",
        orientation === "vertical" && "h-full w-[var(--space-16)]",
        orientation === "horizontal" && "h-[var(--space-16)] w-full flex-col",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb
        data-slot="scroll-area-thumb"
        className={cn(
          "relative flex-1 rounded-[var(--shape-pill)] bg-[color:var(--border-interactive)]",
          "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
          "hover:bg-[color:var(--border-state-hover)] active:bg-[color:var(--border-state-hover)]"
        )}
      />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
