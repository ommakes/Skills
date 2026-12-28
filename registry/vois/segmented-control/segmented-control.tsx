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
// Motion: a pointer press reveals one stationary active-colored copy of the labels and selected fill
// through a moving rounded clip-path. The edge and elevation move with the same geometry.
// Foregrounds never tween independently; identical text metrics make the cut sharp even mid-letter.
// Keyboard, programmatic changes, forced colors and reduced motion swap in place. The decorative
// layer is inert and hidden from assistive technology. Interrupted slides resume from the visible box.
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
type Slide = { target: string; from: Box; to: Box; phase: "start" | "run" }

// Coordinates are relative to the full stationary label layer, not the moving thumb.
function clipFor(box: Box): string {
  return `inset(${box.top}px calc(100% - ${box.left + box.width}px) calc(100% - ${box.top + box.height}px) ${box.left}px round calc(var(--segment-radius) - var(--segment-inset)))`
}

// The longest a slide may last, read from the active layer's own transition (the motion token), so a transitionend that never
// comes (a hidden tab, a removed node) cannot leave the chosen item without its fill.
function transitionMs(el: Element): number {
  const s = getComputedStyle(el)
  const durations = s.transitionDuration.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
  const delays = s.transitionDelay.split(",").map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
  return Math.max(0, ...durations.map((d, i) => (Number.isFinite(d) ? d : 0) + (Number.isFinite(delays[i]) ? delays[i] : 0)))
}

// Where matchMedia is missing (jsdom, some embedded webviews) the preferences cannot be read, so the choice swaps in place.
const swapInPlace = () =>
  typeof window.matchMedia !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  window.matchMedia("(forced-colors: active)").matches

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
  onClickCapture,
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
  const activeLayerRef = React.useRef<HTMLSpanElement>(null)
  // What caused the next change: a press from a pointer slides, a key does not (DS-ANIMATION-003). Read once per change.
  const sourceRef = React.useRef<"pointer" | "keyboard" | null>(null)
  const [slide, setSlide] = React.useState<Slide | null>(null)

  const startSlide = React.useCallback((next: string) => {
    const root = rootRef.current
    const source = sourceRef.current
    sourceRef.current = null
    if (!root || source !== "pointer" || swapInPlace()) return setSlide(null)
    // DOM snapshots must not duplicate ID-dependent markup (for example SVG gradients).
    // Those custom labels keep the accessible instantaneous selection fallback.
    if (root.querySelector("[data-slot=segmented-control-indicator] [id]")) return setSlide(null)
    const indicatorOf = (v: string) =>
      Array.from(root.querySelectorAll<HTMLElement>("[data-slot=segmented-control-item]"))
        .find((item) => item.dataset.value === v)
        ?.querySelector("[data-slot=segmented-control-indicator]")
    // Start from the fill on screen: the running slide if there is one, else the chosen item's own fill.
    const fromEl =
      (thumbRef.current && thumbRef.current.isConnected ? thumbRef.current : null) ??
      root.querySelector("[data-slot=segmented-control-item][data-state=on] [data-slot=segmented-control-indicator]")
    const toEl = indicatorOf(next)
    if (!fromEl || !toEl || toEl.parentElement?.matches(":focus-visible") || fromEl.parentElement?.matches(":disabled")) return setSlide(null)
    const from = boxIn(root, fromEl)
    const to = boxIn(root, toEl)
    if (!to.width || !from.width || !to.height || !from.height) return setSlide(null)
    setSlide({ target: next, from, to, phase: "start" })
  }, [])

  // Snapshot only the rendered label/icon DOM, never mount a second React subtree or second radio.
  // All positions are measured from the real items before the first animation frame.
  React.useLayoutEffect(() => {
    if (slide?.phase !== "start") return
    const root = rootRef.current
    const layer = activeLayerRef.current
    if (!root || !layer) return
    const indicators = Array.from(root.querySelectorAll<HTMLElement>("[data-slot=segmented-control-indicator]"))
    if (indicators.some((indicator) => indicator.querySelector("[id]"))) return setSlide(null)
    layer.replaceChildren(...indicators.map((indicator) => {
      const box = boxIn(root, indicator)
      const item = indicator.parentElement!
      const metrics = getComputedStyle(item)
      const clone = indicator.cloneNode(true) as HTMLElement
      clone.removeAttribute("data-slot")
      clone.removeAttribute("id")
      // Reuse the actual label markup, but no state-specific classes or interactive semantics.
      clone.className = toggleGroupIndicatorClasses[0]
      Object.assign(clone.style, {
        position: "absolute", left: `${box.left}px`, top: `${box.top}px`,
        width: `${box.width}px`, height: `${box.height}px`,
        fontFamily: metrics.fontFamily, fontSize: metrics.fontSize,
        fontWeight: metrics.fontWeight, lineHeight: metrics.lineHeight,
        letterSpacing: metrics.letterSpacing, direction: metrics.direction, whiteSpace: metrics.whiteSpace,
        color: "var(--text-on-light)", background: "transparent", boxShadow: "none",
      })
      return clone
    }))
    void getComputedStyle(layer).clipPath
    void thumbRef.current?.getBoundingClientRect()
    const frame = requestAnimationFrame(() => setSlide((s) => (s === slide ? { ...s, phase: "run" } : s)))
    return () => cancelAnimationFrame(frame)
  }, [slide])

  // Use the layer's token-derived duration if transitionend is lost (e.g. a hidden tab).
  React.useEffect(() => {
    if (slide?.phase !== "run" || !activeLayerRef.current) return
    const timer = window.setTimeout(() => setSlide((s) => (s === slide ? null : s)), transitionMs(activeLayerRef.current) + 50)
    return () => window.clearTimeout(timer)
  }, [slide])

  React.useEffect(() => {
    if (!slide) return
    const preferences = [window.matchMedia("(prefers-reduced-motion: reduce)"), window.matchMedia("(forced-colors: active)")]
    const stop = () => { if (preferences.some((query) => query.matches)) setSlide(null) }
    preferences.forEach((query) => query.addEventListener("change", stop))
    return () => preferences.forEach((query) => query.removeEventListener("change", stop))
  }, [slide])

  // A geometry change invalidates the snapshot. Restore the real selected item, rather
  // than stretching or leaving the overlay out of alignment.
  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!slide || !root || typeof ResizeObserver === "undefined") return
    const nodes = [root, ...root.querySelectorAll<HTMLElement>("[data-slot=segmented-control-indicator]")]
    const initial = nodes.map((node) => [node.offsetWidth, node.offsetHeight])
    const observer = new ResizeObserver(() => {
      if (nodes.some((node, i) => node.offsetWidth !== initial[i][0] || node.offsetHeight !== initial[i][1])) setSlide(null)
    })
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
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
  React.useLayoutEffect(() => {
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
      data-sliding={slide ? "" : undefined}
      type="single"
      value={value}
      onValueChange={handleValueChange}
      onClickCapture={(event) => {
        sourceRef.current = event.detail > 0 ? "pointer" : "keyboard"
        onClickCapture?.(event)
      }}
      onKeyDown={(event) => {
        sourceRef.current = "keyboard"
        if (slide) setSlide(null)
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
      {children}
      {slide ? (
        <>
          <span
            ref={activeLayerRef}
            aria-hidden="true"
            inert
            data-slot="segmented-control-active-layer"
            className="pointer-events-none absolute inset-0 z-[1] bg-[color:var(--segment-active)] text-[color:var(--text-on-light)] transition-[clip-path] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[opacity] forced-colors:hidden"
            style={{
              clipPath: clipFor(slide.phase === "start" ? slide.from : slide.to),
              transition: slide.phase === "run" ? undefined : "none",
            }}
            onTransitionEnd={(event) => {
              if (event.target === event.currentTarget && event.propertyName === "clip-path")
                setSlide((s) => s === slide ? null : s)
            }}
          />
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
              transform: slide.phase === "start"
                ? `translate(${slide.from.left - slide.to.left}px, ${slide.from.top - slide.to.top}px) scale(${slide.from.width / slide.to.width}, ${slide.from.height / slide.to.height})`
                : "none",
              transition: slide.phase === "run" ? undefined : "none",
            }}
          />
        </>
      ) : null}
    </ToggleGroupPrimitive.Root>
  )
}

const toggleGroupItemClasses = [
  "group/segment relative inline-flex min-w-0 flex-1 cursor-pointer items-center justify-center px-[var(--segment-inset)] whitespace-nowrap select-none",
  "first-of-type:rounded-l-[var(--segment-radius)] last-of-type:rounded-r-[var(--segment-radius)]",
  "text-[length:var(--segment-font)] leading-[var(--segment-line)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-state-resting)]",
  "after:absolute after:top-1/2 after:left-0 after:h-full after:min-h-[var(--hit-area-min)] after:w-full after:-translate-y-1/2 after:content-['']",
  // On a coarse pointer the items are --hit-area-coarse (48) tall to the pointer, as on the Button (DS-A11Y-001).
  "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)]",
  "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
  // Inactive focus: the ring sits inside the cell. On the chosen item the ring moves to the indicator.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--segment-focus-ring)] focus-visible:bg-[color:var(--segment-focus-inactive)]",
  "data-[state=on]:not-disabled:text-[color:var(--text-on-light)] group-data-[slide]/segments:data-[state=on]:not-disabled:text-[color:var(--text-state-resting)]! data-[state=on]:focus-visible:outline-transparent",
  "hover:not-disabled:not-focus-visible:bg-[color:var(--bg-hover)] active:not-disabled:not-focus-visible:bg-[color:var(--bg-pressed)] aria-invalid:not-disabled:outline-2 aria-invalid:not-disabled:outline-[color:var(--border-negative)]",
  "disabled:cursor-not-allowed disabled:bg-[color:var(--segment-disabled)] disabled:text-[color:var(--text-state-disabled)]",
]

const toggleGroupIndicatorClasses = [
  "inline-flex h-[calc(var(--segment-height)-2*var(--segment-inset))] w-full items-center justify-center gap-[var(--space-8)] rounded-[calc(var(--segment-radius)-var(--segment-inset))] px-[var(--space-12)]",
  "group-data-[state=on]/segment:group-enabled/segment:bg-[color:var(--segment-active)] group-data-[state=on]/segment:group-enabled/segment:shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-enabled/segment:group-focus-visible/segment:shadow-[inset_0_0_0_2px_var(--segment-focus-ring),var(--shadow-base)]",
  "group-data-[state=on]/segment:group-disabled/segment:shadow-[inset_0_0_0_1px_var(--border-state-disabled)]",
  "forced-colors:group-data-[state=on]/segment:outline-2 forced-colors:group-data-[state=on]/segment:outline-[Highlight]",
  // During the reveal only the overlay supplies the active fill and foreground.
  "group-data-[sliding]/segments:bg-transparent! group-data-[sliding]/segments:shadow-none!",
]

// The edge and Base shadow are outside the clipped fill; the transparent thumb moves with the same timing.
const thumbClasses = [
  "pointer-events-none absolute z-[2] origin-top-left rounded-[calc(var(--segment-radius)-var(--segment-inset))] shadow-[inset_0_0_0_1px_var(--segment-edge),var(--shadow-base)]",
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
