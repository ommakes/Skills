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
//     --motion-duration-base with --motion-ease-standard, then lets go. The bottom edge never moves. The sheet's shadow
//     is clipped during the move, the catch the spec names.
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
}

/** One step. Its content goes inside; the Tray shows the step whose value is `step`. */
function TrayStep({ className, value, title: _title, description: _description, ...props }: TrayStepProps) {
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
  /** TraySteps. */
  children: React.ReactNode
  className?: string
}

const CLIP_TOP = /inset\(\s*([\d.]+)px/

function Tray({ step, onBack, trigger, children, className, open, defaultOpen, onOpenChange }: TrayProps) {
  const reduced = useReducedMotion() === true
  const steps = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<TrayStepProps>[]
  const index = Math.max(0, steps.findIndex((s) => s.props.value === step))
  const current = steps[index]
  const first = index === 0

  const sheet = React.useRef<HTMLDivElement | null>(null)
  const title = React.useRef<HTMLHeadingElement | null>(null)
  const lastHeight = React.useRef(0)
  const running = React.useRef<AnimationPlaybackControls | null>(null)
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
    if (typeof ResizeObserver === "undefined") return
    watcher.current = new ResizeObserver(() => { if (!running.current) lastHeight.current = el.offsetHeight })
    watcher.current.observe(el)
  }, [])

  React.useLayoutEffect(() => {
    const el = sheet.current
    const value = current?.props.value
    if (shown.current === value) return
    shown.current = value
    if (!el) return
    // Where the top edge is now: the settled height, or what a swap in flight shows.
    let from = lastHeight.current
    if (running.current) {
      const m = CLIP_TOP.exec(el.style.clipPath)
      const held = parseFloat(el.style.height) || from
      from = held - (m ? parseFloat(m[1]) : 0)
      running.current.stop()
      running.current = null
    }
    el.style.height = ""
    el.style.clipPath = ""
    const to = el.offsetHeight
    const plan = instant.current ? { approach: "instant" as const } : trayPlan(from, to, { reduced })
    const focusTitle = () => title.current?.focus({ preventScroll: true })
    if (plan.approach !== "clip") {
      lastHeight.current = to
      // The new step is in place at once, or after its fade: focus follows the step, never during the swap.
      const wait = instant.current ? 0 : (reduced ? motionDuration.fast : motionDuration.base) * 1000
      const timer = window.setTimeout(focusTitle, wait)
      return () => window.clearTimeout(timer)
    }
    const radius = "round var(--shape-rounded) var(--shape-rounded) 0 0"
    el.style.height = `${plan.hold}px`
    el.style.clipPath = `inset(${plan.clipFrom}px 0 0 0 ${radius})`
    const controls = animate(plan.clipFrom, plan.clipTo, {
      duration: motionDuration.base,
      ease: motionEase.standard,
      onUpdate: (v) => { el.style.clipPath = `inset(${v}px 0 0 0 ${radius})` },
      onComplete: () => {
        el.style.height = ""
        el.style.clipPath = ""
        running.current = null
        lastHeight.current = el.offsetHeight
        focusTitle()
      },
    })
    running.current = controls
  }, [current?.props.value, reduced])

  const fade = { duration: instant.current ? 0 : reduced ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }

  return (
    <Drawer direction="bottom" open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      <DrawerContent ref={setSheet} showCloseButton={false} data-slot="tray" data-step={current?.props.value} className={cn("overflow-hidden", className)}>
        <div data-slot="tray-header" className="flex shrink-0 items-center gap-[var(--space-8)] px-[var(--space-padding-small)] pt-[var(--space-padding-small)] pb-[var(--space-padding-x-small)]">
          <button
            type="button"
            data-slot="tray-header-action"
            aria-label={first ? "Close" : "Back"}
            onClick={() => (first ? onOpenChange?.(false) : onBack?.())}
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
        <div data-slot="tray-steps" className="relative min-h-0">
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
