"use client"

// Vois XY Pad. A square you drag a point in to set two values at once (position, a shadow's offset, saturation and
// brightness, warm to cool against quiet to loud). shadcn/ui has nothing like it. Use it when the two values are felt
// together. When people know the numbers, or the values have nothing to do with each other, use two SliderFields.
//
//   Surface: --radius-selectors corners, --bg-hover fill. `grid` draws a dot (--icon-transparent) at each tenth and a
//     stronger one in the middle, or two axis lines (--border-pretty) when the sides have words. It is a guide for the eye only.
//   Point: 20 (--size-20) circle in --icon-primary with a 2px ring in --bg-surface, so it reads on any fill under it.
//   Hover: a 6px --bg-hover halo. Dragging: --bg-pressed. Focus: the 2px focus ring round the point.
//   Edge labels: 12/16 --text-subtle, one in the middle of each side, for a pad whose axes are words and not numbers.
//   Disabled: --input-disabled fill, --icon-state-disabled point.
//
// The point is two native range inputs in one place, one for each axis, so a screen reader finds two named sliders and
// both values are said on each change. Tab goes to the horizontal one, then the vertical one. On either of them the four arrow
// keys move the point the way they point, so nobody has to know which one has focus. Page Up, Page Down, Home and End
// work on the focused axis.
//
// Pointer: press anywhere to move the point there and drag. Shift holds the axis that moved least. Up is more, as on
// a graph. A phone does not scroll while a finger is on the pad (touch-action none), so leave room beside it to scroll.
//
// `onValueChange` runs on each step, `onValueCommit` once at the end of a drag or a key press. Show the two values as
// text or number fields beside the pad when the exact numbers matter.
import * as React from "react"

import { cn } from "@/lib/utils"
import { formatNumber, fraction, snap, useControllable, useNativeChange, usePointerDrag } from "@/lib/control-logic"
import { nativeThumbReset } from "@/components/ui/range-slider"

type XYValue = { x: number; y: number }

type PadAxis = {
  /** The spoken name of the axis: "Warmth", "Horizontal offset". */
  label: string
  min?: number
  max?: number
  step?: number
  unit?: string
}

type XYPadProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** Names the pad as a whole. */
  "aria-label"?: string
  x: PadAxis
  y: PadAxis
  value?: XYValue
  defaultValue?: XYValue
  onValueChange?: (value: XYValue) => void
  onValueCommit?: (value: XYValue) => void
  /** The dots behind the point, or the two axis lines when `edges` is set. */
  grid?: boolean
  /** Words on the four sides. */
  edges?: { top?: string; right?: string; bottom?: string; left?: string }
  /** Classes for the point, such as a color picker that fills it with the chosen color. */
  thumbClassName?: string
  thumbStyle?: React.CSSProperties
  disabled?: boolean
}

// Eleven dots each way, under the places the point's middle reaches: the box grows past them by half a gap, so each dot is
// the middle of a tile. A second, larger dot marks the middle of the pad.
const gridClasses =
  "pointer-events-none absolute inset-[calc(var(--size-20)*0.55-5%)] [background-image:radial-gradient(circle,var(--icon-transparent)_1.5px,transparent_2px),radial-gradient(circle,var(--icon-transparent)_0.75px,transparent_1.25px)] [background-repeat:no-repeat,repeat] [background-size:100%_100%,calc(100%/11)_calc(100%/11)]"
// With words on the sides, the two axes are drawn as lines that stop before the words. Dots would run through them.
const axisClasses = "pointer-events-none absolute bg-[color:var(--border-pretty)]"
const edgeClasses =
  "pointer-events-none absolute max-w-[60%] truncate text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-subtle)] group-data-[disabled]/pad:text-[color:var(--text-state-disabled)]"

function XYPad({
  className,
  x,
  y,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  grid = true,
  edges,
  thumbClassName,
  thumbStyle,
  disabled,
  ...props
}: XYPadProps) {
  const ax = { min: 0, max: 100, step: 1, unit: "", ...x }
  const ay = { min: 0, max: 100, step: 1, unit: "", ...y }
  const middle = (a: typeof ax) => snap((a.min + a.max) / 2, a.min, a.max, a.step)
  const [value, setValue, latest] = useControllable<XYValue>(valueProp, defaultValue ?? { x: middle(ax), y: middle(ay) }, onValueChange)
  const inputX = React.useRef<HTMLInputElement>(null)
  const inputY = React.useRef<HTMLInputElement>(null)
  const from = React.useRef<XYValue>(value)

  const set = (nx: number, ny: number) => {
    const next = { x: snap(nx, ax.min, ax.max, ax.step), y: snap(ny, ay.min, ay.max, ay.step) }
    if (next.x !== latest.current.x || next.y !== latest.current.y) setValue(next)
  }
  const commit = () => onValueCommit?.(latest.current)
  useNativeChange(inputX, commit)
  useNativeChange(inputY, commit)

  const drag = usePointerDrag({
    disabled,
    inset: 10, // Half of the 20 point, so the point stays inside the pad at the ends.
    onStart: (p) => {
      from.current = latest.current
      set(ax.min + p.x * (ax.max - ax.min), ay.max - p.y * (ay.max - ay.min))
      inputX.current?.focus({ preventScroll: true })
    },
    onMove: (p) => {
      const nx = ax.min + p.x * (ax.max - ax.min)
      const ny = ay.max - p.y * (ay.max - ay.min)
      if (!p.shiftKey) set(nx, ny)
      else if (Math.abs(p.dx) >= Math.abs(p.dy)) set(nx, from.current.y)
      else set(from.current.x, ny)
    },
    onEnd: commit,
  })

  // Both sliders say both values, because a key on one can move the other.
  const said = `${x.label} ${formatNumber(value.x, ax.step)}${ax.unit}, ${y.label} ${formatNumber(value.y, ay.step)}${ay.unit}`
  const onKeyDown = (e: React.KeyboardEvent) => {
    const move = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (!move) return
    e.preventDefault()
    const by = e.shiftKey ? 10 : 1
    const now = latest.current
    set(now.x + (move[0] ?? 0) * ax.step * by, now.y + (move[1] ?? 0) * ay.step * by)
    if (latest.current !== now) commit()
  }
  // A physical pad: left stays left in right-to-left text, as on a map.
  const place = {
    left: `calc((100% - var(--size-20)) * ${fraction(value.x, ax.min, ax.max)})`,
    bottom: `calc((100% - var(--size-20)) * ${fraction(value.y, ay.min, ay.max)})`,
  }
  // The two sliders are 24 square, the smallest target WCAG allows, and stay centred on the 20 point: 2 out on every side.
  const target = { left: `calc(${place.left} - (var(--size-24) - var(--size-20)) / 2)`, bottom: `calc(${place.bottom} - (var(--size-24) - var(--size-20)) / 2)` }

  return (
    <div
      data-slot="xy-pad"
      role="group"
      dir="ltr"
      data-disabled={disabled ? "" : undefined}
      data-dragging={drag.dragging ? "" : undefined}
      className={cn(
        "group/pad relative aspect-square w-full min-w-0 cursor-crosshair touch-none rounded-[var(--radius-selectors)] bg-[color:var(--bg-hover)] select-none",
        "data-[disabled]:cursor-not-allowed data-[disabled]:bg-[color:var(--input-disabled)]",
        className
      )}
      {...props}
      {...drag.handlers}
    >
      {grid && !edges ? <span aria-hidden="true" className={gridClasses} /> : null}
      {grid && edges ? (
        <>
          <span aria-hidden="true" className={cn(axisClasses, "inset-x-[var(--size-32)] top-1/2 h-px")} />
          <span aria-hidden="true" className={cn(axisClasses, "inset-y-[var(--size-32)] left-1/2 w-px")} />
        </>
      ) : null}
      {edges?.top ? <span aria-hidden="true" className={cn(edgeClasses, "top-[var(--space-8)] left-1/2 -translate-x-1/2")}>{edges.top}</span> : null}
      {edges?.bottom ? <span aria-hidden="true" className={cn(edgeClasses, "bottom-[var(--space-8)] left-1/2 -translate-x-1/2")}>{edges.bottom}</span> : null}
      {edges?.left ? <span aria-hidden="true" className={cn(edgeClasses, "top-1/2 left-[var(--space-8)] -translate-y-1/2 rotate-180 [writing-mode:vertical-rl]")}>{edges.left}</span> : null}
      {edges?.right ? <span aria-hidden="true" className={cn(edgeClasses, "top-1/2 right-[var(--space-8)] -translate-y-1/2 [writing-mode:vertical-rl]")}>{edges.right}</span> : null}
      <span
        aria-hidden="true"
        data-slot="xy-pad-point"
        className={cn(
          "pointer-events-none absolute size-[var(--size-20)] rounded-[var(--shape-circle)] bg-[color:var(--icon-primary)] [box-shadow:0_0_0_2px_var(--bg-surface)]",
          "transition-[box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none",
          "group-hover/pad:not-group-data-[disabled]/pad:[box-shadow:0_0_0_2px_var(--bg-surface),0_0_0_8px_var(--bg-hover)]",
          "group-data-[dragging]/pad:[box-shadow:0_0_0_2px_var(--bg-surface),0_0_0_8px_var(--bg-pressed)]",
          "group-data-[disabled]/pad:[background:linear-gradient(var(--icon-state-disabled),var(--icon-state-disabled)),var(--bg-surface)]",
          thumbClassName
        )}
        style={{ ...thumbStyle, ...place }}
      />
      {([["x", inputX, ax], ["y", inputY, ay]] as const).map(([axis, ref, a]) => (
        <input
          key={axis}
          ref={ref}
          type="range"
          data-slot={`xy-pad-${axis}`}
          aria-label={a.label}
          aria-orientation={axis === "y" ? "vertical" : undefined}
          aria-valuetext={said}
          min={a.min}
          max={a.max}
          step={a.step}
          value={value[axis]}
          disabled={disabled}
          onKeyDown={onKeyDown}
          onChange={(e) => {
            const n = Number(e.currentTarget.value)
            if (axis === "x") set(n, latest.current.y)
            else set(latest.current.x, n)
          }}
          className={cn(
            nativeThumbReset,
            "pointer-events-none absolute size-[var(--size-24)] rounded-[var(--shape-circle)] bg-transparent",
            // The offset gives back those 2, so the ring is drawn round the point as before.
            "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[calc(var(--focus-ring-offset)-(var(--size-24)-var(--size-20))/2)] focus-visible:outline-[color:var(--border-state-focus)]"
          )}
          style={target}
        />
      ))}
    </div>
  )
}

export { XYPad }
export type { XYPadProps, XYValue, PadAxis }
