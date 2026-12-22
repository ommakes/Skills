"use client"
// Vois Tray. A bottom Drawer used as a sequence of steps: one sheet stays open while the steps swap inside it, its
// height follows each step, and the header's icon turns from close to back (vois-components motion-tray.md, Tray;
// vois-components/behaviors/tray.json).
//
// Behavior:
//   - One container (DS-MOTION-004). The Tray is a vois-drawer that never unmounts between steps; only the step inside
//     changes. Pick the step with `step` (a TrayStep's `value`). The first TrayStep is the first step.
//   - The height follows the step with the clip-path approach from motion-tray.md (trayPlan, motion-logic.md): the
//     sheet holds the larger of the two heights while its top edge moves with an inset() clip, over
//     --motion-duration-base with --motion-ease-standard, then lets go. The bottom edge never moves. A clip cuts off
//     the sheet's own shadow and top edge, the catch the spec names, so during the move a plate under the sheet draws
//     them where the top edge is: same shadow, same 1px edge, same corners. The plate goes when the move ends.
//   - The old step fades out while the new one fades in, in the same token, the old one taken out of the flow so the
//     sheet measures only the new one (DS-MOTION-003).
//   - The header: a TextMorph title and one icon button. On the first step it is Close and closes the tray; on later
//     steps it is Back and calls `onBack`. The icon turns between them (IconMorph's close to back pair).
//   - A new step during a swap wins: the next move starts from the height on screen (DS-MOTION-006).
//   - Focus moves to the title after a swap ends, so a screen reader reads the new step. The tray is a dialog (the
//     Drawer's focus trap, Escape, backdrop tap, focus back to the trigger on close).
//   - A step change made with the keyboard swaps at once, with no resize or fade (DS-ANIMATION-003).
//   - Reduced motion: the height changes at once and the steps crossfade over --motion-duration-fast (DS-ANIMATION-004).
//
//   - Grow from a button (motion-tray.md, Tray lifecycle item 2): pass `origin`, the button that opens the tray, such
//     as a floating action button. Instead of rising from the edge, the sheet starts as the button's box, corners and
//     fill and grows to its own box over --motion-duration-base (an inset() clip, transform-free), while the step
//     content fades in over the second half. The button is hidden while the tray is open. Closing it any way shrinks
//     the sheet back into the button first, then the tray closes and the button shows again. Reduced motion, or a
//     button that is not on screen, opens the usual way and leaves the button alone.
//   - Move the button into the tray (Tray lifecycle item 5): pass `relocate`, a screen's primary button that opens a
//     tray whose step has the same action. The button is not hidden and redrawn: it travels from its place on screen
//     to its place in the step's TrayFooter and takes that size, while the sheet's top edge rises from the button's
//     row and the rest of the tray (header, content, the secondary action beside it) fades in over the second half.
//     The footer button is found by its label, so it must read the same as the screen's. Closing reverses it and the
//     button lands back in its place. Reduced motion opens the usual way and leaves the button alone.
//   - Expand to a full screen (Tray lifecycle item 4): a TrayStep with `full` fills the screen. Going to or from it
//     uses the same clip, over --motion-duration-slow (DS-MOTION-002): the top edge travels to the top of the screen
//     and the top corners flatten, and Back reverses it. The drag handle hides and the step scrolls inside.
//
// Adjacent steps should differ visibly in height so the change reads. That is the caller's content (motion-tray.md).
import * as React from "react"
import { animate, AnimatePresence, motion, useReducedMotion, type AnimationPlaybackControls } from "motion/react"

import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger, DrawerDescription } from "@/components/ui/drawer"
import { IconMorph } from "@/components/ui/icon-morph"
import { TextMorph } from "@/components/ui/text-morph"
import { inputSource, trayPlan } from "@/lib/motion-logic"
import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

type TrayStepProps = React.ComponentProps<"div"> & {
  value: string
  /** The step's title, shown in the tray header. */
  title: string
  /** An optional line under the title, read as the dialog's description. */
  description?: string
  /** The step fills the screen. Moving to or from it expands or shrinks the tray. */
  full?: boolean
}

/** One step. Its content goes inside; the Tray shows the step whose value is `step`. */
function TrayStep({ className, value, title: _title, description: _description, full: _full, ...props }: TrayStepProps) {
  return <div data-slot="tray-step" data-value={value} className={cn("flex flex-col", className)} {...props} />
}

type TrayProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The value of the TrayStep to show. */
  step: string
  /** Called by the header's Back button on any step after the first. */
  onBack?: () => void
  /** The trigger, if the tray opens from one inside it. Pass a TrayTrigger. */
  trigger?: React.ReactNode
  /**
   * The button the tray grows out of, such as a floating action button: a ref to it or the element. It must stay in
   * place on screen behind the tray. The Tray hides it while open and shows it again once the tray has shrunk back.
   */
  origin?: React.RefObject<HTMLElement | null> | HTMLElement | null
  /**
   * A screen's primary button whose action the tray's step repeats, with the same label, in its TrayFooter. The
   * button travels into the tray instead of the tray growing out of it. Use this or `origin`, not both.
   */
  relocate?: React.RefObject<HTMLElement | null> | HTMLElement | null
  /** TraySteps. */
  children: React.ReactNode
  className?: string
}

const CLIP_TOP = /inset\(\s*([\d.]+)px/

/**
 * A plate under the sheet, while a clip moves its top edge, that draws the shadow and the top edge the clip cuts off.
 * It has no fill: an outer shadow paints only outside its box, and the sheet covers the rest. Same stacking context and
 * z-index as the sheet, placed just before it, so it sits under the sheet and over the backdrop.
 */
function shadowPlate(el: HTMLElement) {
  const cs = getComputedStyle(el)
  const edge = parseFloat(cs.borderTopWidth) || 0
  const plate = document.createElement("div")
  plate.setAttribute("aria-hidden", "true")
  plate.dataset.slot = "tray-shadow"
  const r = el.getBoundingClientRect()
  Object.assign(plate.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: cs.zIndex,
    left: `${r.left}px`,
    width: `${r.width}px`,
    bottom: `${window.innerHeight - r.bottom}px`,
    boxSizing: "border-box",
    boxShadow: cs.boxShadow,
    borderTop: edge ? `${edge}px solid ${cs.borderTopColor}` : "",
  })
  el.parentElement?.insertBefore(plate, el)
  return {
    /** The sheet shows `visible` px above its bottom edge, with top corners of `radius` px. */
    update(visible: number, radius: number) {
      plate.style.height = `${Math.max(visible, 0) + edge}px`
      plate.style.borderRadius = `${radius}px ${radius}px 0 0`
    },
    remove() { plate.remove() },
  }
}

const px = (value: string) => {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const onScreen = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth
/** --shape-rounded as pixels, for a clip radius that moves. */
const roundedPx = () => px(getComputedStyle(document.documentElement).getPropertyValue("--shape-rounded"))

// `lift`: how far the button's top sits above the sheet's. The sheet then holds itself that much taller (its content
// pushed down by the same padding, so nothing in it moves) and its top edge travels down to its own place as it grows.
type Grow = { inset: [number, number, number, number]; radius: number; fill: string; lift: number }

// A button moving between the screen and the tray's footer: the footer's button, drawn at the screen button's box and
// look at t = 0 and at its own at t = 1, and what fades in around it.
type Move = {
  target: HTMLElement
  from: DOMRect
  to: DOMRect
  radius: [number, number]
  faded: HTMLElement[]
}

const sameLabel = (a: Element, b: Element) => (a.textContent ?? "").trim() === (b.textContent ?? "").trim()

function Tray({ step, onBack, trigger, origin, relocate, children, className, open, defaultOpen, onOpenChange }: TrayProps) {
  const reduced = useReducedMotion() === true
  const steps = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<TrayStepProps>[]
  const index = Math.max(0, steps.findIndex((s) => s.props.value === step))
  const current = steps[index]
  const first = index === 0
  const full = current?.props.full === true

  // Open state. The Tray holds the Drawer open while it shrinks back into its origin, so it always controls it.
  const [inner, setInner] = React.useState(defaultOpen ?? false)
  const wanted = open ?? inner
  const [drawerOpen, setDrawerOpen] = React.useState(wanted)
  const setWanted = (next: boolean) => {
    if (open === undefined) setInner(next)
    onOpenChange?.(next)
  }
  // The button on screen the tray grows out of (`origin`) or takes into its footer (`relocate`).
  const source = relocate ?? origin
  const originEl = () => (source && "current" in source ? source.current : source) ?? null
  const moving = React.useRef<Move | null>(null)
  // The grow in flight, and the box it grew from, so the close can shrink back to the same place.
  const growing = React.useRef<AnimationPlaybackControls | null>(null)
  const grownFrom = React.useRef<Grow | null>(null)

  const sheet = React.useRef<HTMLDivElement | null>(null)
  const title = React.useRef<HTMLHeadingElement | null>(null)
  const lastHeight = React.useRef(0)
  const running = React.useRef<AnimationPlaybackControls | null>(null)
  const plate = React.useRef<ReturnType<typeof shadowPlate> | null>(null)
  React.useEffect(() => () => { plate.current?.remove(); plate.current = null }, [])
  const shown = React.useRef(current?.props.value)
  // How this change was made, read when it renders: a key press swaps at once.
  const instant = React.useRef(false)
  if (shown.current !== current?.props.value) {
    instant.current = reduced || inputSource() === "keyboard"
  }

  // Keep the settled height of the sheet, so the next swap knows where it starts. The sheet mounts in the Drawer's
  // portal after the Tray renders, so watch it from a callback ref, not an effect that may run before it exists.
  const watcher = React.useRef<ResizeObserver | null>(null)
  const setSheet = React.useCallback((el: HTMLDivElement | null) => {
    sheet.current = el
    watcher.current?.disconnect()
    watcher.current = null
    if (!el) return
    lastHeight.current = el.offsetHeight
    startGrow.current(el)
    if (typeof ResizeObserver === "undefined") return
    watcher.current = new ResizeObserver(() => { if (!running.current && !growing.current) lastHeight.current = el.offsetHeight })
    watcher.current.observe(el)
  }, [])

  // The clip that makes the sheet look like its origin at t = 0 and like itself at t = 1.
  const paint = (el: HTMLDivElement, g: Grow, t: number, radius: number) => {
    if (moving.current) {
      paintMove(el, g, moving.current, t, radius)
      return
    }
    const [top, right, bottom, left] = g.inset
    const r = lerp(g.radius, radius, t)
    const rb = lerp(g.radius, 0, t)
    el.style.clipPath = `inset(${lerp(top, g.lift, t)}px ${lerp(right, 0, t)}px ${lerp(bottom, 0, t)}px ${lerp(left, 0, t)}px round ${r}px ${r}px ${rb}px ${rb}px)`
    const frame = el.querySelector<HTMLElement>("[data-slot=drawer-frame]")
    if (frame) frame.style.opacity = String(Math.max(0, Math.min(1, (t - 0.5) / 0.5)))
  }
  // Hold the sheet `lift` taller, upward from its bottom edge, with its content where it was.
  const hold = (el: HTMLDivElement, g: Grow, height: number) => {
    if (g.lift <= 0) return
    el.style.height = `${height + g.lift}px`
    el.style.maxHeight = "none"
    el.style.paddingTop = `${g.lift}px`
    el.style.borderTopColor = "transparent"
  }
  const clearPaint = (el: HTMLDivElement) => {
    const m = moving.current
    if (m) {
      for (const key of ["width", "height", "transform", "transformOrigin", "borderRadius", "backgroundColor", "color"] as const) m.target.style[key] = ""
      for (const f of m.faded) f.style.opacity = ""
      moving.current = null
    }
    el.style.height = ""
    el.style.maxHeight = ""
    el.style.paddingTop = ""
    el.style.borderTopColor = ""
    el.style.clipPath = ""
    el.style.backgroundColor = ""
    const frame = el.querySelector<HTMLElement>("[data-slot=drawer-frame]")
    if (frame) frame.style.opacity = ""
  }
  // The moving button: its box eases from the screen button's to its own, and its corners with it. The sheet's top
  // edge rises from the button's row, the sheet's fill comes in over the first half and the rest over the second.
  const paintMove = (el: HTMLDivElement, g: Grow, m: Move, t: number, radius: number) => {
    const r = lerp(0, radius, t)
    el.style.clipPath = `inset(${lerp(g.inset[0], g.lift, t)}px 0px 0px 0px round ${r}px ${r}px 0px 0px)`
    const w = lerp(m.from.width, m.to.width, t)
    const h = lerp(m.from.height, m.to.height, t)
    m.target.style.width = `${w}px`
    m.target.style.height = `${h}px`
    m.target.style.borderRadius = `${lerp(m.radius[0], m.radius[1], t)}px`
    m.target.style.transform = ""
    const at = m.target.getBoundingClientRect()
    m.target.style.transform = `translate(${lerp(m.from.left, m.to.left, t) - at.left}px, ${lerp(m.from.top, m.to.top, t) - at.top}px)`
    const rest = String(Math.max(0, Math.min(1, (t - 0.5) / 0.5)))
    for (const f of m.faded) f.style.opacity = rest
  }
  // Everything in the tray but the moving button and the boxes that hold it: those fade in around it.
  const around = (el: HTMLDivElement, target: HTMLElement) => {
    const out: HTMLElement[] = []
    for (let node: HTMLElement | null = target; node && node !== el; node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement?.children ?? [])) {
        if (sibling !== node && sibling instanceof HTMLElement) out.push(sibling)
      }
    }
    return out
  }
  // The rise from the edge, for a tray whose button it cannot grow from or move into.
  const rise = (el: HTMLDivElement) => {
    growing.current?.stop()
    const up = animate(el, { y: ["100%", "0%"] }, { duration: motionDuration.base, ease: motionEase.standard })
    up.then(() => {
      el.style.transform = ""
      if (growing.current === up) growing.current = null
    })
    growing.current = up
  }
  const startRelocate = (el: HTMLDivElement) => {
    const button = originEl()
    if (!button || reduced) return
    const target = Array.from(el.querySelectorAll<HTMLElement>("[data-slot=tray-footer] button")).find((b) => sameLabel(b, button))
    const o = button.getBoundingClientRect()
    const s = el.getBoundingClientRect()
    if (!target || !onScreen(o) || s.height <= 0) {
      if (!target) console.warn("vois-tray: `relocate` found no button in the step's TrayFooter with the same label, so the tray rises instead.")
      grownFrom.current = null
      rise(el)
      return
    }
    const lift = Math.max(0, s.top - o.top)
    const g: Grow = { inset: [o.top - s.top + lift, 0, 0, 0], radius: 0, fill: "transparent", lift }
    grownFrom.current = g
    // Hold the sheet's size, so the button's size changing inside it cannot move the sheet's top edge.
    el.style.height = `${el.offsetHeight + lift}px`
    el.style.maxHeight = "none"
    if (lift > 0) {
      el.style.paddingTop = `${lift}px`
      el.style.borderTopColor = "transparent"
    }
    const to = target.getBoundingClientRect()
    const from = getComputedStyle(button)
    const own = getComputedStyle(target)
    const corner = (c: CSSStyleDeclaration, box: DOMRect) =>
      c.borderTopLeftRadius.endsWith("%") ? Math.min(box.width, box.height) / 2 : Math.min(px(c.borderTopLeftRadius), Math.min(box.width, box.height) / 2)
    moving.current = { target, from: o, to, radius: [corner(from, o), corner(own, to)], faded: around(el, target) }
    button.style.visibility = "hidden"
    const radius = roundedPx()
    const sheetFill = getComputedStyle(el).backgroundColor
    paint(el, g, 0, radius)
    growing.current?.stop()
    const fill = animate(el, { backgroundColor: ["rgba(0, 0, 0, 0)", sheetFill] }, { duration: motionDuration.base / 2, ease: motionEase.standard })
    const look = animate(target, { backgroundColor: [from.backgroundColor, own.backgroundColor], color: [from.color, own.color] }, { duration: motionDuration.base, ease: motionEase.standard })
    const controls = animate(0, 1, {
      duration: motionDuration.base,
      ease: motionEase.standard,
      onUpdate: (t) => paint(el, g, t, radius),
      onComplete: () => {
        clearPaint(el)
        growing.current = null
        lastHeight.current = el.offsetHeight
      },
    })
    growing.current = { ...controls, stop: () => { controls.stop(); fill.stop(); look.stop() } } as AnimationPlaybackControls
  }
  // Measure the origin against the sheet. Null when there is nothing to grow from.
  const measureGrow = (el: HTMLDivElement): Grow | null => {
    const button = originEl()
    if (!button || reduced) return null
    const o = button.getBoundingClientRect()
    const s = el.getBoundingClientRect()
    if (!onScreen(o) || s.height <= 0) return null
    // A button above the sheet's top edge is fine: the sheet holds itself taller while it grows (see `hold`).
    const lift = Math.max(0, s.top - o.top)
    const inset: Grow["inset"] = [o.top - s.top + lift, s.right - o.right, s.bottom - o.bottom, o.left - s.left]
    // Otherwise the button has to sit inside the area the tray covers, or the sheet could not start as it.
    if (inset.some((v) => v < 0)) return null
    const style = getComputedStyle(button)
    const radius = style.borderTopLeftRadius.endsWith("%") ? Math.min(o.width, o.height) / 2 : Math.min(px(style.borderTopLeftRadius), Math.min(o.width, o.height) / 2)
    return { inset, radius, fill: style.backgroundColor, lift }
  }
  const startGrow = React.useRef<(el: HTMLDivElement) => void>(() => {})
  startGrow.current = (el) => {
    if (relocate) {
      startRelocate(el)
      return
    }
    const g = measureGrow(el)
    grownFrom.current = g
    if (!g) {
      // With an origin but nothing to grow from (off screen, or outside the tray's area), rise from the edge as usual.
      // The Drawer's own slide is off whenever there is an origin, so the Tray slides it here.
      if (origin && !reduced) rise(el)
      return
    }
    const button = originEl()
    if (button) button.style.visibility = "hidden"
    const radius = roundedPx()
    const sheetFill = getComputedStyle(el).backgroundColor
    hold(el, g, el.offsetHeight)
    paint(el, g, 0, radius)
    el.style.backgroundColor = g.fill
    growing.current?.stop()
    const fill = animate(el, { backgroundColor: [g.fill, sheetFill] }, { duration: motionDuration.base, ease: motionEase.standard })
    const controls = animate(0, 1, {
      duration: motionDuration.base,
      ease: motionEase.standard,
      onUpdate: (t) => paint(el, g, t, radius),
      onComplete: () => {
        clearPaint(el)
        growing.current = null
        lastHeight.current = el.offsetHeight
      },
    })
    growing.current = { ...controls, stop: () => { controls.stop(); fill.stop() } } as AnimationPlaybackControls
  }

  // Open follows `wanted`. A close with an origin shrinks back into it first; the Drawer closes when the shrink ends.
  React.useEffect(() => {
    if (wanted) {
      // Opened again while it was shrinking or moving back: the stopped move would leave the sheet half drawn.
      const el = sheet.current
      if (el && drawerOpen) {
        clearPaint(el)
        el.style.transform = ""
      }
      setDrawerOpen(true)
      return
    }
    const el = sheet.current
    const g = grownFrom.current
    const button = originEl()
    const done = () => {
      moving.current = null
      setDrawerOpen(false)
      if (button) button.style.visibility = ""
    }
    if (!el || reduced || !source) { done(); return }
    if (!g) {
      // It rose from the edge, so it slides back down.
      growing.current?.stop()
      const slide = animate(el, { y: ["0%", "100%"] }, { duration: motionDuration.base, ease: motionEase.standard })
      slide.then(done)
      return () => slide.stop()
    }
    // Shrink from the sheet as it is now, back to where the button is now.
    // Let go of a grow or a step change in flight first, so the sheet is measured at its own size.
    growing.current?.stop()
    growing.current = null
    running.current?.stop()
    running.current = null
    plate.current?.remove()
    plate.current = null
    clearPaint(el)
    el.style.borderRadius = ""
    if (relocate && button) {
      // Move the button back to its place on screen, the tray fading and its top edge falling back to the button's row.
      const target = Array.from(el.querySelectorAll<HTMLElement>("[data-slot=tray-footer] button")).find((b) => sameLabel(b, button))
      if (!target) { done(); return }
      const o = button.getBoundingClientRect()
      const s = el.getBoundingClientRect()
      const lift = Math.max(0, s.top - o.top)
      const back: Grow = { inset: [o.top - s.top + lift, 0, 0, 0], radius: 0, fill: "transparent", lift }
      el.style.height = `${el.offsetHeight + lift}px`
      el.style.maxHeight = "none"
      if (lift > 0) {
        el.style.paddingTop = `${lift}px`
        el.style.borderTopColor = "transparent"
      }
      const to = target.getBoundingClientRect()
      const from = getComputedStyle(button)
      const own = getComputedStyle(target)
      const corner = (c: CSSStyleDeclaration, box: DOMRect) =>
        c.borderTopLeftRadius.endsWith("%") ? Math.min(box.width, box.height) / 2 : Math.min(px(c.borderTopLeftRadius), Math.min(box.width, box.height) / 2)
      moving.current = { target, from: o, to, radius: [corner(from, o), corner(own, to)], faded: around(el, target) }
      const radius = roundedPx()
      const sheetFill = getComputedStyle(el).backgroundColor
      const fill = animate(el, { backgroundColor: [sheetFill, "rgba(0, 0, 0, 0)"] }, { duration: motionDuration.base, ease: motionEase.standard })
      const look = animate(target, { backgroundColor: [own.backgroundColor, from.backgroundColor], color: [own.color, from.color] }, { duration: motionDuration.base, ease: motionEase.standard })
      const controls = animate(1, 0, {
        duration: motionDuration.base,
        ease: motionEase.standard,
        onUpdate: (t) => paint(el, back, t, radius),
        onComplete: done,
      })
      return () => { controls.stop(); fill.stop(); look.stop() }
    }
    const now = measureGrow(el) ?? g
    hold(el, now, el.offsetHeight)
    const radius = roundedPx()
    const sheetFill = getComputedStyle(el).backgroundColor
    const fill = animate(el, { backgroundColor: [sheetFill, now.fill] }, { duration: motionDuration.base, ease: motionEase.standard })
    const controls = animate(1, 0, {
      duration: motionDuration.base,
      ease: motionEase.standard,
      onUpdate: (t) => paint(el, now, t, radius),
      onComplete: done,
    })
    return () => { controls.stop(); fill.stop() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted])

  // The button shows again if the Tray goes away while it is hidden.
  React.useEffect(() => () => { const b = originEl(); if (b) b.style.visibility = "" }, [])

  React.useLayoutEffect(() => {
    const el = sheet.current
    const value = current?.props.value
    if (shown.current === value) return
    shown.current = value
    if (!el) return
    if (growing.current) {
      growing.current.stop()
      growing.current = null
      clearPaint(el)
      el.style.transform = ""
    }
    const wasFull = el.dataset.wasFull === "true"
    el.dataset.wasFull = String(full)
    // Where the top edge is now: the settled height, or what a swap in flight shows.
    let from = lastHeight.current
    if (running.current) {
      const m = CLIP_TOP.exec(el.style.clipPath)
      const held = parseFloat(el.style.height) || from
      from = held - (m ? parseFloat(m[1]) : 0)
      running.current.stop()
      running.current = null
    }
    plate.current?.remove()
    plate.current = null
    el.style.height = ""
    el.style.maxHeight = ""
    el.style.borderRadius = ""
    el.style.clipPath = ""
    const to = el.offsetHeight
    const plan = instant.current ? { approach: "instant" as const } : trayPlan(from, to, { reduced })
    const resizes = wasFull || full
    const focusTitle = () => title.current?.focus({ preventScroll: true })
    if (plan.approach !== "clip") {
      lastHeight.current = to
      // The new step is in place at once, or after its fade: focus follows the step, never during the swap.
      const wait = instant.current ? 0 : (reduced ? motionDuration.fast : resizes ? motionDuration.slow : motionDuration.base) * 1000
      const timer = window.setTimeout(focusTitle, wait)
      return () => window.clearTimeout(timer)
    }
    // The top corners: rounded on a tray, square on a full screen, and moving between the two when the size changes.
    const rounded = roundedPx()
    const rFrom = wasFull ? 0 : rounded
    const rTo = full ? 0 : rounded
    const radiusAt = (v: number) => {
      const t = plan.clipFrom === plan.clipTo ? 1 : (v - plan.clipFrom) / (plan.clipTo - plan.clipFrom)
      return lerp(rFrom, rTo, t)
    }
    const corners = (v: number) => { const r = radiusAt(v); return `round ${r}px ${r}px 0 0` }
    el.style.height = `${plan.hold}px`
    if (resizes) {
      el.style.maxHeight = "none"
      el.style.borderRadius = "0"
    }
    el.style.clipPath = `inset(${plan.clipFrom}px 0 0 0 ${corners(plan.clipFrom)})`
    const lit = shadowPlate(el)
    lit.update(plan.hold - plan.clipFrom, radiusAt(plan.clipFrom))
    plate.current = lit
    const controls = animate(plan.clipFrom, plan.clipTo, {
      duration: resizes ? motionDuration.slow : motionDuration.base,
      ease: motionEase.standard,
      onUpdate: (v) => {
        el.style.clipPath = `inset(${v}px 0 0 0 ${corners(v)})`
        lit.update(plan.hold - v, radiusAt(v))
      },
      onComplete: () => {
        lit.remove()
        if (plate.current === lit) plate.current = null
        el.style.height = ""
        el.style.maxHeight = ""
        el.style.borderRadius = ""
        el.style.clipPath = ""
        running.current = null
        lastHeight.current = el.offsetHeight
        focusTitle()
      },
    })
    running.current = controls
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.props.value, reduced])

  const fade = { duration: instant.current ? 0 : reduced ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }

  return (
    <Drawer direction="bottom" open={drawerOpen} onOpenChange={setWanted}>
      {trigger}
      <DrawerContent
        ref={setSheet}
        showCloseButton={false}
        data-slot="tray"
        data-step={current?.props.value}
        data-full={full ? "true" : undefined}
        data-grow={source && !reduced ? "true" : undefined}
        // The button is hidden before the dialog notes what had focus, so it would send focus to the page. Send it back
        // to the button the tray came from instead.
        onCloseAutoFocus={(event) => {
          const button = originEl()
          if (!button) return
          event.preventDefault()
          button.style.visibility = ""
          button.focus({ preventScroll: true })
        }}
        className={cn(
          "overflow-hidden",
          // Growing from a button replaces the Drawer's slide, in and out.
          "data-[grow=true]:[animation-name:none]!",
          // A full step fills the screen: square corners, the safe area on top, no handle.
          "data-[full=true]:h-dvh data-[full=true]:max-h-dvh! data-[full=true]:rounded-none! data-[full=true]:pt-[env(safe-area-inset-top,0px)] data-[full=true]:[&>[data-slot=drawer-handle]]:hidden",
          className
        )}
      >
        <div data-slot="tray-header" className="flex shrink-0 items-center gap-[var(--space-8)] px-[var(--space-padding-small)] pt-[var(--space-padding-small)] pb-[var(--space-padding-x-small)]">
          <button
            type="button"
            data-slot="tray-header-action"
            aria-label={first ? "Close" : "Back"}
            onClick={() => (first ? setWanted(false) : onBack?.())}
            className="inline-flex size-[var(--size-action-large)] shrink-0 items-center justify-center rounded-full text-[color:var(--icon-primary)] text-[length:var(--size-icon-medium)] hover:bg-[color:var(--action-icon-soft-hover)] focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)] [@media(any-pointer:coarse)]:size-[var(--hit-area-coarse)]"
          >
            <IconMorph icon={first ? "close" : "back"} />
          </button>
          <DrawerTitle ref={title} tabIndex={-1} className="min-w-0 flex-1 outline-hidden">
            <TextMorph>{current?.props.title ?? ""}</TextMorph>
          </DrawerTitle>
        </div>
        {current?.props.description ? (
          <DrawerDescription className="px-[var(--space-padding-medium)] pb-[var(--space-padding-x-small)]">{current.props.description}</DrawerDescription>
        ) : (
          <DrawerDescription className="sr-only">{current?.props.title}</DrawerDescription>
        )}
        <div data-slot="tray-steps" className={cn("relative min-h-0", full && "flex-1 overflow-y-auto overscroll-contain")}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={current?.props.value}
              data-slot="tray-step-frame"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              {current}
            </motion.div>
          </AnimatePresence>
        </div>
      </DrawerContent>
    </Drawer>
  )
}

/** Opens the tray. Pass it as Tray's `trigger`, or open the tray from outside with `open`. */
const TrayTrigger = DrawerTrigger

/** The actions at the bottom of a step. The primary action goes last in the markup. */
function TrayFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tray-footer"
      className={cn("flex shrink-0 flex-col-reverse items-stretch gap-[var(--space-h-between-actions)] p-[var(--space-padding-medium)]", className)}
      {...props}
    />
  )
}

export { Tray, TrayStep, TrayTrigger, TrayFooter }
export type { TrayProps, TrayStepProps }
