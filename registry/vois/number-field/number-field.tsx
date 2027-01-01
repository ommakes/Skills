"use client"

// Vois Number Field. A number you type, step or scrub, from the Figma Numeric Stepper and Inline Stepper Input Field.
// shadcn/ui has no number field. Not the vois-stepper item, which shows progress through the steps of a flow.
//
// NumberField: a minus button, the value and a plus button in one field box. `buttons={false}` leaves only the value.
//   `prefix` shows a short mark before the value (X, W, an icon) that a pointer can drag sideways to change it (scrub).
//   `unit` shows after the value (px, %, °) and is read with it.
// VectorField: two to four NumberFields with one name each, for one property with several axes (a scale, an offset, the
//   four sides of a padding). `linkable` adds a toggle that keeps the axes in proportion.
//
// The box is the Vois Input's: --input-resting, 1px --input-border, --radius-input, the same hover, in-use look (white
//   fill, --border-state-active edge, focus ring), error and disabled colors. Error or focus, never both, as in the Input. It always has a value, so at rest it keeps the soft gray fill. 36 tall by default, `size="native"` 48, `size="compact"` 32 for a dense row (DS-COMPONENT-007).
//   Value: 16/24 (14/20 compact) --text-primary with tabular figures, so digits do not shift while it changes.
//   Buttons: --icon-state-resting, --icon-state-hover and a --bg-hover fill on hover, --bg-pressed while held. At a bound the
//   button that can go no further is disabled.
//   Hit area: --hit-area-min tall, --hit-area-coarse on a coarse pointer (DS-A11Y-001).
//
// Keyboard (WAI-ARIA spinbutton): Up and Down move one step, with Shift ten, Page Up and Down ten. Home and End stay with
//   the text cursor. Enter or leaving the field applies the typed text; Escape puts the old value back. The buttons are out of
//   the tab order, because the arrow keys do the same job, and still have names for a screen reader's touch mode.
// Holding a button repeats after 400ms. Scrub: one step for each 4px, Shift for ten steps.
//
// The input is text with inputMode decimal, not type="number": a number input changes under the scroll wheel, drops what
// it cannot read and submits nothing. `onValueChange` runs on every change, `onValueCommit` once when a press, a hold, a
// scrub or a typed value ends.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Toggle as TogglePrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { formatNumber, isRtl, parseNumber, scaleLinked, snap, useControllable, usePointerDrag } from "@/lib/control-logic"

const iconBase = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const
function MinusIcon(props: React.ComponentProps<"svg">) {
  return <svg {...iconBase} {...props}><path d="M5 12h14" /></svg>
}
function PlusIcon(props: React.ComponentProps<"svg">) {
  return <svg {...iconBase} {...props}><path d="M12 5v14M5 12h14" /></svg>
}
function LinkIcon({ linked, ...props }: React.ComponentProps<"svg"> & { linked: boolean }) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M9 17H7A5 5 0 0 1 7 7h2" />
      <path d="M15 7h2a5 5 0 0 1 0 10h-2" />
      {linked ? <path d="M8 12h8" /> : null}
    </svg>
  )
}

// The Input's box with its states moved to the wrapper: the field inside holds the focus, the error and disabled.
const numberFieldVariants = cva(
  [
    "group/number relative flex w-full min-w-0 items-center rounded-[var(--radius-input)] border border-[color:var(--input-border)] bg-[color:var(--input-resting)] text-[color:var(--text-primary)]",
    "transition-[color,background-color,border-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
    "hover:not-data-[disabled]:border-[color:var(--border-state-hover)] hover:not-data-[disabled]:bg-[color:var(--input-hover)]",
    "has-[input:focus-visible]:bg-[color:var(--input-focus)] has-[input:focus-visible]:outline-[length:var(--focus-ring-width)] has-[input:focus-visible]:outline-offset-[var(--focus-ring-offset)] has-[input:focus-visible]:outline-[color:var(--border-state-focus)]",
    // The edge while typing. not-data-[disabled] puts it over hover.
    "has-[input:focus-visible]:not-data-[disabled]:border-[color:var(--border-state-active)]",
    "has-[input[aria-invalid=true]:not(:focus-visible)]:not-data-[disabled]:border-[color:var(--border-negative)] has-[input[aria-invalid=true]:not(:focus-visible)]:not-data-[disabled]:bg-[color:var(--input-negative)] has-[input[aria-invalid=true]:not(:focus-visible)]:not-data-[disabled]:text-[color:var(--text-negative)]",
    "data-[disabled]:border-[color:var(--border-state-disabled)] data-[disabled]:bg-[color:var(--input-disabled)] data-[disabled]:text-[color:var(--text-state-disabled)]",
  ],
  {
    variants: {
      size: {
        default: "h-[var(--size-field-web)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)]",
        native: "h-[var(--size-field-native)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)]",
        compact: "h-[var(--size-field-compact)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type NumberFieldProps = Omit<
  React.ComponentProps<"input">,
  "type" | "size" | "prefix" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step" | "children"
> &
  VariantProps<typeof numberFieldVariants> & {
    min?: number
    max?: number
    step?: number
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
    onValueCommit?: (value: number) => void
    /** A short mark before the value. A pointer drags it sideways to change the value. */
    prefix?: React.ReactNode
    /** Shown after the value and read with it: "px", "%", "°". */
    unit?: string
    /** False leaves out the minus and plus buttons. */
    buttons?: boolean
    /** The names of the two buttons. */
    decreaseLabel?: string
    increaseLabel?: string
  }

const REPEAT_AFTER = 400
const REPEAT_EVERY = 75
const SCRUB_PX = 4

function NumberField({
  className,
  style,
  size = "default",
  min = -Infinity,
  max = Infinity,
  step = 1,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  prefix,
  unit,
  buttons = true,
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  disabled,
  readOnly,
  onBlur,
  onKeyDown,
  ...props
}: NumberFieldProps) {
  const start = defaultValue ?? (Number.isFinite(min) ? Math.max(min, 0) : 0)
  const [value, setValue, latest] = useControllable(valueProp, start, onValueChange)
  const [draft, setDraft] = React.useState<string | null>(null)
  const locked = disabled || readOnly
  const text = formatNumber(value, step)

  const change = (to: number) => {
    const next = snap(to, min, max, step)
    if (next === latest.current) return false
    setValue(next)
    return true
  }
  const commit = () => onValueCommit?.(latest.current)
  const finish = () => {
    if (draft === null) return
    const n = parseNumber(draft)
    setDraft(null)
    if (n !== null && change(n)) commit()
  }

  // Hold to repeat. A short press is the click, so a finger that scrolls past the button changes nothing.
  const hold = React.useRef<{ timer: ReturnType<typeof setTimeout>; ran: boolean; over: boolean }>(null)
  const release = () => {
    const h = hold.current
    if (!h || h.over) return
    clearTimeout(h.timer)
    h.over = true
    if (h.ran) commit()
  }
  React.useEffect(() => () => clearTimeout(hold.current?.timer), [])
  const stepButton = (by: 1 | -1, label: string, icon: React.ReactNode, atEnd: boolean) => (
    <button
      type="button"
      tabIndex={-1}
      data-slot="number-field-button"
      aria-label={label}
      disabled={locked || atEnd}
      onPointerDown={(e) => {
        // The value keeps focus while a button is pressed with a mouse, so the arrow keys work right after.
        if (e.pointerType === "mouse") e.preventDefault()
        if (e.button !== 0) return
        const tick = () => {
          const h = hold.current
          if (!h) return
          h.ran = true
          change(latest.current + by * step)
          // At the bound the button turns disabled and gets no pointerup, so the hold ends here.
          if (latest.current === (by > 0 ? max : min)) release()
          else h.timer = setTimeout(tick, REPEAT_EVERY)
        }
        hold.current = { timer: setTimeout(tick, REPEAT_AFTER), ran: false, over: false }
      }}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => {
        if (hold.current?.ran) e.preventDefault()
      }}
      onClick={() => {
        const ran = hold.current?.ran
        hold.current = null
        if (!ran && change(latest.current + by * step)) commit()
      }}
      className={cn(
        "relative inline-flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[calc(var(--radius-input)-1px)] text-[color:var(--icon-state-resting)]",
        size === "native" ? "w-[var(--size-48)]" : size === "compact" ? "w-[var(--size-28)]" : "w-[var(--size-36)]",
        "after:absolute after:inset-x-0 after:top-1/2 after:h-full after:min-h-[var(--hit-area-min)] after:-translate-y-1/2 after:content-[''] [@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]",
        "transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
        "enabled:hover:bg-[color:var(--bg-hover)] enabled:hover:text-[color:var(--icon-state-hover)] enabled:active:bg-[color:var(--bg-pressed)]",
        "disabled:cursor-not-allowed disabled:text-[color:var(--icon-state-disabled)]"
      )}
    >
      {icon}
    </button>
  )

  // Scrub on the prefix. It is a shortcut for a pointer; the keys and the text field do the same job.
  const scrubFrom = React.useRef(value)
  const scrub = usePointerDrag({
    disabled: locked,
    onStart: () => {
      scrubFrom.current = latest.current
    },
    onMove: (p, e) => {
      const steps = Math.trunc(p.dx / SCRUB_PX) * (isRtl(e.currentTarget) ? -1 : 1)
      change(scrubFrom.current + steps * step * (p.shiftKey ? 10 : 1))
    },
    onEnd: () => {
      if (latest.current !== scrubFrom.current) commit()
    },
  })
  const icon = "size-[var(--size-icon-small)] shrink-0"

  return (
    <div
      data-slot="number-field"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      className={cn(numberFieldVariants({ size }), className)}
      style={style}
    >
      {buttons ? stepButton(-1, decreaseLabel, <MinusIcon className={icon} />, value <= min) : null}
      {prefix !== undefined ? (
        <span
          aria-hidden="true"
          data-slot="number-field-prefix"
          className={cn(
            "flex h-full shrink-0 touch-none items-center ps-[var(--space-8)] pe-[var(--space-4)] text-[color:var(--text-subtle)] select-none [&_svg]:size-[var(--size-icon-small)]",
            "text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-medium)]",
            locked ? "text-inherit" : "cursor-ew-resize hover:text-[color:var(--text-primary)]"
          )}
          {...scrub.handlers}
        >
          {prefix}
        </span>
      ) : null}
      <input
        {...props}
        data-slot="number-field-input"
        type="text"
        role="spinbutton"
        // The number pads on a phone have no minus key, so a value that can go below zero gets the full keyboard.
        inputMode={min < 0 ? "text" : step < 1 ? "decimal" : "numeric"}
        autoComplete="off"
        disabled={disabled}
        readOnly={readOnly}
        aria-valuenow={value}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={unit ? `${text}${unit}` : undefined}
        value={draft ?? text}
        onChange={(e) => setDraft(e.currentTarget.value)}
        onBlur={(e) => {
          finish()
          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.defaultPrevented || readOnly) return
          const by = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]
          if (by !== undefined) {
            e.preventDefault()
            const from = parseNumber(draft ?? "") ?? value
            setDraft(null)
            if (change(from + by * step * (e.shiftKey && Math.abs(by) === 1 ? 10 : 1))) commit()
          } else if (e.key === "Enter") finish()
          else if (e.key === "Escape" && draft !== null) {
            // Only the edit is undone. A dialog around the field must not close on the same press.
            e.stopPropagation()
            setDraft(null)
          }
        }}
        className={cn(
          // The box draws the focus ring, so the input inside it has none.
          "h-full w-0 min-w-0 flex-1 bg-transparent tabular-nums focus-visible:outline-none [font:inherit] text-inherit disabled:cursor-not-allowed",
          buttons ? "text-center" : "text-end",
          !buttons && (prefix === undefined ? "ps-[var(--space-padding-small)]" : ""),
          !buttons && !unit && "pe-[var(--space-8)]"
        )}
      />
      {unit ? (
        <span aria-hidden="true" className={cn("shrink-0 text-[color:var(--text-subtle)] group-data-[disabled]/number:text-inherit", buttons ? "pe-[var(--space-4)]" : "ps-px pe-[var(--space-8)]")}>
          {unit}
        </span>
      ) : null}
      {buttons ? stepButton(1, increaseLabel, <PlusIcon className={icon} />, value >= max) : null}
    </div>
  )
}

// ---- VectorField ---------------------------------------------------------------------------

type VectorAxis = {
  /** The mark in the field: "X", "W", or an icon. */
  mark: React.ReactNode
  /** The spoken name: "Horizontal scale". */
  label: string
}

type VectorFieldProps = Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "children"> &
  VariantProps<typeof numberFieldVariants> & {
    /** Two to four axes, in order. */
    axes: VectorAxis[]
    min?: number
    max?: number
    step?: number
    unit?: string
    value?: number[]
    defaultValue?: number[]
    onValueChange?: (value: number[]) => void
    onValueCommit?: (value: number[]) => void
    /** Adds the toggle that keeps the axes in proportion. */
    linkable?: boolean
    linked?: boolean
    defaultLinked?: boolean
    onLinkedChange?: (linked: boolean) => void
    /** The toggle's name. It stays the same on and off, because the pressed state says which. */
    linkLabel?: string
    disabled?: boolean
  }

function VectorField({
  className,
  size = "compact",
  axes,
  min,
  max,
  step = 1,
  unit,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  linkable = false,
  linked: linkedProp,
  defaultLinked = false,
  onLinkedChange,
  linkLabel = "Keep proportions",
  disabled,
  ...props
}: VectorFieldProps) {
  const [value, setValue, latest] = useControllable<number[]>(valueProp, defaultValue ?? axes.map(() => 0), onValueChange)
  const [linked, setLinked] = useControllable(linkedProp, defaultLinked, onLinkedChange)
  // The proportions come from the values the axes had before the first linked change, not from the last step, so rounding
  // does not add up over a long scrub and the ratio survives a trip through 0.
  const base = React.useRef<{ from: number[]; result: number[] }>(null)
  const low = min ?? -Infinity
  const high = max ?? Infinity
  return (
    <div data-slot="vector-field" role="group" className={cn("flex w-full min-w-0 items-center gap-[var(--space-4)]", className)} {...props}>
      {axes.map((axis, i) => (
        <NumberField
          key={axis.label}
          size={size}
          buttons={false}
          prefix={axis.mark}
          aria-label={axis.label}
          min={min}
          max={max}
          step={step}
          unit={unit}
          disabled={disabled}
          value={value[i] ?? 0}
          onValueChange={(next) => {
            const now = latest.current
            if (!linkable || !linked) {
              base.current = null
              setValue(now.map((v, j) => (j === i ? next : v)))
              return
            }
            const from = base.current?.result === now ? base.current.from : now
            const result = scaleLinked(from, i, next).map((v) => snap(v, low, high, step))
            base.current = { from, result }
            setValue(result)
          }}
          onValueCommit={() => onValueCommit?.(latest.current)}
          className="flex-1"
        />
      ))}
      {linkable ? (
        <TogglePrimitive.Root
          data-slot="vector-field-link"
          aria-label={linkLabel}
          pressed={linked}
          onPressedChange={setLinked}
          disabled={disabled}
          className={cn(
            "relative inline-flex aspect-square shrink-0 cursor-pointer items-center justify-center rounded-[var(--shape-subtle)] bg-[color:var(--input-resting)] text-[color:var(--icon-state-resting)]",
            size === "native" ? "h-[var(--size-field-native)]" : size === "compact" ? "h-[var(--size-field-compact)]" : "h-[var(--size-field-web)]",
            "after:absolute after:inset-x-0 after:top-1/2 after:h-full after:min-h-[var(--hit-area-min)] after:-translate-y-1/2 after:content-[''] [@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]",
            "transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] hover:text-[color:var(--icon-state-hover)]",
            "data-[state=on]:not-disabled:bg-[color:var(--bg-pressed)] data-[state=on]:not-disabled:text-[color:var(--icon-state-active)]",
            "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)]",
            "disabled:cursor-not-allowed disabled:bg-[color:var(--input-disabled)] disabled:text-[color:var(--icon-state-disabled)]"
          )}
        >
          <LinkIcon linked={linked} className="size-[var(--size-icon-small)]" />
        </TogglePrimitive.Root>
      ) : null}
    </div>
  )
}

export { NumberField, VectorField }
export type { NumberFieldProps, VectorFieldProps, VectorAxis }
