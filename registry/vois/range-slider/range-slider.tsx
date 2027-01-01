"use client"

// Vois Range Slider. One track with two thumbs, for a minimum and a maximum (price, age, distance). It answers the
// range branch of vois-components JOB-CHOOSE-ONE-FROM-OPTIONS. shadcn/ui's Slider is Radix Slider with an array value;
// this draws the Vois Slider (vois-slider) with a second thumb and needs no library.
//
// Each thumb is a native <input type="range">, so the arrow keys, Page Up and Down, Home, End, the slider role and
// form submission come from the browser. The input is the thumb you see: 20 round with its own focus ring. Its min and
// max are the values it may take, so a screen reader hears the real limits, and the ends never pass each other.
//
//   Track: 4 tall (--space-4), --shape-pill, --control-off. The part between the thumbs is --control-on.
//   Thumb: 20 (--size-20) circle in --control-on, a 2px --switch-knob ring and --shadow-small, as the Slider's.
//   Hover: a 6px --bg-hover halo. Dragging: --bg-pressed. Focus: the 2px --control-focus ring. Disabled: --control-disabled.
//   The root is --hit-area-min tall, and --hit-area-coarse on a coarse pointer (DS-A11Y-001).
//
// Pointer: a press on the track moves the nearest thumb there and starts a drag. A drag that starts between the thumbs
// moves both ends together and keeps the width; a press there without a drag moves the nearest thumb on release.
//
// `onValueChange` runs on each step; `onValueCommit` runs once, when a drag ends or after a key. Save or filter on commit.
// Always show the two values as text beside it: the thumbs alone do not say them. When people know the numbers they
// want, put two number fields under it (VectorField with the axes Min and Max).
import * as React from "react"

import { cn } from "@/lib/utils"
import { fraction, isRtl, moveBand, moveEnd, useControllable, useNativeChange, usePointerDrag } from "@/lib/control-logic"

type RangeValue = [number, number]

type RangeSliderProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> & {
  min?: number
  max?: number
  step?: number
  value?: RangeValue
  defaultValue?: RangeValue
  onValueChange?: (value: RangeValue) => void
  /** Runs once when a drag ends or after a key press. */
  onValueCommit?: (value: RangeValue) => void
  /** The names of the two thumbs, such as "Lowest price" and "Highest price". */
  startLabel: string
  endLabel: string
  /** The least distance between the two values. */
  minGap?: number
  getValueText?: (value: number) => string
  /** Form field names for the two values. */
  startName?: string
  endName?: string
  disabled?: boolean
}

const THUMB = 20

/** The state and handlers both range controls share. SliderField's range version uses it too. */
function useRange({
  min,
  max,
  step,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  minGap = 0,
  disabled,
}: Pick<RangeSliderProps, "value" | "defaultValue" | "onValueChange" | "onValueCommit" | "minGap" | "disabled"> & {
  min: number
  max: number
  step: number
}) {
  const [value, setValue, latest] = useControllable<RangeValue>(valueProp, defaultValue ?? [min, max], onValueChange)
  const inputs = [React.useRef<HTMLInputElement>(null), React.useRef<HTMLInputElement>(null)] as const
  const bounds = { min, max, step, gap: minGap }
  const grab = React.useRef<{ end: 0 | 1 | "band"; from: RangeValue; width: number; moved: boolean }>(null)

  const set = (next: RangeValue) => {
    if (next[0] !== latest.current[0] || next[1] !== latest.current[1]) setValue(next)
  }
  const nearest = (at: number): 0 | 1 => {
    const [a, b] = latest.current
    if (a === b) return at < a ? 0 : 1
    return Math.abs(at - a) <= Math.abs(at - b) ? 0 : 1
  }
  const read = (x: number, el: Element) => min + (isRtl(el) ? 1 - x : x) * (max - min)

  const drag = usePointerDrag({
    disabled,
    inset: THUMB / 2,
    onStart: (p, e) => {
      const el = e.currentTarget
      const at = read(p.x, el)
      const width = Math.max(1, el.getBoundingClientRect().width - THUMB)
      const reach = (THUMB / 2 / width) * (max - min)
      const [a, b] = latest.current
      const between = at > a + reach && at < b - reach
      const end = between ? "band" : nearest(at)
      grab.current = { end, from: latest.current, width, moved: false }
      if (end !== "band") {
        set(moveEnd(latest.current, end, at, bounds))
        inputs[end].current?.focus({ preventScroll: true })
      }
    },
    onMove: (p, e) => {
      const g = grab.current
      if (!g) return
      if (!g.moved && Math.abs(p.dx) < 3) return
      g.moved = true
      if (g.end === "band") {
        const sign = isRtl(e.currentTarget) ? -1 : 1
        set(moveBand(g.from, ((sign * p.dx) / g.width) * (max - min), bounds))
      } else set(moveEnd(latest.current, g.end, read(p.x, e.currentTarget), bounds))
    },
    onEnd: (p, e) => {
      const g = grab.current
      grab.current = null
      if (!g) return
      if (g.end === "band" && !g.moved && e.type === "pointerup") {
        const at = read(p.x, e.currentTarget)
        const end = nearest(at)
        set(moveEnd(latest.current, end, at, bounds))
        inputs[end].current?.focus({ preventScroll: true })
      }
      onValueCommit?.(latest.current)
    },
  })

  const commit = () => onValueCommit?.(latest.current)
  useNativeChange(inputs[0], commit)
  useNativeChange(inputs[1], commit)

  const inputProps = (end: 0 | 1) => ({
    ref: inputs[end],
    type: "range" as const,
    min: end === 0 ? min : value[0] + minGap,
    max: end === 0 ? value[1] - minGap : max,
    step,
    value: value[end],
    disabled,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(moveEnd(latest.current, end, Number(e.currentTarget.value), bounds)),
  })

  return { value, at: [fraction(value[0], min, max), fraction(value[1], min, max)] as const, drag, inputProps }
}

const nativeThumbReset = [
  "m-0 appearance-none [&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent",
  "[&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:size-0 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent",
]

function RangeSlider({
  className,
  style,
  min = 0,
  max = 100,
  step = 1,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  startLabel,
  endLabel,
  minGap = 0,
  getValueText,
  startName,
  endName,
  disabled,
  ...props
}: RangeSliderProps) {
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, onValueCommit, minGap, disabled })
  const x = (p: number) => `calc((100% - var(--size-20)) * ${p})`
  return (
    <div
      data-slot="range-slider"
      role="group"
      data-disabled={disabled ? "" : undefined}
      data-dragging={range.drag.dragging ? "" : undefined}
      className={cn(
        "group/range relative flex h-[var(--hit-area-min)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)] w-full min-w-0 cursor-pointer touch-pan-y items-center select-none",
        "data-[disabled]:cursor-not-allowed",
        className
      )}
      style={style}
      {...props}
      {...range.drag.handlers}
    >
      <span aria-hidden="true" className="relative h-[var(--space-4)] w-full rounded-[var(--shape-pill)] bg-[color:var(--control-off)]">
        <span
          data-slot="range-slider-fill"
          className="absolute inset-y-0 bg-[color:var(--control-on)] group-data-[disabled]/range:bg-[color:var(--control-disabled)]"
          style={{
            insetInlineStart: `calc(var(--size-20) / 2 + ${x(range.at[0])})`,
            insetInlineEnd: `calc(var(--size-20) / 2 + ${x(1 - range.at[1])})`,
          }}
        />
      </span>
      {([0, 1] as const).map((end) => (
        <input
          key={end}
          {...range.inputProps(end)}
          data-slot="range-slider-thumb"
          name={end === 0 ? startName : endName}
          aria-label={end === 0 ? startLabel : endLabel}
          aria-valuetext={getValueText?.(range.value[end])}
          className={cn(
            nativeThumbReset,
            // The root moves the thumbs, so the inputs take no pointer of their own.
            "pointer-events-none absolute top-1/2 size-[var(--size-20)] -translate-y-1/2 rounded-[var(--shape-circle)] bg-[color:var(--control-on)]",
            "[box-shadow:0_0_0_2px_var(--switch-knob),var(--shadow-small)]",
            "transition-[box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none",
            "group-hover/range:enabled:not-focus-visible:[box-shadow:0_0_0_2px_var(--switch-knob),0_0_0_8px_var(--bg-hover),var(--shadow-small)]",
            "group-data-[dragging]/range:enabled:not-focus-visible:[box-shadow:0_0_0_2px_var(--switch-knob),0_0_0_8px_var(--bg-pressed),var(--shadow-small)]",
            "focus-visible:z-10 focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--control-focus)]",
            // --control-disabled is see-through, so it gets a base and the track does not show inside the thumb.
            "disabled:[background:linear-gradient(var(--control-disabled),var(--control-disabled)),var(--bg-surface)] disabled:[box-shadow:0_0_0_2px_var(--bg-surface)]"
          )}
          style={{ insetInlineStart: x(range.at[end]) }}
        />
      ))}
    </div>
  )
}

export { RangeSlider, useRange, nativeThumbReset }
export type { RangeSliderProps, RangeValue }
