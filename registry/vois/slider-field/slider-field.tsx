"use client"

// Vois Slider Field. A slider with its label and its value inside the track, for a properties pane or a control panel
// where every row is one line. From the Figma Slider Field set (Selectors page). shadcn/ui has nothing like it.
//
// SliderField: one number. RangeSliderField: a start and an end, with the filled part between two handles.
//
//   Field: 40 tall (--size-40) with --radius-selectors corners, or `size="compact"`, 32 (--size-field-compact) with the
//     --shape-subtle corners of the fields beside it (DS-COMPONENT-007). --bg-hover fill, --bg-pressed for the filled part.
//   Label 14/20 medium --text-secondary, then the scale, then the value in 16/24 mono (14/20 compact) --text-primary.
//     The scale runs between the label and the value, so the handle never slides under either one.
//   Handle: 4 wide, 20 tall (16 compact), --radii-2. --icon-state-resting, --icon-state-hover on hover, --icon-state-active
//     while dragging. It carries the 3:1 contrast (WCAG 1.4.11), not the fill.
//   Marks: 1px by 8 in --border-pretty (Figma Border-Subtle), one for each step up to 10 steps, otherwise one for each tenth. They are a guide
//     for the eye, so `ticks={false}` hides them.
//   Focus: a 2px ring outside the field. Disabled: --input-disabled fill with --bg-hover for the filled part, --text-state-disabled text, --icon-state-disabled handle.
//
// The slider is a native range input over the scale: arrow keys, Page Up and Down, Home, End and touch come from the
// browser. The value is a text field in the same row: click it and type, then press Enter or leave it. Escape puts the old
// value back. Up and Down in it move one step, with Shift ten. A typed value outside the bounds goes to the nearest end.
//
// `onValueChange` runs on each step, `onValueCommit` once at the end of a drag, a key press or a typed value.
// For a play button beside a progress value, put a SliderField and an InspectorToggle in an InspectorControlGroup.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { formatNumber, fraction, parseNumber, snap, ticksFor, useControllable, useNativeChange } from "@/lib/control-logic"
import { nativeThumbReset, useRange, type RangeSliderProps, type RangeValue } from "@/components/ui/range-slider"

const fieldVariants = cva(
  [
    "group/field relative grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-[var(--space-12)] px-[var(--space-12)] select-none",
    "has-[[data-control]:focus-visible]:outline-[length:var(--focus-ring-width)] has-[[data-control]:focus-visible]:outline-offset-[var(--focus-ring-offset)] has-[[data-control]:focus-visible]:outline-[color:var(--border-state-focus)]",
  ],
  {
    variants: {
      size: {
        default: "h-[var(--size-40)] rounded-[var(--radius-selectors)]",
        compact: "h-[var(--size-field-compact)] rounded-[var(--shape-subtle)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type Size = NonNullable<VariantProps<typeof fieldVariants>["size"]>

// The paint sits in a layer of its own, on the row's columns (subgrid), so it can be cut at the field's corners while the
// range input over it keeps a hit area taller than the field. It is a grid item that covers the row, not an absolute box:
// an absolute box cannot take a subgrid.
function Paint({ children, ticks }: { children: React.ReactNode; ticks: number[] }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none col-[1/-1] row-start-1 -mx-[var(--space-12)] grid grid-cols-subgrid self-stretch overflow-hidden rounded-[inherit] bg-[color:var(--bg-hover)] px-[var(--space-12)] group-data-[disabled]/field:bg-[color:var(--input-disabled)]"
    >
      <span className="relative col-start-2 h-full">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute top-1/2 h-[var(--space-8)] w-px -translate-y-1/2 bg-[color:var(--border-pretty)]"
            style={{ insetInlineStart: along(t) }}
          />
        ))}
        {children}
      </span>
    </span>
  )
}

// Where a point on the scale sits. The browser puts the middle of a 20 wide thumb here, so the drawn handle matches it.
const along = (p: number) => `calc(var(--size-20) / 2 + (100% - var(--size-20)) * ${p})`

function Handle({ at, size }: { at: number; size: Size }) {
  return (
    <span
      data-slot="slider-field-handle"
      className={cn(
        "absolute top-1/2 w-[var(--space-4)] -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2 rounded-[var(--radii-2)] bg-[color:var(--icon-state-resting)]",
        size === "compact" ? "h-[var(--size-16)]" : "h-[var(--size-20)]",
        "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
        "group-hover/field:bg-[color:var(--icon-state-hover)] group-has-[[data-control]:active]/field:bg-[color:var(--icon-state-active)] group-data-[dragging]/field:bg-[color:var(--icon-state-active)]",
        "group-data-[disabled]/field:bg-[color:var(--icon-state-disabled)]"
      )}
      style={{ insetInlineStart: along(at) }}
    />
  )
}

const fillClasses = "absolute inset-y-0 bg-[color:var(--bg-pressed)] group-data-[disabled]/field:bg-[color:var(--bg-hover)]"

const labelClasses =
  "relative col-start-1 row-start-1 min-w-0 max-w-[14ch] truncate text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-secondary)] group-data-[disabled]/field:text-[color:var(--text-state-disabled)]"

const valueText = (size: Size) =>
  cn(
    "[font-family:var(--font-family-mono)] [font-weight:var(--font-weight-medium)] tabular-nums text-[color:var(--text-primary)]",
    size === "compact"
      ? "text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]"
      : "text-[length:var(--font-size-small)] leading-[var(--line-height-small)]",
    "group-data-[disabled]/field:text-[color:var(--text-state-disabled)]"
  )

type ValueInputProps = {
  label: string
  value: number
  text: string
  unit?: string
  chars: number
  step: number
  size: Size
  disabled?: boolean
  onType: (n: number) => void
}

// The typed value. It shows the formatted text until someone edits it, then their own text until Enter, blur or Escape.
function ValueInput({ label, value, text, unit, chars, step, size, disabled, onType }: ValueInputProps) {
  const [draft, setDraft] = React.useState<string | null>(null)
  const finish = () => {
    if (draft === null) return
    const n = parseNumber(draft)
    setDraft(null)
    if (n !== null && n !== value) onType(n)
  }
  return (
    <span className={cn("relative col-start-3 row-start-1 inline-flex items-center", valueText(size))}>
      <input
        data-slot="slider-field-value"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-label={label}
        disabled={disabled}
        value={draft ?? text}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish()
          else if (e.key === "Escape" && draft !== null) {
            // Only the edit is undone. A dialog around the panel must not close on the same press.
            e.stopPropagation()
            setDraft(null)
          } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault()
            const from = parseNumber(draft ?? "") ?? value
            setDraft(null)
            onType(from + (e.key === "ArrowUp" ? 1 : -1) * step * (e.shiftKey ? 10 : 1))
          }
        }}
        className={cn(
          "relative box-content h-[1lh] cursor-text rounded-[var(--radii-4)] bg-transparent px-[var(--space-4)] text-end [font:inherit] [letter-spacing:inherit] text-inherit",
          unit ? "" : "-me-[var(--space-4)]",
          "enabled:hover:bg-[color:var(--bg-hover)]",
          "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-0 focus-visible:outline-[color:var(--border-state-focus)]",
          "disabled:cursor-not-allowed"
        )}
        style={{ width: `${chars}ch` }}
      />
      {unit ? <span aria-hidden="true" className="text-[color:var(--text-subtle)] group-data-[disabled]/field:text-inherit">{unit}</span> : null}
    </span>
  )
}

const longest = (min: number, max: number, step: number) => Math.max(formatNumber(min, step).length, formatNumber(max, step).length)

type FieldBase = {
  /** The visible label. It names the slider. */
  label: string
  min?: number
  max?: number
  step?: number
  /** Shown after the value and read with it: "%", "px", "°". */
  unit?: string
  /** False hides the marks. */
  ticks?: boolean
  size?: Size
  disabled?: boolean
}

type SliderFieldProps = Omit<React.ComponentProps<"input">, "type" | "size" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "children"> &
  FieldBase & {
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
    onValueCommit?: (value: number) => void
    getValueText?: (value: number) => string
  }

function SliderField({
  className,
  style,
  id: idProp,
  label,
  min = 0,
  max = 100,
  step = 1,
  unit,
  ticks = true,
  size = "default",
  disabled,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  getValueText,
  ...props
}: SliderFieldProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const input = React.useRef<HTMLInputElement>(null)
  const [value, setValue, latest] = useControllable(valueProp, defaultValue ?? min, onValueChange)
  useNativeChange(input, () => onValueCommit?.(latest.current))
  const at = fraction(value, min, max)
  const text = formatNumber(value, step)
  return (
    <div
      data-slot="slider-field"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      className={cn(fieldVariants({ size }), className)}
      style={style}
    >
      <Paint ticks={ticks ? ticksFor(min, max, step) : []}>
        <span className={fillClasses} style={{ insetInlineStart: "-100vw", insetInlineEnd: `calc((100% - var(--size-20)) * ${1 - at})` }} />
        <Handle at={at} size={size} />
      </Paint>
      <label htmlFor={id} className={labelClasses} title={label}>
        {label}
      </label>
      <span className="relative col-start-2 row-start-1 h-full min-w-0">
        <input
          {...props}
          ref={input}
          id={id}
          type="range"
          data-control=""
          data-slot="slider-field-control"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={getValueText?.(value) ?? (unit ? `${text}${unit}` : undefined)}
          onChange={(e) => setValue(Number(e.currentTarget.value))}
          className={cn(
            "absolute inset-x-0 top-1/2 m-0 h-[var(--hit-area-min)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)] w-full -translate-y-1/2 cursor-pointer appearance-none bg-transparent opacity-0 disabled:cursor-not-allowed",
            // The native thumb is invisible and 20 wide, so a press lands where the handle is drawn.
            "[&::-webkit-slider-thumb]:size-[var(--size-20)] [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:size-[var(--size-20)] [&::-moz-range-thumb]:border-0"
          )}
        />
      </span>
      <ValueInput
        label={`${label} value${unit ? `, ${unit}` : ""}`}
        value={value}
        text={text}
        unit={unit}
        chars={longest(min, max, step)}
        step={step}
        size={size}
        disabled={disabled}
        onType={(n) => {
          const next = snap(n, min, max, step)
          if (next === latest.current) return
          setValue(next)
          onValueCommit?.(next)
        }}
      />
    </div>
  )
}

type RangeSliderFieldProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  Omit<FieldBase, "unit"> &
  Pick<RangeSliderProps, "value" | "defaultValue" | "onValueChange" | "onValueCommit" | "minGap" | "startName" | "endName" | "getValueText"> & {
    unit?: string
    /** The names of the two handles. "Start" and "End" follow the label when left out. */
    startLabel?: string
    endLabel?: string
  }

function RangeSliderField({
  className,
  label,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  ticks = true,
  size = "default",
  disabled,
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  minGap,
  getValueText,
  startName,
  endName,
  startLabel = `${label} start`,
  endLabel = `${label} end`,
  ...props
}: RangeSliderFieldProps) {
  const range = useRange({ min, max, step, value, defaultValue, onValueChange, onValueCommit, minGap, disabled })
  const labelId = React.useId()
  const [a, b] = range.value
  const chars = longest(min, max, step) * 2 + 1 + unit.length
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      data-slot="range-slider-field"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      data-dragging={range.drag.dragging ? "" : undefined}
      className={cn(fieldVariants({ size }), className)}
      {...props}
    >
      <Paint ticks={ticks ? ticksFor(min, max, step) : []}>
        <span
          className={fillClasses}
          style={{ insetInlineStart: along(range.at[0]), insetInlineEnd: `calc(var(--size-20) / 2 + (100% - var(--size-20)) * ${1 - range.at[1]})` }}
        />
        <Handle at={range.at[0]} size={size} />
        <Handle at={range.at[1]} size={size} />
      </Paint>
      <span id={labelId} className={labelClasses} title={label}>
        {label}
      </span>
      <span className="relative col-start-2 row-start-1 h-full min-w-0">
        <span
          className="absolute inset-x-0 top-1/2 h-[var(--hit-area-min)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)] -translate-y-1/2 cursor-pointer touch-pan-y group-data-[disabled]/field:cursor-not-allowed"
          {...range.drag.handlers}
        />
        {([0, 1] as const).map((end) => (
          <input
            key={end}
            {...range.inputProps(end)}
            name={end === 0 ? startName : endName}
            aria-label={end === 0 ? startLabel : endLabel}
            aria-valuetext={getValueText?.(range.value[end]) ?? (unit ? `${formatNumber(range.value[end], step)}${unit}` : undefined)}
            data-slot="range-slider-field-control"
            className={cn(
              nativeThumbReset,
              // Two controls share the row, so the ring goes round the handle that has focus, not round the field.
              "pointer-events-none absolute top-1/2 w-[var(--size-12)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radii-4)] bg-transparent rtl:translate-x-1/2",
              size === "compact" ? "h-[var(--size-20)]" : "h-[var(--size-28)]",
              "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-0 focus-visible:outline-[color:var(--border-state-focus)]"
            )}
            style={{ insetInlineStart: along(range.at[end]) }}
          />
        ))}
      </span>
      <output aria-hidden="true" className={cn("relative col-start-3 row-start-1 text-end whitespace-nowrap", valueText(size))} style={{ minWidth: `${chars}ch` }}>
        {formatNumber(a, step)}–{formatNumber(b, step)}
        {unit}
      </output>
    </div>
  )
}

export { SliderField, RangeSliderField }
export type { SliderFieldProps, RangeSliderFieldProps, RangeValue }
