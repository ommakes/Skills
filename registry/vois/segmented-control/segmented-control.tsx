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
//     1px --border-default edge (subtle is explicit and requires review), --shadow-base (Figma's Elevation/Base style), label --text-on-light.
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
// Motion (vois-components motion-morphs.md, Directional transition). When a pointer press moves the choice, the chosen
// fill slides from the old item to the new one over --motion-duration-fast with --motion-ease-standard, the timing the
// spec gives a segmented control. A choice made with the keyboard (Space or Enter) swaps at once (DS-ANIMATION-003), and
// so does a value the app sets itself, because nobody pressed anything. Under reduced motion nothing slides: the fill
// fades to the new item as before (DS-ANIMATION-004). The slide is a separate fill (data-slot segmented-control-thumb)
// that moves with transform only; while it runs, the new item's own fill is hidden so there is one fill, not two. A
// press during a slide starts the next slide from where the fill is (DS-MOTION-006). The labels never move.
import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

type SegmentedControlProps = Omit<
  React.ComponentProps<typeof ToggleGroupPrimitive.Root>,
  "type" | "value" | "defaultValue" | "onValueChange"
> & {
  size?: "compact" | "default" | "large"
  /** Subtle requires verified alternative selected-state identification. Strong uses Border-Aux on tinted surfaces. */
  treatment?: "defined" | "subtle" | "strong"
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

type Box = { left: number; top: number; width: number; height: number }
// start: the thumb sits on the old item with no transition. run: it moves to the new item. settle: it has arrived and
// stays one more frame while the new item's own fill comes back with no fade, so there is never a frame with no fill.
type Slide = { target: string; to: Box; dx: number; sx: number; phase: "start" | "run" | "settle" }

// The longest a slide may last, read from the thumb's own transition (the motion token), so a transitionend that never
// comes (a hidden tab, a removed node) cannot leave the chosen item without its fill.
function transitionMs(el: Element): number {
  const s = getComputedStyle(el)
  const durations = s.transitionDuration.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
  const delays = s.transitionDelay.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
  return Math.max(0, ...durations.map((d, i) => (Number.isFinite(d) ? d : 0) + (Number.isFinite(delays[i]) ? delays[i] : 0)))
}

const reducedMotion = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

// The box of an element relative to the root, from what is on screen now (a running slide's transform included).
function boxIn(root: HTMLElement, el: Element): Box {
  const r = root.getBoundingClientRect()
  const b = el.getBoundingClientRect()
  return { left: b.left - r.left - root.clientLeft, top: b.top - r.top - root.clientTop, width: b.width, height: b.height }
}

function SegmentedControl({
  className,
  children,
  size = "default",
  treatment = "defined",
  value: valueProp,
  defaultValue,
  onValueChange,
  onPointerDown,
  onKeyDown,
  ref,
  ...props
}: SegmentedControlProps) {
  const items = React.Children.toArray(children).filter(React.isValidElement)
  const first = items.find((item) => item.type === SegmentedControlItem && !(item.props as { disabled?: boolean }).disabled)
  const firstValue = first ? (first.props as { value?: string }).value : undefined
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? firstValue ?? "")
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : uncontrolled
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  // The control keeps its own ref to the root, and still hands the element to a ref the caller passes.
  const setRoot = React.useCallback(
    (el: HTMLDivElement | null) => {
      rootRef.current = el
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = el
    },
    [ref]
  )
  const thumbRef = React.useRef<HTMLSpanElement>(null)
  // What caused the next change: a press from a pointer slides, a key does not (DS-ANIMATION-003). Read once per change.
  const sourceRef = React.useRef<"pointer" | "keyboard" | null>(null)
  const [slide, setSlide] = React.useState<Slide | null>(null)

  const startSlide = React.useCallback((next: string) => {
    const root = rootRef.current
    const source = sourceRef.current
    sourceRef.current = null
    if (!root || source !== "pointer" || reducedMotion()) return setSlide(null)
    const indicatorOf = (v: string) =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-slot=segmented-control-item]"))
        .find((item) => item.dataset.value === v)
        ?.querySelector("[data-slot=segmented-control-indicator]")
    // Start from the fill on screen: the running slide if there is one, else the chosen item's own fill.
    const fromEl =
      (thumbRef.current && thumbRef.current.isConnected ? thumbRef.current : null) ??
      root.querySelector("[data-slot=segmented-control-item][data-state=on] [data-slot=segmented-control-indicator]")
    const toEl = indicatorOf(next)
    if (!fromEl || !toEl) return setSlide(null)
    const from = boxIn(root, fromEl)
    const to = boxIn(root, toEl)
    if (!to.width || !from.width) return setSlide(null)
    setSlide({ target: next, to, dx: from.left - to.left, sx: from.width / to.width, phase: "start" })
  }, [])

  // Place the fill on the old item with no transition, make the browser take that as the start (the forced layout
  // read), then let it run to the new one on the next frame.
  React.useLayoutEffect(() => {
    if (slide?.phase !== "start") return
    void thumbRef.current?.getBoundingClientRect()
    const frame = requestAnimationFrame(() => setSlide((s) => (s === slide ? { ...s, phase: "run" } : s)))
    return () => cancelAnimationFrame(frame)
  }, [slide])

  // Once it runs, settle it after its own duration at the latest, in case transitionend never fires. A zero duration
  // settles it at once.
  React.useEffect(() => {
    if (slide?.phase !== "run" || !thumbRef.current) return
    const timer = window.setTimeout(() => setSlide((s) => (s === slide ? { ...s, phase: "settle" } : s)), transitionMs(thumbRef.current) * 2)
    return () => window.clearTimeout(timer)
  }, [slide])

  // Settled: the new item's fill is back (with no fade), so the thumb can go on the next frame.
  React.useEffect(() => {
    if (slide?.phase !== "settle") return
    const frame = requestAnimationFrame(() => setSlide((s) => (s === slide ? null : s)))
    return () => cancelAnimationFrame(frame)
  }, [slide])

  const handleValueChange = React.useCallback(
    (next: string) => {
      // Radix sends "" when the chosen item is pressed again. Ignore it: a segmented control always
      // keeps a choice once one is made.
      if (!next) return
      startSlide(next)
      if (!controlled) setUncontrolled(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange, startSlide]
  )

  // A value the app sets itself never slides. If the chosen value is not where the thumb is heading (the app set
  // another one, or a controlled parent kept the old one), drop the slide so the fill is on the chosen item.
  React.useEffect(() => {
    if (slide && slide.target !== value) setSlide(null)
  }, [slide, value])

  return (
    <ToggleGroupPrimitive.Root
      ref={setRoot}
      data-slot="segmented-control"
      data-size={size}
      data-treatment={treatment}
      data-segment-count={items.length}
      data-slide={slide ? "" : undefined}
      data-sliding={slide && slide.phase !== "settle" ? "" : undefined}
      type="single"
      value={value}
      onValueChange={handleValueChange}
      onPointerDown={(event) => {
        sourceRef.current = "pointer"
        onPointerDown?.(event)
      }}
      onKeyDown={(event) => {
        sourceRef.current = "keyboard"
        onKeyDown?.(event)
      }}
      className={cn(
        "group/segments relative isolate inline-grid grid-flow-col auto-cols-fr h-[var(--segment-height)] w-fit items-stretch rounded-[var(--segment-radius)] bg-[color:var(--segment-inactive)]",
        "[--segment-edge:var(--border-default)] data-[treatment=subtle]:[--segment-edge:var(--border-subtle)] data-[treatment=strong]:[--segment-edge:var(--border-aux)] contrast-more:[--segment-edge:var(--border-aux)] contrast-more:data-[treatment=subtle]:[--segment-edge:var(--border-aux)]",
        size === "compact" ? "[--segment-height:var(--size-28)] [--segment-inset:3px] [--segment-radius:8px] [--segment-font:var(--font-size-tiny)] [--segment-line:var(--line-height-tiny)]" :
          size === "large" ? "[--segment-height:var(--size-48)] [--segment-inset:var(--space-4)] [--segment-radius:12px] [--segment-font:var(--font-size-small)] [--segment-line:var(--line-height-small)]" :
          "[--segment-height:var(--size-36)] [--segment-inset:3px] [--segment-radius:8px] [--segment-font:var(--font-size-xsmall)] [--segment-line:var(--line-height-xsmall)]",
        className
      )}
      {...props}
    >
      {slide ? (
        <span
          ref={thumbRef}
          aria-hidden="true"
          data-slot="segmented-control-thumb"
          className={cn(thumbClasses)}
          style={{
            left: slide.to.left,
            top: slide.to.top,
            width: slide.to.width,
            height: slide.to.height,
            transform: slide.phase === "start" ? `translateX(${slide.dx}px) scaleX(${slide.sx})` : "none",
            transition: slide.phase === "run" ? undefined : "none",
          }}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget && event.propertyName === "transform")
              setSlide((s) => (s && s.phase === "run" ? { ...s, phase: "settle" } : s))
          }}
          onTransitionCancel={(event) => {
            // A new press restarts the thumb with no transition, which cancels the old run. That cancel belongs to the
            // slide that was replaced, so only a cancel while the current slide runs ends it.
            if (event.target === event.currentTarget && event.propertyName === "transform" && slide.phase === "run")
              setSlide((s) => (s && s.phase === "run" ? { ...s, phase: "settle" } : s))
          }}
        />
      ) : null}
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

const toggleGroupItemClasses = [
  "group/segment relative inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center px-[var(--segment-inset)] whitespace-nowrap select-none",
  "first:rounded-l-[var(--segment-radius)] last:rounded-r-[var(--segment-radius)]",
  "text-[length:var(--segment-font)] leading-[var(--segment-line)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-state-resting)]",
  "after:absolute after:top-1/2 after:left-0 after:h-full after:min-h-[var(--hit-area-min)] after:w-full after:-translate-y-1/2 after:content-['']",
  // On a coarse pointer the items are --hit-area-coarse (48) tall to the pointer, as on the Button (DS-A11Y-001).
  "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]",
  "transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
  // Inactive focus: the ring sits inside the cell. On the chosen item the ring moves to the indicator.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--segment-focus-ring)] focus-visible:bg-[color:var(--segment-focus-inactive)]",
  "data-[state=on]:not-disabled:text-[color:var(--text-on-light)] data-[state=on]:not-disabled:[font-weight:var(--font-weight-semi-bold)] data-[state=on]:focus-visible:outline-transparent",
  "hover:not-disabled:not-focus-visible:bg-[color:var(--bg-hover)] active:not-disabled:not-focus-visible:bg-[color:var(--bg-pressed)] aria-invalid:not-disabled:outline-2 aria-invalid:not-disabled:outline-[color:var(--border-negative)]",
  "disabled:cursor-not-allowed disabled:bg-[color:var(--segment-disabled)] disabled:text-[color:var(--text-state-disabled)]",
]

const toggleGroupIndicatorClasses = [
  "inline-flex h-[calc(var(--segment-height)-2*var(--segment-inset))] w-full items-center justify-center gap-[var(--space-8)] rounded-[calc(var(--segment-radius)-var(--segment-inset))] px-[var(--space-12)]",
  "transition-[background-color,box-shadow] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[background-color]",
  "group-data-[state=on]/segment:group-enabled/segment:bg-[color:var(--segment-active)] group-data-[state=on]/segment:group-enabled/segment:shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-enabled/segment:group-focus-visible/segment:shadow-[inset_0_0_0_2px_var(--segment-focus-ring),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-disabled/segment:shadow-[inset_0_0_0_1px_var(--border-state-disabled)]",
  "forced-colors:group-data-[state=on]/segment:outline-2 forced-colors:group-data-[state=on]/segment:outline-[Highlight]",
  // While the thumb slides it is the one fill on screen: the items' own fills hide, and through the settle frame they
  // change without a fade, so the new fill is simply there when the thumb goes.
  "group-data-[sliding]/segments:bg-transparent! group-data-[sliding]/segments:shadow-none! group-data-[slide]/segments:transition-none!",
]

// The fill that slides: the chosen look (fill, 1px edge, Base shadow) on its own layer under the labels. It moves with
// transform only, origin at its left edge, over --motion-duration-fast. Nothing else animates on it.
const thumbClasses = [
  "pointer-events-none absolute z-[-1] origin-left rounded-[calc(var(--segment-radius)-var(--segment-inset))] bg-[color:var(--segment-active)] shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
  "transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] will-change-transform motion-reduce:transition-none",
  "forced-colors:hidden",
]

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
