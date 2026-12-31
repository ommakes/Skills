"use client"

// Vois Angle Field. A direction or a rotation, set by turning a dial or typing degrees. shadcn/ui has no dial.
//
// AngleDial: the dial alone. AngleField: a NumberField in degrees with a small dial at its end, for a properties pane.
//
//   Dial: a circle, 32 (--size-field-compact), 36 (`size="default"`) or 72 (`size="large"`, --size-72), --bg-hover fill, with a
//     hand from near the edge to the middle: 2 wide (3 at 72, where it stops short of the middle), --icon-state-resting. Hover: --icon-state-hover. Dragging:
//     --icon-state-active on --bg-pressed. Focus: the 2px focus ring. Disabled: --input-disabled and --icon-state-disabled.
//   Hit area: --hit-area-min, --hit-area-coarse on a coarse pointer (DS-A11Y-001).
//
// 0 points up and the angle grows clockwise, as in a CSS linear-gradient. The value is 0 to 359 and goes round: one
// step below 0 is 359. A typed 370 becomes 10.
//
// The dial is a native range input, so the slider role and the change events come from the browser. The arrow keys turn it one
// step and go past 0 both ways; Shift and an arrow, or Page Up and Down, go to the next 15° mark. Dragging points the hand at
// the pointer; Shift snaps to 15°.
import * as React from "react"

import { cn } from "@/lib/utils"
import { snap, useControllable, wrapDegrees } from "@/lib/control-logic"
import { NumberField, type NumberFieldProps } from "@/components/ui/number-field"
import { nativeThumbReset } from "@/components/ui/range-slider"

const MARK = 15

type AngleDialProps = Omit<
  React.ComponentProps<"input">,
  "type" | "size" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "children"
> & {
  size?: "compact" | "default" | "large"
  step?: number
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  onValueCommit?: (value: number) => void
}

function AngleDial({ className, size = "default", step = 1, value: valueProp, defaultValue = 0, onValueChange, onValueCommit, disabled, style, ...props }: AngleDialProps) {
  const [raw, setValue, latest] = useControllable(valueProp, defaultValue, onValueChange)
  const value = wrapDegrees(raw)
  const pointer = React.useRef<number>(null)
  const [dragging, setDragging] = React.useState(false)

  const set = (deg: number) => {
    const next = wrapDegrees(snap(wrapDegrees(deg), 0, 360, step))
    if (next === latest.current) return false
    setValue(next)
    return true
  }
  const pointAt = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const dx = e.clientX - (box.left + box.width / 2)
    const dy = e.clientY - (box.top + box.height / 2)
    if (Math.hypot(dx, dy) < 2) return // The middle has no direction.
    const deg = (Math.atan2(dx, -dy) * 180) / Math.PI
    set(e.shiftKey ? Math.round(deg / MARK) * MARK : deg)
  }
  const end = (e: React.PointerEvent<HTMLElement>) => {
    if (pointer.current !== e.pointerId) return
    pointer.current = null
    setDragging(false)
    onValueCommit?.(latest.current)
  }

  return (
    <span
      data-slot="angle-dial"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      data-dragging={dragging ? "" : undefined}
      className={cn(
        "group/dial relative inline-block shrink-0 cursor-grab touch-none rounded-[var(--shape-circle)] select-none data-[dragging]:cursor-grabbing data-[disabled]:cursor-not-allowed",
        size === "large" ? "size-[var(--size-72)]" : size === "compact" ? "size-[var(--size-field-compact)]" : "size-[var(--size-field-web)]",
        "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] [@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]",
        className
      )}
      style={style}
      onPointerDown={(e) => {
        if (disabled || e.button !== 0) return
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        pointer.current = e.pointerId
        setDragging(true)
        e.currentTarget.querySelector("input")?.focus({ preventScroll: true })
        pointAt(e)
      }}
      onPointerMove={(e) => {
        if (pointer.current === e.pointerId) pointAt(e)
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <input
        {...props}
        type="range"
        data-slot="angle-dial-control"
        min={0}
        max={359}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={`${value}°`}
        onChange={(e) => {
          if (set(Number(e.currentTarget.value))) onValueCommit?.(latest.current)
        }}
        onKeyDown={(e) => {
          props.onKeyDown?.(e)
          if (e.defaultPrevented) return
          const by = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key]
          if (by === undefined) return
          e.preventDefault()
          const now = wrapDegrees(latest.current)
          const toMark = e.shiftKey || e.key.startsWith("Page")
          const next = toMark ? (by > 0 ? Math.floor(now / MARK) + 1 : Math.ceil(now / MARK) - 1) * MARK : now + by * step
          if (set(next)) onValueCommit?.(latest.current)
        }}
        className={cn(
          nativeThumbReset,
          "pointer-events-none absolute inset-0 size-full rounded-[inherit] bg-[color:var(--bg-hover)]",
          "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
          "group-data-[dragging]/dial:bg-[color:var(--bg-pressed)] disabled:bg-[color:var(--input-disabled)]",
          "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)]"
        )}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${value}deg)` }}>
        <span
          data-slot="angle-dial-hand"
          className={cn(
            "absolute left-1/2 -translate-x-1/2 rounded-[var(--radii-2)] bg-[color:var(--icon-state-resting)]",
            "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
            size === "large" ? "top-[var(--space-8)] h-[var(--size-20)] w-[3px]" : "top-[var(--space-4)] h-[var(--size-12)] w-[2px]",
            "group-hover/dial:bg-[color:var(--icon-state-hover)] group-data-[dragging]/dial:bg-[color:var(--icon-state-active)] group-data-[disabled]/dial:bg-[color:var(--icon-state-disabled)]"
          )}
        />
      </span>
    </span>
  )
}

type AngleFieldProps = Omit<NumberFieldProps, "min" | "max" | "unit" | "buttons" | "prefix" | "aria-label"> & {
  /** Names the angle: "Gradient angle", "Rotation". */
  "aria-label": string
}

function AngleField({ className, size = "compact", step = 1, value: valueProp, defaultValue = 0, onValueChange, onValueCommit, disabled, readOnly, "aria-label": label, ...props }: AngleFieldProps) {
  const [value, setValue, latest] = useControllable(valueProp, defaultValue, onValueChange)
  const set = (n: number) => {
    const next = wrapDegrees(n)
    if (next !== latest.current) setValue(next)
  }
  const commit = () => onValueCommit?.(latest.current)
  return (
    <div data-slot="angle-field" role="group" aria-label={label} className={cn("flex w-full min-w-0 items-center gap-[var(--space-8)]", className)}>
      <NumberField
        {...props}
        size={size}
        step={step}
        buttons={false}
        unit="°"
        aria-label={`${label}, degrees`}
        value={value}
        onValueChange={set}
        onValueCommit={commit}
        disabled={disabled}
        readOnly={readOnly}
        className="flex-1"
      />
      <AngleDial
        size={size === "compact" ? "compact" : "default"}
        step={step}
        aria-label={`${label}, dial`}
        value={value}
        onValueChange={set}
        onValueCommit={commit}
        disabled={disabled || readOnly}
      />
    </div>
  )
}

export { AngleDial, AngleField }
export type { AngleDialProps, AngleFieldProps }
