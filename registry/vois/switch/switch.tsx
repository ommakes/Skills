"use client"

// Vois Switch. Replaces shadcn/ui's components/ui/switch.tsx (Radix Switch) with the same API, plus
// `size` and optional decorative `showIO`.
//
// From the Figma Web Switch and iOS Switch sets (Selectors page):
//   default (web): a 40 x 24 track and an 18 knob; compact: 32 x 20 and 14, both with 3px inset.
//   native: the iOS Switch, a 52 x 32 track and a 28 knob, 2px in.
// The track is --switch-off with a 1px --border-interactive inside edge, or --switch-on when on, with a
// faint --border-transparent edge. The filled knob is --icon-state-resting off and --switch-oncolor on, with a small shadow. Disabled: track
// --switch-disabled, knob --icon-state-disabled, no shadow. Focus is a 2px --border-state-focus ring
// 2px outside the track, as in Figma. Error (aria-invalid): off, the track's own edge turns --border-negative. On, a 2px
// --border-negative ring sits 2px outside the track, because red on the blue fill hardly shows.
// Error or focus, never both: with keyboard focus the red goes away, and comes back when focus leaves. The knob slides in --motion-duration-fast. Under
// reduced motion it moves at once (a toggle follows the press) and the track color still fades. The hit area
// is at least --hit-area-min, and --hit-area-coarse (48) on a coarse pointer (DS-A11Y-001).
//
// Use a Switch only for a setting that takes effect at once. In a form that is submitted later, use a
// Checkbox (vois-components JOB-BINARY-PREFERENCE).
//
// Enter never toggles it. Like a native checkbox, Enter submits the form the Switch is in, the way the browser's
// implicit submission does: through the form's first submit button, nothing if that button is disabled (by itself or
// by a disabled fieldset), and with no submit button only when the form has at most one text-like field. Space still
// toggles (Radix).
//
// Which state wins: disabled, then on, then off. data-* variants are written after disabled, so the on
// color is guarded with not-disabled.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// The track and knob sizes come from local properties per size, so the knob's travel is the track
// width minus its height and needs no number of its own. The inset (3px web, 2px iOS) is the one value
// with no token: it is Figma's gap between the knob and the track's edge.
const switchVariants = cva(
  [
    "group peer relative inline-flex shrink-0 items-center rounded-full p-[var(--switch-inset)]",
    "h-[var(--switch-h)] w-[var(--switch-w)] bg-[color:var(--switch-off)] shadow-[inset_0_0_0_1px_var(--border-transparent)]",
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
    // On a coarse pointer the hit area is --hit-area-coarse (48), as on the Button (DS-A11Y-001).
    "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]",
    "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
    "data-[state=checked]:not-disabled:bg-[color:var(--switch-on)]",
    // Off and enabled: a 1px --border-interactive inside edge, so the track's boundary meets 3:1 on the page
    // (WCAG 1.4.11). The off fill alone is about 1.1:1 on white.
    "data-[state=unchecked]:not-disabled:shadow-[inset_0_0_0_1px_var(--border-interactive)]",
    "data-[state=unchecked]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_1px_var(--border-state-hover)] data-[state=unchecked]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_1px_var(--border-state-active)]",
    "data-[state=checked]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_999px_var(--bg-hover)] data-[state=checked]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_999px_var(--bg-pressed)]",
    "data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:shadow-[inset_0_0_0_1px_var(--border-negative)]",
    // On, with an error: the ring is outside the track. It gives way to the focus ring, which takes the same place.
    "data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:pointer-events-none data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:absolute data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:inset-[calc(-1*(var(--focus-ring-offset)+var(--focus-ring-width)))] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:rounded-full data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:border-[length:var(--focus-ring-width)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:border-[color:var(--border-negative)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:content-['']",
    "disabled:cursor-not-allowed disabled:bg-[color:var(--switch-disabled)] disabled:shadow-[inset_0_0_0_1px_var(--border-state-disabled)]",
  ],
  {
    variants: {
      size: {
        default: "[--switch-h:var(--size-24)] [--switch-w:var(--size-40)] [--switch-inset:3px]",
        compact: "[--switch-h:var(--size-20)] [--switch-w:var(--size-32)] [--switch-inset:3px]",
        native: "[--switch-h:var(--size-32)] [--switch-w:calc(var(--size-48)+var(--space-4))] [--switch-inset:2px]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

// Input types that block implicit submission when a form has no submit button (HTML, "implicit submission").
const BLOCKS_IMPLICIT_SUBMIT = new Set(["text", "search", "url", "tel", "email", "password", "date", "month", "week", "time", "datetime-local", "number"])

// Submits a form the way pressing Enter in one of its fields does. The Radix Switch is a type="button" element, and its
// `form` prop goes to the hidden checkbox Radix adds, so a form named by id is looked up here.
function submitImplicitly(control: HTMLButtonElement, formId?: string) {
  const named = formId ? control.ownerDocument.getElementById(formId) : null
  const form = named instanceof HTMLFormElement ? named : control.form
  if (!form) return
  const fields = Array.from(form.elements)
  const submitter = fields.find(
    (el): el is HTMLButtonElement | HTMLInputElement =>
      (el instanceof HTMLButtonElement && el.type === "submit") ||
      (el instanceof HTMLInputElement && (el.type === "submit" || el.type === "image"))
  )
  if (submitter) {
    // :disabled also covers a button inside a disabled <fieldset>, which its own disabled property does not.
    if (!submitter.matches(":disabled")) submitter.click()
    return
  }
  if (fields.filter((el) => el instanceof HTMLInputElement && BLOCKS_IMPLICIT_SUBMIT.has(el.type)).length > 1) return
  form.requestSubmit()
}

function Switch({
  className,
  size = "default",
  showIO = false,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & VariantProps<typeof switchVariants> & { showIO?: boolean }) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(switchVariants({ size }), className)}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.key !== "Enter" || event.nativeEvent.isComposing) return
        // Stopping Enter's default stops the click a button gets from it, so the Switch does not toggle.
        event.preventDefault()
        if (!event.repeat) submitImplicitly(event.currentTarget, props.form)
      }}
    >
      {showIO && size !== "compact" && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 flex items-center justify-center text-[length:10px] font-medium start-[var(--switch-inset)] w-[calc(var(--switch-w)-var(--switch-h))] text-[color:var(--switch-oncolor)] group-data-[state=unchecked]:start-auto group-data-[state=unchecked]:end-[var(--switch-inset)] group-data-[state=unchecked]:text-[color:var(--icon-state-resting)] group-disabled:text-[color:var(--icon-state-disabled)]">
          <span className="group-data-[state=unchecked]:hidden">I</span>
          <span className="hidden group-data-[state=unchecked]:inline">O</span>
        </span>
      )}
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none block size-[calc(var(--switch-h)-2*var(--switch-inset))] rounded-full",
          "bg-[color:var(--icon-state-resting)] group-data-[state=checked]:bg-[color:var(--switch-oncolor)] shadow-[var(--shadow-small)]",
          "translate-x-0 data-[state=checked]:translate-x-[calc(var(--switch-w)-var(--switch-h))] rtl:data-[state=checked]:translate-x-[calc(var(--switch-h)-var(--switch-w))]",
          "transition-[translate] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none",
          "group-disabled:bg-[color:var(--icon-state-disabled)] group-data-[state=checked]:group-disabled:bg-[color:var(--icon-state-disabled)] group-disabled:shadow-none"
        )}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch, switchVariants }
