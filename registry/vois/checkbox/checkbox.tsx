// Vois Checkbox. Replaces shadcn/ui's components/ui/checkbox.tsx (Radix Checkbox) with the same API,
// plus `variant` and `size`.
//
// From the Figma Checkbox set (Selectors page): a 24 box (--size-24, --radii-4) with a 2px
// --border-interactive inside border (3:1 or more on the page, WCAG 1.4.11). Checked and indeterminate
// fill with --control-on and show the mark in --control-oncolor. Disabled fills with --control-disabled and the mark turns --icon-state-disabled. Focus
// is a 2px --border-state-focus ring 2px outside the box, as in Figma's 32 frame. `variant="aux"` is the
// Figma Aux set (--border-aux, --control-aux, --icon-auxiliary), for a checkbox on a strong color.
// Error (aria-invalid): an empty box's own border turns --border-negative. A checked or indeterminate one gets a 2px
// --border-negative ring 2px outside the box, because red on the blue fill hardly shows. The aux set keeps it inside.
// Error or focus, never both: with keyboard focus the red goes away, and comes back when focus leaves.
// The hit area is at least --hit-area-min, and --hit-area-coarse (48) on a coarse pointer, without changing the
// visible size (DS-A11Y-001).
//
// Size: 24 on its own, as a field in a form. 18 (Figma's Checkbox / Compact) inside another component
// (DS-COMPONENT-010). With no `size` it finds out itself inside a table, a grid, a menu or a list of options. A row,
// card or list item of your own passes size="compact". ChoiceList, ChoiceCard and ChoiceGroup already do. `size` always wins.
//
// Which state wins: disabled, then checked or indeterminate, then resting. data-* variants are written
// after disabled, so the checked fill is guarded with not-disabled.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Checkbox as CheckboxPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const checkboxVariants = cva(
  [
    "group peer relative inline-flex shrink-0 items-center justify-center rounded-[var(--radii-4)] bg-[color:var(--control-off)]",
    // The 2px border is an inset ring, like Figma's inside stroke, so the mark sits in the full 24 box.
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
    // On a coarse pointer the hit area is --hit-area-coarse (48), as on the Button (DS-A11Y-001).
    "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]",
    "transition-[background-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[background-color]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
    "data-[state=checked]:shadow-none data-[state=indeterminate]:shadow-none",
    "data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:shadow-[inset_0_0_0_2px_var(--border-negative)]",
    "disabled:cursor-not-allowed disabled:shadow-none disabled:bg-[color:var(--control-disabled)] disabled:text-[color:var(--icon-state-disabled)]",
  ],
  {
    variants: {
      size: {
        auto: "size-[var(--size-24)] in-[table,[role=table],[role=grid],[role=treegrid],[role=menu],[role=listbox]]:size-[18px]",
        default: "size-[var(--size-24)]",
        compact: "size-[18px]",
      },
      variant: {
        default: [
          "shadow-[inset_0_0_0_2px_var(--border-interactive)] text-[color:var(--control-oncolor)]",
          "data-[state=unchecked]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_2px_var(--border-state-hover)] data-[state=unchecked]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_2px_var(--border-state-active)]",
          "data-[state=checked]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_999px_var(--bg-hover)] data-[state=indeterminate]:not-disabled:not-aria-invalid:hover:shadow-[inset_0_0_0_999px_var(--bg-hover)] data-[state=checked]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_999px_var(--bg-pressed)] data-[state=indeterminate]:not-disabled:not-aria-invalid:active:shadow-[inset_0_0_0_999px_var(--bg-pressed)]",
          "data-[state=checked]:not-disabled:bg-[color:var(--control-on)] data-[state=indeterminate]:not-disabled:bg-[color:var(--control-on)]",
          // The error ring. It gives way to the focus ring, which takes the same place.
          "not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:pointer-events-none not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:absolute not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:inset-[calc(-1*(var(--focus-ring-offset)+var(--focus-ring-width)))] not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:rounded-[var(--radii-8)] not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:border-[length:var(--focus-ring-width)] not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:border-[color:var(--border-negative)] not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:before:content-['']",
        ],
        aux: [
          "shadow-[inset_0_0_0_2px_var(--border-aux)] text-[color:var(--icon-auxiliary)]",
          "data-[state=checked]:not-disabled:bg-[color:var(--control-aux)] data-[state=indeterminate]:not-disabled:bg-[color:var(--control-aux)]",
          "not-data-[state=unchecked]:aria-invalid:not-disabled:not-focus-visible:shadow-[inset_0_0_0_2px_var(--border-negative)]",
        ],
      },
    },
    defaultVariants: { variant: "default", size: "auto" },
  }
)

function Checkbox({
  className,
  variant = "default",
  size = "auto",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & VariantProps<typeof checkboxVariants>) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" data-variant={variant} data-size={size} className={cn(checkboxVariants({ variant, size }), className)} {...props}>
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex size-full items-center justify-center text-current">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-full group-data-[state=indeterminate]:hidden">
          <path d="M19 7 9.5 16.5 5 12" />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="hidden size-full group-data-[state=indeterminate]:block">
          <path d="M6 12h12" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox, checkboxVariants }
