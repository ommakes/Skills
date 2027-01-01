// Vois Input. Replaces shadcn/ui's components/ui/input.tsx with the same API, plus `size`.
//
// Heights (vois-tokens DS-COMPONENT-007): default 36 (--size-field-web, web), native 48
// (--size-field-native), compact 32 (--size-field-compact, only for an inline field in a table or a
// dense row). States follow the Figma Input Field:
//   empty     soft gray fill (--input-resting), functional edge (--input-border)
//   hover     --input-hover fill, --border-state-hover edge
//   in use    white fill (--input-focus), --border-state-active edge, and the 2px --border-state-focus ring 2px outside
//   filled    white fill (--input-active), the functional edge again
//   also error (aria-invalid), disabled, read-only (no box) and prefill (data-prefill="true")
// The resting and filled edges alias --border-interactive (3:1 on supported surfaces). A visible label is
// required but does not replace the boundary. boundary="subtle" opts into a reviewed contextual alternative.
// More contrast strengthens the light boundary.
// Error or focus, never both: a field in use looks like any other field in use. The red comes back when focus leaves.
// The Select trigger, the Textarea and the InputGroup box take the box from here through fieldClasses.
// Colors carry a `color:` type hint so tailwind-merge in cn() merges caller overrides.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// The field box and its states. vois-select imports these for its trigger, so the two fields can't drift.
//
// Which state wins when two apply: disabled, then read-only, then focus (or an open trigger), then error, then
// prefill, then hover, then filled. Tailwind v4 writes variants in a fixed order (hover, focus-visible, disabled, aria-*, data-*,
// then arbitrary variants), and at equal specificity the later rule wins. That order puts disabled over
// focus and hover, and error over hover. Error (aria-*) and prefill (data-*) come after disabled and focus, so
// error skips a disabled, focused or open field, and prefill skips an invalid one as well. Error's three guards sit
// in one :not(), which counts as one class, so the read-only rules still win over it.
const fieldClasses = [
  "w-full min-w-0 rounded-[var(--radius-input)] border border-[color:var(--field-edge,var(--input-border))] bg-[color:var(--input-resting)]",
  "data-[boundary=subtle]:[--field-edge:var(--border-subtle)] contrast-more:data-[boundary=subtle]:[--field-edge:var(--input-border)]",
  "px-[var(--space-padding-small)] text-[color:var(--text-primary)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)]",
  "transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[color,background-color,border-color]",
  "hover:border-[color:var(--border-state-hover)] hover:bg-[color:var(--input-hover)]",
  // Focus: the 1px edge stays 1px and takes the active color, and a separate ring (an outline, so the size never changes) sits --focus-ring-offset
  // outside it. The browser draws an outline with the control's radius plus the offset, so the ring follows the
  // corners without a radius of its own. Never set border-radius on focus.
  "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)] focus-visible:border-[color:var(--border-state-active)] focus-visible:bg-[color:var(--input-focus)]",
  "data-[prefill=true]:not-aria-invalid:not-disabled:not-focus-visible:border-[color:var(--border-info)] data-[prefill=true]:not-aria-invalid:not-disabled:not-focus-visible:bg-[color:var(--input-prefill)]",
  "aria-invalid:not-[:disabled,:focus-visible,[data-state=open]]:border-[color:var(--border-negative)] aria-invalid:not-[:disabled,:focus-visible,[data-state=open]]:bg-[color:var(--input-negative)] aria-invalid:not-[:disabled,:focus-visible,[data-state=open]]:text-[color:var(--text-negative)]",
  "disabled:cursor-not-allowed disabled:border-[color:var(--border-state-disabled)] disabled:bg-[color:var(--input-disabled)] disabled:text-[color:var(--text-state-disabled)]",
]

// Filled: CSS can only tell that a text field has a value by its placeholder not showing. So a text field with no
// placeholder gets a blank one (a space, which draws nothing and names nothing). A date, time or file input has no
// placeholder, so it keeps the soft gray fill.
const TEXT_TYPES = new Set(["text", "search", "url", "tel", "email", "password", "number"])
const isTextType = (type: string | undefined) => TEXT_TYPES.has(type ?? "text")
const fieldPlaceholder = (placeholder: string | undefined, type?: string) => placeholder || (isTextType(type) ? " " : undefined)
const filledClass = "not-placeholder-shown:bg-[color:var(--input-active)]"

// iOS Safari gives date and time inputs a width of their own that `w-full` and `min-w-0` do not override, so
// they run past a narrow dialog or screen. Dropping the native appearance makes them size like any other field.
const dateClasses = [
  "max-w-full",
  "[&:is([type=date],[type=time],[type=datetime-local],[type=month],[type=week])]:appearance-none",
  "[&::-webkit-date-and-time-value]:text-left",
]

const inputVariants = cva(
  [
    ...fieldClasses,
    ...dateClasses,
    "placeholder:text-[color:var(--text-state-instruction)]",
    // Read-only shows the value as plain text, like the Figma Read-only state. :read-only also matches a
    // disabled input, so disabled is excluded.
    "[&:read-only:not(:disabled)]:border-transparent [&:read-only:not(:disabled)]:bg-transparent [&:read-only:not(:disabled)]:px-0 [&:read-only:not(:disabled)]:text-[color:var(--text-state-active)]",
    "file:border-0 file:bg-transparent file:text-[color:var(--text-primary)]",
  ],
  {
    variants: {
      size: {
        default: "h-[var(--size-field-web)]",
        native: "h-[var(--size-field-native)]",
        compact: "h-[var(--size-field-compact)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    /** Marks a value filled in for the user (autofill or a suggestion), as in the Figma Prefill state. */
    prefill?: boolean
    /** Subtle is only for a documented, verified alternative visual identification cue. */
    boundary?: "defined" | "subtle"
  }

function Input({ className, type, size = "default", prefill = false, boundary = "defined", placeholder, ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      data-size={size}
      data-boundary={boundary}
      data-prefill={prefill ? "true" : undefined}
      placeholder={fieldPlaceholder(placeholder, type)}
      className={cn(inputVariants({ size }), isTextType(type) && filledClass, className)}
      {...props}
    />
  )
}

export { Input, inputVariants, fieldClasses, fieldPlaceholder, filledClass }
