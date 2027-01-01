// Vois RadioGroup. Replaces shadcn/ui's components/ui/radio-group.tsx (Radix RadioGroup) with the same
// parts, plus `variant` and `size` on the item.
//
// From the Figma Radio set (Selectors page): a 22 circle. Unselected is a 3px --control-border ring
// (3:1 or more on the page, WCAG 1.4.11). Selected is a --control-on disc with a 6px hole, drawn as the
// same ring grown to 8px (6px compact), so the change is one animated value. `variant="aux"` is the Figma Aux set
// (--control-aux), for a radio on a strong color. Disabled is --control-disabled. Focus is a 2px
// --border-state-focus ring 2px outside the circle, as in Figma's 32 frame. The hit area is at least
// --hit-area-min, and --hit-area-coarse (48) on a coarse pointer (DS-A11Y-001).
//
// Error (aria-invalid on the item): an unselected radio's own ring turns --border-negative. A selected one gets a 2px
// --border-negative ring 2px outside the circle, because red beside the blue disc hardly shows. The aux
// set keeps it inside, as the Checkbox does. Error or focus, never
// both: with keyboard focus the red goes away, and comes back when focus leaves.
//
// Use a radio group for one choice among a few options in a form (vois-components
// JOB-BINARY-PREFERENCE), and instead of buttons given the radio role by hand (LOOKALIKE-003). Radix gives
// arrow-key movement and one tab stop for the group.
//
// Which state wins: disabled, then focus, then error, then checked, then resting. The disabled rules are disabled: and
// data-[state=checked]:disabled:, which are more specific than the checked ring, so they win.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-[var(--space-v-between-items)]", className)} {...props} />
}

const radioGroupItemVariants = cva(
  [
    "relative aspect-square shrink-0 rounded-[var(--shape-circle)] bg-transparent",
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-[var(--shape-circle)] after:content-['']",
    // On a coarse pointer the hit area is --hit-area-coarse (48), as on the Button (DS-A11Y-001).
    "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]",
    "transition-[box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)]",
    "disabled:cursor-not-allowed disabled:shadow-[inset_0_0_0_3px_var(--control-disabled)] data-[state=checked]:disabled:shadow-[inset_0_0_0_var(--radio-selected-width)_var(--control-disabled)]",
    "data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:shadow-[inset_0_0_0_3px_var(--border-negative)]",
    // The error ring on a chosen radio. It gives way to the focus ring, which takes the same place.
    "data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:pointer-events-none data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:absolute data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:inset-[var(--radio-error-inset)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:rounded-[var(--shape-circle)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:border-[length:var(--focus-ring-width)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:border-[color:var(--border-negative)] data-[state=checked]:aria-invalid:not-disabled:not-focus-visible:before:content-['']",
  ],
  {
    variants: {
      size: { default: "size-[22px] [--radio-selected-width:8px]", compact: "size-[18px] [--radio-selected-width:6px]" },
      variant: {
        default: "[--radio-error-inset:calc(-1*(var(--focus-ring-offset)+var(--focus-ring-width)))] shadow-[inset_0_0_0_3px_var(--border-interactive)] data-[state=checked]:shadow-[inset_0_0_0_var(--radio-selected-width)_var(--control-on)] data-[state=unchecked]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_3px_var(--border-state-hover)] data-[state=unchecked]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_3px_var(--border-state-active)] data-[state=checked]:not-disabled:hover:bg-[color:var(--bg-hover)] data-[state=checked]:not-disabled:active:bg-[color:var(--bg-pressed)]",
        aux: "[--radio-error-inset:0px] shadow-[inset_0_0_0_3px_var(--control-aux)] data-[state=checked]:shadow-[inset_0_0_0_var(--radio-selected-width)_var(--control-aux)]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

function RadioGroupItem({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & VariantProps<typeof radioGroupItemVariants>) {
  // No indicator element: the checked state is the ring's width on the item itself.
  return <RadioGroupPrimitive.Item data-slot="radio-group-item" data-variant={variant} data-size={size} className={cn(radioGroupItemVariants({ variant, size }), className)} {...props} />
}

export { RadioGroup, RadioGroupItem, radioGroupItemVariants }
