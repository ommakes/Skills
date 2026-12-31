"use client"

// Vois Gradient Editor. Edits a CSS gradient: its type, its angle and its color stops. shadcn/ui has nothing like it.
// Like the ColorPicker, it is for something a person makes (a cover, a poster, a theme's artwork). A product's own surfaces
// take tokens, and a gradient behind text needs its contrast checked at the lightest and the darkest point (DS-A11Y-004).
//
//   Type: a SegmentedControl (Linear, Radial, Conic). Angle: an AngleField, hidden for a radial gradient, which has none.
//   Line: 32 tall (--size-32), --shape-subtle corners, the gradient drawn left to right on the checkerboard whatever its type.
//   Stop: 16 by 24 (--size-16, --size-24), --radii-6, filled with its color, a 2px white ring and a dark hairline outside. The chosen one
//     is 20 by 32 and sits on top. Focus: the 2px focus ring.
//   Under the line: a ColorPicker for the chosen stop, with opacity.
//
// Pointer: press an empty place on the line to add a stop there, in the color the line already has; drag a stop to move it.
// Keyboard: each stop is a slider ("Stop 2 of 3, #da6979, 55%"): the arrow keys move it, Shift ten at a time, Delete or
// Backspace removes it, and the Add button puts a new one in the widest gap. A gradient keeps at least two stops.
//
// `gradientToCss(value)` from lib/color-logic gives the CSS image. `onValueChange` runs on each step, `onValueCommit` once
// when a change ends.
import * as React from "react"

import { cn } from "@/lib/utils"
import { BLACK, WHITE, colorAt, gradientToCss, normalizeHex, sortStops, type Gradient, type GradientStop } from "@/lib/color-logic"
import { clamp, useControllable, usePointerDrag } from "@/lib/control-logic"
import { AngleField } from "@/components/ui/angle-field"
import { ColorPicker } from "@/components/ui/color-picker"
import { IconButton } from "@/components/ui/icon-button"
import { nativeThumbReset } from "@/components/ui/range-slider"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"

const iconBase = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const
const PlusIcon = () => <svg {...iconBase}><path d="M12 5v14M5 12h14" /></svg>
const TrashIcon = () => <svg {...iconBase}><path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6M10 11v6M14 11v6" /></svg>

// The ColorPicker's checkerboard.
const CHECKS =
  "repeating-conic-gradient(color-mix(in oklab, var(--bg-always-dark) 20%, var(--bg-always-light)) 0% 25%, var(--bg-always-light) 0% 50%) 0 0 / 8px 8px"
const HALF_STOP = 10

type GradientLabels = {
  type: string
  linear: string
  radial: string
  conic: string
  angle: string
  line: string
  stop: (index: number, count: number, color: string) => string
  add: string
  remove: string
  stopColor: string
}
const LABELS: GradientLabels = {
  type: "Gradient type",
  linear: "Linear",
  radial: "Radial",
  conic: "Conic",
  angle: "Gradient angle",
  line: "Color stops",
  stop: (index, count, color) => `Stop ${index} of ${count}, ${color}`,
  add: "Add stop",
  remove: "Remove stop",
  stopColor: "Stop color",
}

const START: Gradient = {
  type: "linear",
  angle: 90,
  stops: [
    { id: "a", color: BLACK, position: 0 },
    { id: "b", color: WHITE, position: 100 },
  ],
}

type GradientEditorProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  value?: Gradient
  defaultValue?: Gradient
  onValueChange?: (value: Gradient) => void
  onValueCommit?: (value: Gradient) => void
  /** Most stops a gradient may have. */
  maxStops?: number
  labels?: Partial<GradientLabels>
  disabled?: boolean
}

function GradientEditor({ className, value: valueProp, defaultValue = START, onValueChange, onValueCommit, maxStops = 8, labels, disabled, ...props }: GradientEditorProps) {
  const t = { ...LABELS, ...labels }
  const [value, setValue, latest] = useControllable(valueProp, defaultValue, onValueChange)
  const [chosenId, setChosenId] = React.useState(value.stops[0]?.id)
  const line = React.useRef<HTMLDivElement>(null)
  const grabbed = React.useRef<{ id: string; offset: number }>(null)
  const made = React.useRef(0)
  const prefix = React.useId()

  const stops = sortStops(value.stops)
  const chosen = stops.find((s) => s.id === chosenId) ?? stops[0]
  const commit = () => onValueCommit?.(latest.current)
  const setStops = (next: GradientStop[]) => setValue({ ...latest.current, stops: next })
  const patch = (id: string, change: Partial<GradientStop>) => setStops(latest.current.stops.map((s) => (s.id === id ? { ...s, ...change } : s)))
  // A stop has to be on the page before it can take focus.
  const [focusNext, setFocusNext] = React.useState<string | null>(null)
  React.useLayoutEffect(() => {
    if (focusNext === null) return
    line.current?.querySelector<HTMLInputElement>(`[data-stop="${CSS.escape(focusNext)}"]`)?.focus({ preventScroll: true })
    setFocusNext(null)
  }, [focusNext])

  const add = (position: number) => {
    const now = latest.current.stops
    if (now.length >= maxStops) return null
    const id = `${prefix}${++made.current}`
    setStops([...now, { id, color: colorAt(now, position), position: Math.round(position) }])
    setChosenId(id)
    setFocusNext(id)
    return id
  }
  const addInGap = () => {
    const at = [0, ...sortStops(latest.current.stops).map((s) => s.position), 100]
    let best = { width: -1, middle: 50 }
    for (let i = 1; i < at.length; i++) {
      const a = at[i - 1] ?? 0
      const b = at[i] ?? 100
      if (b - a > best.width) best = { width: b - a, middle: (a + b) / 2 }
    }
    if (add(best.middle)) commit()
  }
  const remove = (id: string) => {
    const now = sortStops(latest.current.stops)
    if (now.length <= 2) return
    const i = now.findIndex((s) => s.id === id)
    const next = now[i + 1] ?? now[i - 1]
    setStops(now.filter((s) => s.id !== id))
    if (next) {
      setChosenId(next.id)
      setFocusNext(next.id)
    }
    commit()
  }

  const drag = usePointerDrag({
    disabled,
    inset: HALF_STOP,
    onStart: (p, e) => {
      const at = p.x * 100
      const travel = Math.max(1, e.currentTarget.getBoundingClientRect().width - HALF_STOP * 2)
      const reach = ((HALF_STOP + 2) / travel) * 100
      // The nearest stop under the pointer; the chosen one wins a tie, because it is drawn on top.
      const near = [...latest.current.stops]
        .map((s) => ({ s, far: Math.abs(s.position - at) - (s.id === chosen?.id ? 0.01 : 0) }))
        .sort((a, b) => a.far - b.far)[0]
      if (near && near.far <= reach) {
        grabbed.current = { id: near.s.id, offset: near.s.position - at }
        setChosenId(near.s.id)
        setFocusNext(near.s.id)
      } else {
        const id = add(at)
        grabbed.current = id ? { id, offset: 0 } : null
      }
    },
    onMove: (p) => {
      const g = grabbed.current
      if (g && Math.abs(p.dx) >= 2) patch(g.id, { position: Math.round(clamp(p.x * 100 + g.offset, 0, 100)) })
    },
    onEnd: () => {
      if (grabbed.current) commit()
      grabbed.current = null
    },
  })

  return (
    <div data-slot="gradient-editor" role="group" className={cn("flex w-full min-w-0 flex-col gap-[var(--space-12)]", className)} {...props}>
      <SegmentedControl
        aria-label={t.type}
        value={value.type}
        disabled={disabled}
        onValueChange={(type) => {
          setValue({ ...latest.current, type: type as Gradient["type"] })
          commit()
        }}
        className="w-full [&>*]:flex-1"
      >
        <SegmentedControlItem value="linear">{t.linear}</SegmentedControlItem>
        <SegmentedControlItem value="radial">{t.radial}</SegmentedControlItem>
        <SegmentedControlItem value="conic">{t.conic}</SegmentedControlItem>
      </SegmentedControl>
      {value.type === "radial" ? null : (
        <div className="flex items-center justify-between gap-[var(--space-12)]">
          <span aria-hidden="true" className="text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-secondary)]">
            {t.angle}
          </span>
          <AngleField
            aria-label={t.angle}
            value={value.angle}
            disabled={disabled}
            onValueChange={(angle) => setValue({ ...latest.current, angle })}
            onValueCommit={commit}
            className="w-[calc(var(--size-56)*2)] shrink-0"
          />
        </div>
      )}
      <div className="flex items-center gap-[var(--space-4)]">
        <div
          ref={line}
          role="group"
          aria-label={t.line}
          dir="ltr"
          data-slot="gradient-editor-line"
          data-disabled={disabled ? "" : undefined}
          className="group/line relative flex h-[var(--hit-area-min)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)] min-w-0 flex-1 cursor-copy touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
          {...drag.handlers}
        >
          <span
            aria-hidden="true"
            className="h-[var(--size-32)] w-full rounded-[var(--shape-subtle)] [box-shadow:inset_0_0_0_1px_var(--border-transparent)]"
            style={{ background: `${gradientToCss({ type: "linear", angle: 90, stops })}, ${CHECKS}` }}
          />
          {stops.map((s, i) => {
            const on = s.id === chosen?.id
            const hex = normalizeHex(s.color)
            return (
              <input
                key={s.id}
                type="range"
                data-slot="gradient-editor-stop"
                data-stop={s.id}
                data-chosen={on ? "" : undefined}
                aria-label={t.stop(i + 1, stops.length, hex)}
                aria-valuetext={`${s.position}%`}
                min={0}
                max={100}
                value={s.position}
                disabled={disabled}
                onFocus={() => setChosenId(s.id)}
                onChange={(e) => {
                  patch(s.id, { position: Number(e.currentTarget.value) })
                  commit()
                }}
                onKeyDown={(e) => {
                  if (e.key === "Delete" || e.key === "Backspace") {
                    e.preventDefault()
                    remove(s.id)
                  } else if (e.shiftKey && e.key.startsWith("Arrow")) {
                    e.preventDefault()
                    const by = e.key === "ArrowRight" || e.key === "ArrowUp" ? 10 : -10
                    patch(s.id, { position: clamp(s.position + by, 0, 100) })
                    commit()
                  }
                }}
                className={cn(
                  nativeThumbReset,
                  "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[var(--radii-6)] [box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)]",
                  on ? "z-10 h-[var(--size-32)] w-[var(--size-20)]" : "h-[var(--size-24)] w-[var(--size-16)]",
                  "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[3px] focus-visible:outline-[color:var(--border-state-focus)]"
                )}
                style={{
                  left: `calc(var(--size-20) / 2 + (100% - var(--size-20)) * ${s.position / 100})`,
                  background: `linear-gradient(${hex}, ${hex}), ${CHECKS}`,
                }}
              />
            )
          })}
        </div>
        <IconButton label={t.add} size="icon-sm" disabled={disabled || stops.length >= maxStops} onClick={addInGap} icon={<PlusIcon />} />
        <IconButton label={t.remove} size="icon-sm" disabled={disabled || stops.length <= 2} onClick={() => chosen && remove(chosen.id)} icon={<TrashIcon />} />
      </div>
      {chosen ? (
        <ColorPicker
          // A new picker for each stop, so the hue one stop held does not carry over to the next.
          key={chosen.id}
          aria-label={t.stopColor}
          alpha
          value={chosen.color}
          disabled={disabled}
          onValueChange={(color) => patch(chosen.id, { color })}
          onValueCommit={commit}
        />
      ) : null}
    </div>
  )
}

export { GradientEditor }
export type { GradientEditorProps, GradientLabels }
