"use client"

// Vois Color Picker. Any color, for something a person makes: a brand color in a theme editor, a label, a drawing, a
// chart series. shadcn/ui has no color picker.
//
// It does not replace SwatchPicker (vois-swatch-picker), and it is not for styling the product itself: a design system's
// surfaces take a token. Use SwatchPicker when the choice comes from a set. Use this one when the color belongs to the
// person, then store it as a token and check its contrast before text sits on it (DS-A11Y-004).
//
// ColorPicker: the panel. ColorField: a field that shows the color and opens the panel in a popover.
//
//   Plane: an XYPad (vois-xy-pad), 160 tall, saturation across and brightness up, with the point filled with the color.
//   Hue and Opacity: a 12 tall track (--size-12, --shape-pill) with a 20 thumb that shows the color, a 2px white ring and a dark
//     hairline outside it, so it reads on every color in both modes. Transparent colors sit on a checkerboard.
//   Hex: a compact Input. It takes 3, 4, 6 or 8 digits with or without the #. A text that is no color turns the field to its
//     error state and changes nothing; leaving it puts the last color back.
//   Swatches: an optional row of saved colors, 24 (--size-24), each a button with its own name.
//   Field: the Vois Input's box, compact by default, with a 16 swatch and the hex.
//   Popup: the SwatchPicker's surface: --elevation-surface-popup, --border-pretty edge, --shadow-medium, --z-dropdown.
//
// The value is hex text: #rrggbb, or #rrggbbaa when `alpha` is on and the color is not fully opaque.
// Every part works from the keyboard, and each slider says its value in words ("Hue 210°"). The hex text is the name of
// the color for someone who cannot tell colors apart, so do not hide it.
// `onValueChange` runs on each step, `onValueCommit` once at the end of a drag, a key press or a typed value.
import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { BLACK, hsvaFor, hsvaToRgba, normalizeHex, parseHex, toHex, type Hsva } from "@/lib/color-logic"
import { useControllable, useFormReset, useNativeChange } from "@/lib/control-logic"
import { Input, fieldClasses } from "@/components/ui/input"
import { NumberField } from "@/components/ui/number-field"
import { XYPad } from "@/components/ui/xy-pad"

/** The light checkerboard under a transparent color. The same in both modes, so a color looks the same on it. */
const CHECKS =
  "repeating-conic-gradient(color-mix(in oklab, var(--bg-always-dark) 20%, var(--bg-always-light)) 0% 25%, var(--bg-always-light) 0% 50%) 0 0 / 8px 8px"
const over = (image: string) => `${image}, ${CHECKS}`
const solid = (color: string) => `linear-gradient(${color}, ${color})`

// A color and its edge: white, then a dark hairline, so it shows on any color and on both page colors.
const thumbEdge = "[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)]"
const swatchEdge = "[box-shadow:inset_0_0_0_1px_var(--border-transparent)]"

// Color stops placed where the middle of the thumb is, not at the ends of the track, so the thumb sits on its own color.
const ramp = (colors: string[]) =>
  `linear-gradient(to right, ${colors
    .map((c, i) => `${c} calc(var(--size-20) / 2 + (100% - var(--size-20)) * ${i / (colors.length - 1)})`)
    .join(", ")})`
const HUES = ramp(["red", "yellow", "lime", "cyan", "blue", "magenta", "red"])

type TrackProps = {
  label: string
  value: number
  max: number
  text: string
  track: string
  thumb: string
  disabled?: boolean
  onChange: (n: number) => void
  onCommit: () => void
}

function ColorTrack({ label, value, max, text, track, thumb, disabled, onChange, onCommit }: TrackProps) {
  const ref = React.useRef<HTMLInputElement>(null)
  useNativeChange(ref, onCommit)
  return (
    <input
      ref={ref}
      dir="ltr"
      type="range"
      data-slot="color-picker-track"
      aria-label={label}
      aria-valuetext={text}
      min={0}
      max={max}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(Number(e.currentTarget.value))}
      className={cn(
        "block h-[var(--size-32)] [@media(any-pointer:coarse)]:h-[var(--hit-area-coarse)] w-full min-w-0 cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        "[&::-webkit-slider-runnable-track]:h-[var(--size-12)] [&::-webkit-slider-runnable-track]:rounded-[var(--shape-pill)] [&::-webkit-slider-runnable-track]:[background:var(--vois-track)]",
        "[&::-moz-range-track]:h-[var(--size-12)] [&::-moz-range-track]:rounded-[var(--shape-pill)] [&::-moz-range-track]:[background:var(--vois-track)]",
        "[&::-webkit-slider-thumb]:mt-[calc((var(--size-12)-var(--size-20))/2)] [&::-webkit-slider-thumb]:size-[var(--size-20)] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-[var(--shape-circle)] [&::-webkit-slider-thumb]:[background:var(--vois-thumb)] [&::-webkit-slider-thumb]:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)]",
        "[&::-moz-range-thumb]:size-[var(--size-20)] [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-[var(--shape-circle)] [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:[background:var(--vois-thumb)] [&::-moz-range-thumb]:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)]",
        "focus-visible:[&::-webkit-slider-thumb]:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_4px_var(--border-state-focus)] focus-visible:[&::-moz-range-thumb]:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_4px_var(--border-state-focus)]"
      )}
      style={{ "--vois-track": track, "--vois-thumb": thumb } as React.CSSProperties}
    />
  )
}

type ColorLabels = {
  plane: string
  saturation: string
  brightness: string
  hue: string
  opacity: string
  hex: string
  swatches: string
}
const LABELS: ColorLabels = {
  plane: "Saturation and brightness",
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  opacity: "Opacity",
  hex: "Hex color",
  swatches: "Saved colors",
}

type ColorSwatch = { color: string; label: string }

type ColorPickerProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> & {
  /** Hex text: "#1f6feb", or "#1f6feb80" with `alpha`. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onValueCommit?: (value: string) => void
  /** Adds opacity. */
  alpha?: boolean
  /** Saved colors, shown under the fields. */
  swatches?: ColorSwatch[]
  /** The spoken names, for another language. */
  labels?: Partial<ColorLabels>
  disabled?: boolean
  /** Posts the color with a form under this name, as a hex string. */
  name?: string
  form?: string
}

function ColorPicker({
  className,
  value: valueProp,
  defaultValue = BLACK,
  onValueChange,
  onValueCommit,
  alpha = false,
  swatches,
  labels,
  disabled,
  name,
  form,
  ...props
}: ColorPickerProps) {
  const t = { ...LABELS, ...labels }
  const [raw, setRaw, latest] = useControllable(valueProp, defaultValue, onValueChange)
  const value = normalizeHex(raw)
  const posted = React.useRef<HTMLInputElement>(null)
  useFormReset(posted, () => setRaw(defaultValue))
  // The sliders' own position. It follows the value unless the value is the color they already show (see hsvaFor).
  const [held, setHeld] = React.useState<Hsva>(() => hsvaFor(value))
  const color = hsvaFor(value, held)
  if (color !== held) setHeld(color)
  const [draft, setDraft] = React.useState<string | null>(null)

  const commit = () => onValueCommit?.(normalizeHex(latest.current))
  const set = (next: Hsva) => {
    setHeld(next)
    const hex = toHex(hsvaToRgba(alpha ? next : { ...next, a: 1 }))
    if (hex !== normalizeHex(latest.current)) setRaw(hex)
  }
  const type = (text: string) => {
    const c = parseHex(text)
    if (!c) return
    const hex = toHex(alpha ? c : { ...c, a: 1 })
    if (hex === normalizeHex(latest.current)) return
    setRaw(hex)
    commit()
  }
  const opaque = toHex(hsvaToRgba({ ...color, a: 1 }))
  const percent = (n: number) => Math.round(n * 100)

  return (
    <div data-slot="color-picker" role="group" className={cn("flex w-full min-w-0 flex-col gap-[var(--space-12)]", className)} {...props}>
      <XYPad
        aria-label={t.plane}
        x={{ label: t.saturation, unit: "%" }}
        y={{ label: t.brightness, unit: "%" }}
        value={{ x: percent(color.s), y: percent(color.v) }}
        onValueChange={(p) => set({ ...color, s: p.x / 100, v: p.y / 100 })}
        onValueCommit={commit}
        grid={false}
        disabled={disabled}
        className={cn("aspect-auto h-[calc(var(--size-40)*4)] data-[disabled]:opacity-50", swatchEdge)}
        style={{ background: `linear-gradient(to top, black, transparent), linear-gradient(to right, white, hsl(${Math.round(color.h)} 100% 50%))` }}
        thumbClassName={cn(thumbEdge, "group-hover/pad:not-group-data-[disabled]/pad:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)] group-data-[dragging]/pad:[box-shadow:0_0_0_2px_var(--border-on-dark),0_0_0_3px_color-mix(in_oklab,var(--bg-always-dark)_40%,transparent)]")}
        thumbStyle={{ background: opaque }}
      />
      <div className="flex flex-col">
        <ColorTrack
          label={t.hue}
          value={Math.round(color.h) % 360}
          max={359}
          text={`${Math.round(color.h) % 360}°`}
          track={HUES}
          thumb={`hsl(${Math.round(color.h)} 100% 50%)`}
          disabled={disabled}
          onChange={(h) => set({ ...color, h })}
          onCommit={commit}
        />
        {alpha ? (
          <ColorTrack
            label={t.opacity}
            value={percent(color.a)}
            max={100}
            text={`${percent(color.a)}%`}
            track={over(ramp(["transparent", opaque]))}
            thumb={over(solid(value))}
            disabled={disabled}
            onChange={(a) => set({ ...color, a: a / 100 })}
            onCommit={commit}
          />
        ) : null}
      </div>
      <div className="flex items-center gap-[var(--space-4)]">
        <Input
          size="compact"
          aria-label={t.hex}
          aria-invalid={draft !== null && !parseHex(draft) ? true : undefined}
          autoComplete="off"
          spellCheck={false}
          maxLength={9}
          disabled={disabled}
          value={draft ?? (alpha ? toHex({ ...hsvaToRgba(color), a: 1 }) : value)}
          onChange={(e) => setDraft(e.currentTarget.value)}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => {
            if (draft !== null) type(draft)
            setDraft(null)
          }}
          onKeyDown={(e) => {
            if (draft === null) return
            if (e.key === "Enter" && parseHex(draft)) {
              e.preventDefault()
              type(draft)
              setDraft(null)
            } else if (e.key === "Escape") {
              e.stopPropagation()
              setDraft(null)
            }
          }}
          className="flex-1 [font-family:var(--font-family-mono)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]"
        />
        {alpha ? (
          <NumberField
            size="compact"
            buttons={false}
            aria-label={t.opacity}
            min={0}
            max={100}
            unit="%"
            disabled={disabled}
            value={percent(color.a)}
            onValueChange={(a) => set({ ...color, a: a / 100 })}
            onValueCommit={commit}
            className="w-[var(--size-72)] shrink-0"
          />
        ) : null}
      </div>
      {swatches?.length ? (
        <div role="group" aria-label={t.swatches} className="flex flex-wrap gap-[var(--space-8)]">
          {swatches.map((s) => (
            <button
              key={`${s.label} ${s.color}`}
              type="button"
              aria-label={s.label}
              title={s.label}
              disabled={disabled}
              onClick={() => type(s.color)}
              className={cn(
                "size-[var(--size-24)] cursor-pointer rounded-[var(--radii-6)] disabled:cursor-not-allowed disabled:opacity-50 [@media(any-pointer:coarse)]:size-[var(--size-36)]",
                swatchEdge,
                "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)]"
              )}
              style={{ background: over(solid(normalizeHex(s.color))) }}
            />
          ))}
        </div>
      ) : null}
      {name ? <input ref={posted} type="hidden" name={name} form={form} value={value} disabled={disabled} /> : null}
    </div>
  )
}

type ColorFieldProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children"> &
  Pick<ColorPickerProps, "value" | "defaultValue" | "onValueChange" | "onValueCommit" | "alpha" | "swatches" | "labels"> & {
    size?: "compact" | "default"
    /** Names the popover: "Accent color". */
    panelLabel: string
  }

function ColorField({
  className,
  size = "compact",
  panelLabel,
  value: valueProp,
  defaultValue = BLACK,
  onValueChange,
  onValueCommit,
  alpha,
  swatches,
  labels,
  name,
  form,
  disabled,
  ...props
}: ColorFieldProps) {
  const [raw, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const value = normalizeHex(raw)
  const posted = React.useRef<HTMLInputElement>(null)
  useFormReset(posted, () => setValue(defaultValue))
  const c = parseHex(value)
  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        data-slot="color-field"
        className={cn(
          ...fieldClasses,
          "flex cursor-pointer items-center gap-[var(--space-8)] text-start whitespace-nowrap",
          size === "compact" ? "h-[var(--size-field-compact)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]" : "h-[var(--size-field-web)]",
          "data-[state=open]:outline-[length:var(--focus-ring-width)] data-[state=open]:outline-offset-[var(--focus-ring-offset)] data-[state=open]:outline-[color:var(--border-state-focus)] data-[state=open]:not-aria-invalid:border-[color:var(--border-state-active)] data-[state=open]:not-aria-invalid:bg-[color:var(--input-focus)]",
          className
        )}
        {...props}
        disabled={disabled}
      >
        <span aria-hidden="true" className={cn("size-[var(--size-16)] shrink-0 rounded-[var(--radii-4)]", swatchEdge)} style={{ background: over(solid(value)) }} />
        <span className="min-w-0 flex-1 truncate [font-family:var(--font-family-mono)]">{c ? toHex({ ...c, a: 1 }) : value}</span>
        {alpha && c ? <span className="shrink-0 text-[color:var(--text-subtle)] tabular-nums">{Math.round(c.a * 100)}%</span> : null}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="color-field-content"
          aria-label={panelLabel}
          align="start"
          sideOffset={8}
          collisionPadding={8}
          className="z-[var(--z-dropdown)] w-[calc(var(--size-64)*4)] rounded-[var(--radius-small-container)] border border-[color:var(--border-pretty)] bg-[color:var(--elevation-surface-popup)] p-[var(--space-padding-small)] shadow-[var(--shadow-medium)]"
        >
          <ColorPicker aria-label={panelLabel} value={value} onValueChange={setValue} onValueCommit={onValueCommit} alpha={alpha} swatches={swatches} labels={labels} />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
      {name ? <input ref={posted} type="hidden" name={name} form={form} value={value} disabled={disabled} /> : null}
    </PopoverPrimitive.Root>
  )
}

export { ColorPicker, ColorField }
export type { ColorPickerProps, ColorFieldProps, ColorSwatch, ColorLabels }
