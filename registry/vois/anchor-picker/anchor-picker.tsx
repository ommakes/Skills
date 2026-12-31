"use client"

// Vois Anchor Picker. One of nine points on a box: where a transform turns from, where an image is cropped to, which
// corner a badge sits in. shadcn/ui has nothing like it.
//
//   Box: 72 (--size-72) with --radius-selectors corners and a --bg-hover fill, three by three cells of 24, so each cell meets
//     the 24px target minimum (WCAG 2.5.8). 96 on a coarse pointer (cells of 32).
//   Dot: 4 (--space-4) in --icon-subtle. Hover: 8 in --icon-state-hover. Chosen: 12 in --icon-primary with --radii-4 corners, so it
//     differs by size and shape and not by color alone (DS-A11Y-017). Focus: the 2px focus ring round the cell.
//   Disabled: --input-disabled fill, --icon-state-disabled dots; the chosen one keeps its size.
//
// A radio group with one tab stop. The arrow keys move on the grid (Up and Down change the row) and choose as they go;
// they stop at the edges. Each point is named in words, and the names can be replaced for another language.
// The value is a CSS position, so it goes straight into `transform-origin`, `object-position` or `background-position`.
import * as React from "react"

import { cn } from "@/lib/utils"
import { clamp, useControllable } from "@/lib/control-logic"

const ANCHORS = [
  "left top", "center top", "right top",
  "left center", "center", "right center",
  "left bottom", "center bottom", "right bottom",
] as const
type Anchor = (typeof ANCHORS)[number]

const NAMES: Record<Anchor, string> = {
  "left top": "Top left", "center top": "Top", "right top": "Top right",
  "left center": "Left", center: "Center", "right center": "Right",
  "left bottom": "Bottom left", "center bottom": "Bottom", "right bottom": "Bottom right",
}

type AnchorPickerProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  value?: Anchor
  defaultValue?: Anchor
  onValueChange?: (value: Anchor) => void
  /** The spoken name of each point. */
  names?: Partial<Record<Anchor, string>>
  /** Submits the value with a form. */
  name?: string
  disabled?: boolean
}

function AnchorPicker({ className, value: valueProp, defaultValue = "center", onValueChange, names, name, disabled, onKeyDown, ...props }: AnchorPickerProps) {
  const [value, setValue, latest] = useControllable<Anchor>(valueProp, defaultValue, onValueChange)
  const root = React.useRef<HTMLDivElement>(null)
  const choose = (next: Anchor) => {
    if (next !== latest.current) setValue(next)
  }
  return (
    <div
      ref={root}
      data-slot="anchor-picker"
      role="radiogroup"
      dir="ltr"
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "group/anchor inline-grid size-[var(--size-72)] shrink-0 [grid-template:repeat(3,1fr)/repeat(3,1fr)] rounded-[var(--radius-selectors)] bg-[color:var(--bg-hover)] [@media(any-pointer:coarse)]:size-[calc(var(--size-32)*3)]",
        "data-[disabled]:bg-[color:var(--input-disabled)]",
        className
      )}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]
        if (!move || disabled) return
        e.preventDefault()
        const i = ANCHORS.indexOf(latest.current)
        const column = clamp((i % 3) + (move[0] ?? 0), 0, 2)
        const row = clamp(Math.floor(i / 3) + (move[1] ?? 0), 0, 2)
        const at = row * 3 + column
        const next = ANCHORS[at]
        if (!next) return
        choose(next)
        root.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[at]?.focus()
      }}
      {...props}
    >
      {ANCHORS.map((a) => {
        const on = a === value
        return (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={names?.[a] ?? NAMES[a]}
            tabIndex={on ? 0 : -1}
            disabled={disabled}
            data-state={on ? "on" : "off"}
            onClick={() => choose(a)}
            className={cn(
              "group/point inline-flex cursor-pointer touch-manipulation items-center justify-center rounded-[var(--radii-6)] disabled:cursor-not-allowed",
              "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:-outline-offset-[var(--focus-ring-width)] focus-visible:outline-[color:var(--border-state-focus)]"
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
                on
                  ? "size-[var(--size-12)] rounded-[var(--radii-4)] bg-[color:var(--icon-primary)] group-disabled/point:bg-[color:var(--icon-state-disabled)]"
                  : "size-[var(--space-4)] rounded-[var(--radii-2)] bg-[color:var(--icon-subtle)] group-enabled/point:group-hover/point:size-[var(--size-8)] group-enabled/point:group-hover/point:bg-[color:var(--icon-state-hover)] group-disabled/point:bg-[color:var(--icon-state-disabled)]"
              )}
            />
          </button>
        )
      })}
      {name ? <input type="hidden" name={name} value={value} disabled={disabled} /> : null}
    </div>
  )
}

export { AnchorPicker, ANCHORS }
export type { AnchorPickerProps, Anchor }
