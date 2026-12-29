// Vois control logic. The number and pointer helpers the direct-manipulation controls share: SliderField,
// RangeSlider, NumberField, VectorField, XYPad, AngleField, AnchorPicker, ColorPicker and GradientEditor. The number
// helpers are plain functions; the hooks at the end need React. No dependency.
import * as React from "react"

// ---- Numbers -------------------------------------------------------------------------------

export function clamp(n: number, min: number, max: number): number {
  return Math.min(Math.max(n, min), Math.max(min, max))
}

/** Digits after the decimal point in a step, so 0.1 + 0.2 shows 0.3. Reads exponents too (1e-3 is 3). */
export function decimals(step: number): number {
  const [mantissa = "", exponent = "0"] = String(step).toLowerCase().split("e")
  const fraction = mantissa.split(".")[1]?.length ?? 0
  return Math.min(20, Math.max(0, fraction - Number(exponent)))
}

/**
 * The nearest allowed value: on a step counted from `min` (or from 0 when min is not finite), inside the bounds.
 * `max` itself is always allowed, as the end of the scale, even when the steps do not land on it.
 */
export function snap(n: number, min: number, max: number, step: number): number {
  const inside = clamp(n, min, max)
  if (!(step > 0) || inside === max) return inside
  const base = Number.isFinite(min) ? min : 0
  const digits = Math.max(decimals(step), decimals(base))
  return clamp(Number((base + Math.round((inside - base) / step) * step).toFixed(digits)), min, max)
}

/** Where a value sits on its scale, 0 to 1. */
export function fraction(n: number, min: number, max: number): number {
  return max > min ? clamp((n - min) / (max - min), 0, 1) : 0
}

/** Turns any angle into 0 up to (not including) 360. */
export function wrapDegrees(deg: number): number {
  const w = ((deg % 360) + 360) % 360
  return w === 0 ? 0 : w
}

/**
 * Reads a typed number: "1,200.5", " 40 % ", "-3", "−3" (a real minus sign) or ".5". Null when there is no number,
 * so the caller puts the old value back. A comma before exactly three digits is a thousands mark ("1,200"). A lone
 * comma anywhere else, or after a zero, is a decimal point ("1,5", "0,125"), as much of the world types it.
 */
export function parseNumber(text: string): number | null {
  const signed = text.trim().replace(/−/g, "-")
  const decimal = /^[^,.]*,[^,.]*$/.test(signed) && (/,(?!\d{3}(?!\d))\d/.test(signed) || /(?:^|\D)0?,\d/.test(signed))
  const t = decimal ? signed.replace(",", ".") : signed.replace(/,(?=\d{3}(?!\d))/g, "")
  const m = /^[^\d.+-]*([+-]?(?:\d+\.?\d*|\.\d+))\D*$/.exec(t)
  if (!m) return null
  const n = Number(m[1])
  return Number.isFinite(n) ? n : null
}

/** A value as text, with the step's decimals so the width does not jump while it changes. */
export function formatNumber(n: number, step: number): string {
  return n.toFixed(decimals(step))
}

/** The marks on a scale: one for each step when there are 2 to 10 steps, otherwise one for each tenth. As fractions. */
export function ticksFor(min: number, max: number, step: number): number[] {
  const steps = step > 0 ? (max - min) / step : 0
  const n = steps >= 2 && steps <= 10 && Math.abs(steps - Math.round(steps)) < 1e-6 ? Math.round(steps) : 10
  return Array.from({ length: n + 1 }, (_, i) => i / n)
}

/** Moves one end of a range and keeps it `gap` away from the other, so the ends never pass each other. */
export function moveEnd(
  range: readonly [number, number],
  end: 0 | 1,
  to: number,
  { min, max, step, gap = 0 }: { min: number; max: number; step: number; gap?: number }
): [number, number] {
  return end === 0
    ? [clamp(snap(to, min, max, step), min, range[1] - gap), range[1]]
    : [range[0], clamp(snap(to, min, max, step), range[0] + gap, max)]
}

/** Moves both ends together. The width stays the same, and the move stops when one end meets a bound. */
export function moveBand(
  from: readonly [number, number],
  delta: number,
  { min, max, step }: { min: number; max: number; step: number }
): [number, number] {
  const width = from[1] - from[0]
  const digits = Math.max(decimals(step), decimals(width))
  const start = snap(clamp(from[0] + delta, min, max - width), min, max, step)
  const lower = clamp(start, min, max - width)
  return [Number(lower.toFixed(digits)), Number((lower + width).toFixed(digits))]
}

/** Scales every axis by the same amount as the one that changed. From 0 there is no ratio, so all take the value. */
export function scaleLinked(values: readonly number[], index: number, next: number): number[] {
  const before = values[index] ?? 0
  return values.map((v, i) => (i === index ? next : before === 0 ? next : v * (next / before)))
}

// ---- Hooks ---------------------------------------------------------------------------------

/** A value the parent controls, or one the component keeps itself. */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : uncontrolled
  // The newest value, for a handler that runs more than once before React renders (a fast drag, a held key).
  const latest = React.useRef(current)
  React.useLayoutEffect(() => {
    latest.current = current
  })
  const set = (next: T) => {
    latest.current = next
    if (!controlled) setUncontrolled(next)
    onChange?.(next)
  }
  return [current, set, latest] as const
}

/**
 * Runs `commit` when a native range input reports the end of a change: a released drag or a key press. React's
 * onChange is the input event, which runs on every step, so the native change event is read here.
 */
export function useNativeChange(ref: React.RefObject<HTMLInputElement | null>, commit: () => void) {
  const saved = React.useRef(commit)
  React.useLayoutEffect(() => {
    saved.current = commit
  })
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const run = () => saved.current()
    el.addEventListener("change", run)
    return () => el.removeEventListener("change", run)
  }, [ref])
}

export type DragPoint = {
  /** 0 to 1 across the box, from the left. */
  x: number
  /** 0 to 1 down the box, from the top. */
  y: number
  /** Pixels moved since the press. */
  dx: number
  dy: number
  shiftKey: boolean
}

/**
 * Pointer dragging on a box: mouse, pen and touch, with the pointer captured so the drag goes on outside the box.
 * `inset` is the pixels at each edge the value does not reach (half a thumb). Put `touch-action` on the box, or a
 * phone scrolls instead. The primary button only.
 */
export function usePointerDrag({
  disabled,
  inset = 0,
  onStart,
  onMove,
  onEnd,
}: {
  disabled?: boolean
  inset?: number
  onStart?: (p: DragPoint, e: React.PointerEvent<HTMLElement>) => void
  onMove?: (p: DragPoint, e: React.PointerEvent<HTMLElement>) => void
  onEnd?: (p: DragPoint, e: React.PointerEvent<HTMLElement>) => void
}) {
  const [dragging, setDragging] = React.useState(false)
  const from = React.useRef<{ id: number; x: number; y: number } | null>(null)
  const point = (e: React.PointerEvent<HTMLElement>): DragPoint => {
    const box = e.currentTarget.getBoundingClientRect()
    const at = (pos: number, start: number, size: number) =>
      size > inset * 2 ? clamp((pos - start - inset) / (size - inset * 2), 0, 1) : 0
    return {
      x: at(e.clientX, box.left, box.width),
      y: at(e.clientY, box.top, box.height),
      dx: e.clientX - (from.current?.x ?? e.clientX),
      dy: e.clientY - (from.current?.y ?? e.clientY),
      shiftKey: e.shiftKey,
    }
  }
  const end = (e: React.PointerEvent<HTMLElement>) => {
    if (from.current?.id !== e.pointerId) return
    const p = point(e)
    from.current = null
    setDragging(false)
    onEnd?.(p, e)
  }
  return {
    dragging,
    handlers: {
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
        if (disabled || e.button !== 0 || from.current) return
        // The press would move focus to the page and select text. The control moves focus itself.
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        from.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
        setDragging(true)
        onStart?.(point(e), e)
      },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (from.current?.id === e.pointerId) onMove?.(point(e), e)
      },
      onPointerUp: end,
      onPointerCancel: end,
    },
  }
}

/** True when the element sits in right-to-left text. */
export function isRtl(el: Element): boolean {
  return getComputedStyle(el).direction === "rtl"
}

/**
 * Calls `reset` when the form around the element is reset. A value held in React is not put back by the browser, so a
 * control that posts through a hidden input has to do it itself.
 */
export function useFormReset(ref: React.RefObject<HTMLInputElement | null>, reset: () => void) {
  const saved = React.useRef(reset)
  React.useLayoutEffect(() => {
    saved.current = reset
  })
  React.useEffect(() => {
    const form = ref.current?.form
    if (!form) return
    const run = (event: Event) => window.setTimeout(() => !event.defaultPrevented && saved.current())
    form.addEventListener("reset", run)
    return () => form.removeEventListener("reset", run)
  }, [ref])
}
