"use client"

// Vois Segmented Control. SegmentedControl and SegmentedControlItem, built on Radix ToggleGroup (shadcn/ui's
// ToggleGroup parts) and fixed to one choice: there is no `type` prop, the group is always type="single".
// The names are the ones the vois-components jobs use. This file does not export ToggleGroup or
// ToggleGroupItem: those names belong to vois-toggle-group (joined outline buttons, one or many on).
//
// From the Figma Segments set (Selectors page):
//   Track: 28/36/48 tall, --segment-inactive aliases --bg-recessed-strong. Outer corners --shape-subtle (Figma binds
//     --radius-buttons-and-controls, 6px; the set is not a capsule).
//   Inactive: label --text-state-resting, 16/24 medium.
//   Active: a white indicator inset 3/3/4px, --segment-active fill,
//     1px --border-subtle edge, --shadow-base (Figma's Elevation/Base style), label --text-on-light. Figma's edge is
//     --border-interactive, which read too strong at rest (FIGMA-TODO.md). In light the soft edge is under 3:1, so where the
//     choice must be easy to see on its own, pass treatment="defined". More contrast switches to --border-aux by itself.
//   Active focus: the indicator edge becomes 2px --segment-focus-ring.
//   Inactive focus: the cell fills with --segment-focus-inactive and gets a 2px --segment-focus-ring ring
//     inside it.
//   Disabled: the cell fills with --segment-disabled, label --text-state-disabled.
// Every item uses the active layout (shared inset and label padding), so the control does not change
// width when the choice moves. Items are at least --hit-area-min tall to the pointer, and
// --hit-area-coarse (48) on a coarse pointer (DS-A11Y-001).
//
// Keyboard: one tab stop for the group, arrow keys move between items (Radix roving focus), Space or
// Enter chooses. Once a value is chosen it cannot be cleared: pressing the chosen item again does
// nothing, because Radix single ToggleGroup would otherwise send "" and leave no selection.
//
// Use it for 2 to 4 short, mutually exclusive views or modes shown side by side (vois-components JOB-SWITCH-VIEWS,
// and the ToggleGroup answer to LOOKALIKE-003). For a choice inside a form, use RadioGroup. For panels
// of content, use Tabs.
//
// Which state wins: disabled, then focus, then active, then inactive. Figma has no disabled active
// state: a disabled chosen item drops the white indicator and keeps a 1px --border-state-disabled edge,
// so the choice stays visible. The active rules are guarded with not-disabled.
//
// Motion: the columns are equal, so one thumb behind the items is placed with CSS alone (column width times
// the chosen index). A pointer press slides it and fades the label colors. Keyboard, programmatic changes and
// reduced motion swap in place. If the chosen item cannot be found among the direct children (an item wrapped
// in a tooltip, say), there is no thumb and the chosen item paints its own fill.
import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { useControllable } from "@/lib/control-logic"
import { cn } from "@/lib/utils"

type SegmentedControlProps = Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive.Root>,
  "type" | "value" | "defaultValue" | "onValueChange"
> & {
  size?: "compact" | "default" | "large"
  /** The chosen item's edge. subtle (the default) is --border-subtle, defined is --border-interactive (3:1), strong is --border-aux, for tinted surfaces. */
  treatment?: "defined" | "subtle" | "strong"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

function SegmentedControl({
  className,
  children,
  size = "default",
  treatment = "subtle",
  value: valueProp,
  defaultValue,
  onValueChange,
  onClickCapture,
  onKeyDown,
  ...props
}: SegmentedControlProps) {
  const items = React.Children.toArray(children).filter(React.isValidElement)
  // Read the props, not item.type: from a server page the type is a client reference, so it never equals the component.
  const first = items.find((item) => {
    const { value, disabled } = item.props as { value?: unknown; disabled?: boolean }
    return typeof value === "string" && !disabled
  })
  const firstValue = first ? (first.props as { value: string }).value : undefined
  const [value, setValue] = useControllable(valueProp, defaultValue ?? firstValue ?? "", onValueChange)
  // The value a pointer chose. Only that change slides (DS-ANIMATION-003).
  const [slideTo, setSlideTo] = React.useState<string | null>(null)
  const pointer = React.useRef(false)
  const index = items.findIndex((item) => (item.props as { value?: string }).value === value)
  const thumb = index >= 0 && !props.disabled && !(items[index].props as { disabled?: boolean }).disabled

  // Radix sends "" when the chosen item is pressed again. Ignore it: a segmented control always keeps a choice.
  const handleValueChange = (next: string) => {
    if (!next) return
    setSlideTo(pointer.current ? next : null)
    setValue(next)
  }

  return (
    <ToggleGroupPrimitive.Root
      data-slot="segmented-control"
      data-size={size}
      data-treatment={treatment}
      data-segment-count={items.length}
      data-thumb={thumb ? "" : undefined}
      data-slide={thumb && slideTo === value ? "" : undefined}
      type="single"
      value={value}
      onValueChange={handleValueChange}
      onClickCapture={(event) => {
        pointer.current = event.detail > 0
        onClickCapture?.(event)
      }}
      onKeyDown={(event) => {
        pointer.current = false
        setSlideTo(null)
        onKeyDown?.(event)
      }}
      className={cn(
        "group/segments relative isolate inline-grid grid-flow-col auto-cols-fr h-[var(--segment-height)] w-fit items-stretch rounded-[var(--segment-radius)] bg-[color:var(--segment-inactive)]",
        "[--segment-direction:1] [&:dir(rtl)]:[--segment-direction:-1]",
        "[--segment-edge:var(--border-subtle)] data-[treatment=defined]:[--segment-edge:var(--border-interactive)] data-[treatment=strong]:[--segment-edge:var(--border-aux)] contrast-more:[--segment-edge:var(--border-aux)] contrast-more:data-[treatment=defined]:[--segment-edge:var(--border-aux)]",
        size === "compact" ? "[--segment-height:var(--size-28)] [--segment-inset:3px] [--segment-radius:8px] [--segment-font:var(--font-size-tiny)] [--segment-line:var(--line-height-tiny)]" :
          size === "large" ? "[--segment-height:var(--size-48)] [--segment-inset:var(--space-4)] [--segment-radius:12px] [--segment-font:var(--font-size-small)] [--segment-line:var(--line-height-small)]" :
          "[--segment-height:var(--size-36)] [--segment-inset:3px] [--segment-radius:8px] [--segment-font:var(--font-size-xsmall)] [--segment-line:var(--line-height-xsmall)]",
        className
      )}
      {...props}
    >
      {thumb ? (
        <span
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          className={thumbClasses}
          style={{
            width: `calc(100% / ${items.length} - 2 * var(--segment-inset))`,
            transform: `translateX(calc(var(--segment-direction) * ${index} * (100% + 2 * var(--segment-inset))))`,
          }}
        />
      ) : null}
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

const toggleGroupItemClasses = [
  "group/segment relative inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center px-[var(--segment-inset)] whitespace-nowrap select-none",
  "first-of-type:rounded-l-[var(--segment-radius)] last-of-type:rounded-r-[var(--segment-radius)]",
  "text-[length:var(--segment-font)] leading-[var(--segment-line)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-secondary)]",
  "after:absolute after:top-1/2 after:left-0 after:h-full after:min-h-[var(--hit-area-min)] after:w-full after:-translate-y-1/2 after:content-['']",
  // On a coarse pointer the items are --hit-area-coarse (48) tall to the pointer, as on the Button (DS-A11Y-001).
  "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]",
  "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
  "group-data-[slide]/segments:transition-[background-color,color]",
  // Inactive focus: the ring sits inside the cell. On the chosen item the ring moves to the indicator.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--segment-focus-ring)] data-[state=off]:focus-visible:bg-[color:var(--segment-focus-inactive)]",
  "data-[state=on]:not-disabled:text-[color:var(--text-on-light)] data-[state=on]:focus-visible:outline-transparent",
  "data-[state=off]:hover:not-disabled:not-focus-visible:bg-[color:var(--bg-hover)] data-[state=off]:active:not-disabled:not-focus-visible:bg-[color:var(--bg-pressed)] aria-invalid:not-[:disabled,:focus-visible]:outline-2 aria-invalid:not-[:disabled,:focus-visible]:outline-[color:var(--border-negative)]",
  "disabled:cursor-not-allowed disabled:bg-[color:var(--segment-disabled)] disabled:text-[color:var(--text-state-disabled)]",
]

const toggleGroupIndicatorClasses = [
  "inline-flex h-[calc(var(--segment-height)-2*var(--segment-inset))] w-full items-center justify-center gap-[var(--space-8)] rounded-[calc(var(--segment-radius)-var(--segment-inset))] px-[var(--space-12)]",
  // With no thumb, the chosen item paints the fill and edge itself.
  "group-not-data-[thumb]/segments:group-data-[state=on]/segment:group-enabled/segment:bg-[color:var(--segment-active)] group-not-data-[thumb]/segments:group-data-[state=on]/segment:group-enabled/segment:shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-enabled/segment:group-focus-visible/segment:shadow-[inset_0_0_0_2px_var(--segment-focus-ring),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-disabled/segment:shadow-[inset_0_0_0_1px_var(--border-state-disabled)]",
  "forced-colors:group-data-[state=on]/segment:outline-2 forced-colors:group-data-[state=on]/segment:outline-[Highlight]",
]

// The chosen fill, edge and Base shadow. It sits under the items.
const thumbClasses = cn(
  "pointer-events-none absolute start-[var(--segment-inset)] top-[var(--segment-inset)] h-[calc(var(--segment-height)-2*var(--segment-inset))]",
  "rounded-[calc(var(--segment-radius)-var(--segment-inset))] bg-[color:var(--segment-active)] shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
  "transition-none group-data-[slide]/segments:transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-none! forced-colors:hidden"
)

function SegmentedControlItem({ className, children, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-control-item"
      data-value={props.value}
      className={cn(toggleGroupItemClasses, className)}
      {...props}
    >
      <span data-slot="segmented-control-indicator" className={cn(toggleGroupIndicatorClasses)}>
        {children}
      </span>
    </ToggleGroupPrimitive.Item>
  )
}

export { SegmentedControl, SegmentedControlItem }
