// Vois Tabs. Replaces shadcn/ui's components/ui/tabs.tsx (Radix Tabs) with the same parts, plus "variant"
// and "size" on TabsList.
//
// Choose the style on TabsList. Pill and underline come from the Figma Selectors page:
//   pill (default), the Figma Tab set: --shape-pill capsules (vois-tokens DS-SHAPE-002). Resting --tab-resting with a
//     --border-interactive border, hover --tab-hover with --border-state-hover, active --tab-selected with
//     --text-auxiliary text, disabled --tab-disabled with --text-state-disabled. size "default" is 28
//     tall (1px border, 14/20), size "lg" is 40 tall (2px border, 16/24).
//   underline, the Figma Tab Nav set: 48 tall, with a 32 tall label box inside. Text is --text-subtle
//     at rest and --text-primary on hover or when active. The bottom edge is 2px --border-accent when
//     active, 1px --border-state-hover on hover, 1px --border-state-disabled when disabled. The edge is
//     an inset shadow, so the height never changes.
//   attached joins a horizontal selected tab to its panel with scaled base curves (DS-SHAPE-009).
// Focus is a 2px --border-state-focus ring: around the pill, 2px out, or around the underline label box.
//
// Use Tabs for a few content areas the user moves between freely (vois-components JOB-SWITCH-VIEWS), all visible
// at once. For more than 5 or 6, use a Select. Tabs are always mutually exclusive.
//
// Which state wins: disabled, then active, then hover, then resting. data-* variants are written after
// hover and disabled, so active is guarded with not-disabled.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root data-slot="tabs" className={cn(
    "flex flex-col gap-[var(--space-v-between-text)]",
    "has-[>[data-variant=attached]]:gap-0 has-[>[data-variant=attached]]:[--attached-tab-fill:var(--bg-surface)] has-[>[data-variant=attached]]:[--attached-tab-edge:var(--border-pretty)]",
    className,
  )} {...props} />
}

const tabsListVariants = cva("group/tabs-list flex items-center", {
  variants: {
    variant: {
      pill: "flex-wrap gap-[var(--space-h-between-chips)]",
      underline: "gap-0",
      attached: [
        "isolate z-10 -mb-px gap-[var(--attached-tab-radius)]",
        "[--shape-attached-tab-base:var(--shape-rounded)] [--attached-tab-height:var(--size-36)] data-[size=lg]:[--attached-tab-height:var(--size-48)]",
        "[--attached-tab-radius:min(var(--attached-tab-height),calc(var(--shape-attached-tab-base)*var(--attached-tab-height)/var(--size-36)))]",
      ],
    },
    size: { default: "", lg: "" },
  },
  defaultVariants: { variant: "pill", size: "default" },
})

function TabsList({
  className,
  variant = "pill",
  size = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return <TabsPrimitive.List data-slot="tabs-list" data-variant={variant} data-size={size} className={cn(tabsListVariants({ variant, size }), className)} {...props} />
}

// Each class is scoped to the list's variant (and size), so one trigger works in all styles. The
// prefixes are written out in full because Tailwind finds classes only as literal text.

// One square per side. The transparent quarter-circle meets the tab edge at
// the top and the panel edge at the bottom. The square overlaps the 1 px
// trigger border so its fill covers the straight stroke below the join.
// Logical positioning mirrors in RTL.
const attachedCurve = "pointer-events-none absolute bottom-0 size-[var(--attached-curve-radius)] [--attached-curve-radius:calc(var(--attached-tab-radius)_+_1px)] [background:radial-gradient(circle_at_var(--curve-x)_0,transparent_var(--attached-tab-radius),var(--attached-tab-edge)_var(--attached-tab-radius)_var(--attached-curve-radius),var(--attached-tab-fill)_var(--attached-curve-radius))] forced-colors:forced-color-adjust-none forced-colors:[--attached-tab-edge:CanvasText] forced-colors:[--attached-tab-fill:Canvas]"

const tabsTriggerClasses = [
  "group/tab relative inline-flex box-border appearance-none border-0 border-solid bg-transparent p-0 [font-family:inherit] shrink-0 cursor-pointer items-center justify-center whitespace-nowrap select-none [font-weight:var(--font-weight-semi-bold)]",
  "text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]",
  "transition-[color,background-color,border-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[color,background-color,border-color]",
  "disabled:cursor-not-allowed",
  // pill
  "group-data-[variant=pill]/tabs-list:h-[var(--size-28)] group-data-[variant=pill]/tabs-list:gap-[var(--space-4)] group-data-[variant=pill]/tabs-list:rounded-[var(--shape-pill)] group-data-[variant=pill]/tabs-list:border group-data-[variant=pill]/tabs-list:px-[var(--space-padding-small)]",
  "group-data-[variant=pill]/tabs-list:border-[color:var(--border-interactive)] group-data-[variant=pill]/tabs-list:bg-[color:var(--tab-resting)] group-data-[variant=pill]/tabs-list:text-[color:var(--text-primary)]",
  "group-data-[variant=pill]/tabs-list:hover:border-[color:var(--border-state-hover)] group-data-[variant=pill]/tabs-list:hover:bg-[color:var(--tab-hover)]",
  "group-data-[variant=pill]/tabs-list:data-[state=active]:not-disabled:border-transparent group-data-[variant=pill]/tabs-list:data-[state=active]:not-disabled:bg-[color:var(--tab-selected)] group-data-[variant=pill]/tabs-list:data-[state=active]:not-disabled:text-[color:var(--text-auxiliary)]",
  "group-data-[variant=pill]/tabs-list:disabled:border-transparent group-data-[variant=pill]/tabs-list:disabled:bg-[color:var(--tab-disabled)] group-data-[variant=pill]/tabs-list:disabled:text-[color:var(--text-state-disabled)]",
  "group-data-[variant=pill]/tabs-list:focus-visible:outline-2 group-data-[variant=pill]/tabs-list:focus-visible:outline-offset-2 group-data-[variant=pill]/tabs-list:focus-visible:outline-[color:var(--border-state-focus)]",
  "group-data-[variant=pill]/tabs-list:group-data-[size=lg]/tabs-list:h-[var(--size-40)] group-data-[variant=pill]/tabs-list:group-data-[size=lg]/tabs-list:border-2 group-data-[variant=pill]/tabs-list:group-data-[size=lg]/tabs-list:px-[var(--space-padding-medium)] group-data-[variant=pill]/tabs-list:group-data-[size=lg]/tabs-list:text-[length:var(--font-size-small)] group-data-[variant=pill]/tabs-list:group-data-[size=lg]/tabs-list:leading-[var(--line-height-small)]",
  // attached
  "group-data-[variant=attached]/tabs-list:h-[var(--attached-tab-height)] group-data-[variant=attached]/tabs-list:min-w-[calc(var(--attached-tab-radius)*2)] group-data-[variant=attached]/tabs-list:flex-auto group-data-[variant=attached]/tabs-list:shrink group-data-[variant=attached]/tabs-list:rounded-t-[var(--attached-tab-radius)] group-data-[variant=attached]/tabs-list:border group-data-[variant=attached]/tabs-list:border-b-0 group-data-[variant=attached]/tabs-list:border-transparent group-data-[variant=attached]/tabs-list:px-[var(--space-4)] group-data-[variant=attached]/tabs-list:transition-none",
  "group-data-[variant=attached]/tabs-list:text-[color:var(--text-subtle)] group-data-[variant=attached]/tabs-list:hover:text-[color:var(--text-primary)] group-data-[variant=attached]/tabs-list:disabled:text-[color:var(--text-state-disabled)]",
  "group-data-[variant=attached]/tabs-list:aria-selected:border-[color:var(--attached-tab-edge)] group-data-[variant=attached]/tabs-list:aria-selected:bg-[color:var(--attached-tab-fill)] group-data-[variant=attached]/tabs-list:aria-selected:not-disabled:text-[color:var(--text-primary)] group-data-[variant=attached]/tabs-list:aria-selected:font-bold",
  // Draw the inset ring independently of the tab's square bottom corners.
  "group-data-[variant=attached]/tabs-list:focus-visible:outline-none",
  "group-data-[variant=attached]/tabs-list:focus-visible:after:pointer-events-none group-data-[variant=attached]/tabs-list:focus-visible:after:absolute group-data-[variant=attached]/tabs-list:focus-visible:after:inset-[calc(var(--focus-ring-offset)_-_1px)] group-data-[variant=attached]/tabs-list:focus-visible:after:bottom-[var(--focus-ring-offset)]",
  "group-data-[variant=attached]/tabs-list:focus-visible:after:rounded-[max(0px,calc(var(--attached-tab-radius)_-_var(--focus-ring-offset)))] group-data-[variant=attached]/tabs-list:focus-visible:after:border-[length:var(--focus-ring-width)] group-data-[variant=attached]/tabs-list:focus-visible:after:border-solid group-data-[variant=attached]/tabs-list:focus-visible:after:border-[color:var(--border-state-focus)]",
  "forced-colors:group-data-[variant=attached]/tabs-list:focus-visible:after:forced-color-adjust-none forced-colors:group-data-[variant=attached]/tabs-list:focus-visible:after:border-[Highlight]",
  "group-data-[variant=attached]/tabs-list:aria-selected:not-first:[&>span[data-curve=start]]:block group-data-[variant=attached]/tabs-list:aria-selected:not-last:[&>span[data-curve=end]]:block",
  // underline
  "group-data-[variant=underline]/tabs-list:h-[var(--size-48)] group-data-[variant=underline]/tabs-list:p-[var(--space-padding-x-small)] group-data-[variant=underline]/tabs-list:text-[color:var(--text-subtle)] group-data-[variant=underline]/tabs-list:outline-none",
  "group-data-[variant=underline]/tabs-list:hover:text-[color:var(--text-primary)] group-data-[variant=underline]/tabs-list:hover:shadow-[inset_0_-1px_0_0_var(--border-state-hover)]",
  "group-data-[variant=underline]/tabs-list:data-[state=active]:not-disabled:text-[color:var(--text-primary)] group-data-[variant=underline]/tabs-list:data-[state=active]:not-disabled:shadow-[inset_0_-2px_0_0_var(--border-accent)]",
  "group-data-[variant=underline]/tabs-list:disabled:text-[color:var(--text-state-disabled)] group-data-[variant=underline]/tabs-list:disabled:shadow-[inset_0_-1px_0_0_var(--border-state-disabled)]",
]

// The label box: plain in a pill, the 32 tall focus target in the underline style.
const tabsLabelClasses = [
  "inline-flex items-center gap-[var(--space-padding-x-small)]",
  "group-data-[variant=attached]/tabs-list:min-w-0 group-data-[variant=attached]/tabs-list:overflow-hidden",
  "group-data-[variant=underline]/tabs-list:h-[var(--size-32)] group-data-[variant=underline]/tabs-list:rounded-[var(--radius-selectors)] group-data-[variant=underline]/tabs-list:px-[var(--space-padding-small)]",
  "group-data-[variant=underline]/tabs-list:group-focus-visible/tab:outline-2 group-data-[variant=underline]/tabs-list:group-focus-visible/tab:outline-offset-0 group-data-[variant=underline]/tabs-list:group-focus-visible/tab:outline-[color:var(--border-state-focus)]",
]

function TabsTrigger({ className, children, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger data-slot="tabs-trigger" className={cn(tabsTriggerClasses, className)} {...props}>
      <span data-slot="tabs-trigger-label" className={cn(tabsLabelClasses)}>
        {children}
      </span>
      <span aria-hidden="true" data-curve="start" className={cn(attachedCurve, "hidden end-full [--curve-x:0%] rtl:[--curve-x:100%]")} />
      <span aria-hidden="true" data-curve="end" className={cn(attachedCurve, "hidden start-full [--curve-x:100%] rtl:[--curve-x:0%]")} />
    </TabsPrimitive.Trigger>
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        // A forceMount panel keeps its state while inactive, so it is hidden here; Radix drops the hidden attribute
        // from it (BHV-TABS-007).
        "flex-1 [&[hidden]]:hidden data-[state=inactive]:hidden rounded-[var(--radius-selectors)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
        "[[data-variant=attached]~&]:rounded-[var(--shape-rounded)] [[data-variant=attached]~&]:border [[data-variant=attached]~&]:border-solid [[data-variant=attached]~&]:border-[color:var(--attached-tab-edge)] [[data-variant=attached]~&]:bg-[color:var(--attached-tab-fill)] [[data-variant=attached]~&]:p-[var(--space-padding-medium)]",
        "[[data-variant=attached]:has(>[aria-selected=true]:first-child)~&]:rounded-ss-none [[data-variant=attached]:has(>[aria-selected=true]:last-child)~&]:rounded-se-none",
        className,
      )}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
