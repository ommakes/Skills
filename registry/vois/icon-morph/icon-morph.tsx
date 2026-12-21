"use client"
// Vois IconMorph. One icon whose job changes in place: close to back in a tray header, menu to close on a menu button
// (vois-components motion-morphs.md, section 4; vois-components/behaviors/icon-morph.json).
//
// Behavior (planIconChange, motion-logic.md):
//   - A declared pair (`morphs`, close to back and menu to close by default) turns one icon container from 90 degrees
//     to rest over --motion-duration-fast with --motion-ease-standard, so the two states read as one icon turning.
//     Going back the other way turns from -90. This is a rotation of one element, never a path morph.
//   - Any other pair crossfades with the DS-SURFACE-014 values: scale 0.25 to 1, opacity, blur 4px to 0, on
//     motionSpring.standard (bounce 0, the base duration).
//   - Reduced motion: an opacity crossfade over --motion-duration-fast. No rotation, scale or blur (DS-ANIMATION-004).
//   - The first icon shows without motion. A change during a turn starts the next turn from 90 again.
//   - The icon is decorative (aria-hidden). Name the button it sits in, and change that name with the icon.
import * as React from "react"
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react"

import { planIconChange } from "@/lib/motion-logic"
import { motionDuration, motionEase, motionSpring } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

const path = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const

/** The icons IconMorph knows by name. Pass `icons` to add or replace any of them. */
const ICONS: Record<string, React.ReactNode> = {
  close: <svg viewBox="0 0 24 24" {...path}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>,
  back: <svg viewBox="0 0 24 24" {...path}><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>,
  menu: <svg viewBox="0 0 24 24" {...path}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>,
}

/** The pairs that turn. Every other change crossfades. */
const MORPHS: ReadonlyArray<readonly [string, string]> = [["close", "back"], ["menu", "close"]]

type IconMorphProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The name of the icon to show. */
  icon: string
  icons?: Record<string, React.ReactNode>
  morphs?: ReadonlyArray<readonly [string, string]>
}

function IconMorph({ icon, icons, morphs = MORPHS, className, ...props }: IconMorphProps) {
  const reduced = useReducedMotion() === true
  const all = icons ? { ...ICONS, ...icons } : ICONS
  const [scope, animate] = useAnimate<HTMLSpanElement>()
  const prev = React.useRef(icon)
  const plan = React.useRef<ReturnType<typeof planIconChange>>("none")
  const turn = React.useRef(90)
  if (prev.current !== icon) {
    plan.current = planIconChange(prev.current, icon, morphs, reduced)
    // Which way it turns: the pair's own order turns forward, the reverse turns back.
    const forward = morphs.some(([a, b]) => a === prev.current && b === icon)
    turn.current = forward ? 90 : -90
    prev.current = icon
  }

  React.useLayoutEffect(() => {
    if (plan.current !== "rotate" || !scope.current) return
    animate(scope.current, { rotate: [turn.current, 0] }, { duration: motionDuration.fast, ease: motionEase.standard })
  }, [icon, animate, scope])

  const kind = plan.current
  // A turn swaps the icon at once inside the turning container; the other plans fade between two spans.
  const swap = kind === "rotate" || kind === "none"
  const enter = reduced || kind === "fade" ? { opacity: 0 } : { opacity: 0, scale: 0.25, filter: "blur(4px)" }
  const rest = reduced || kind === "fade" ? { opacity: 1 } : { opacity: 1, scale: 1, filter: "blur(0px)" }
  const t = reduced || kind === "fade" ? { duration: motionDuration.fast, ease: motionEase.standard } : motionSpring.standard

  return (
    <span
      ref={scope}
      data-slot="icon-morph"
      data-icon={icon}
      aria-hidden="true"
      className={cn("relative inline-grid size-[1em] place-items-center [&_svg]:size-full", className)}
      {...props}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={swap ? "icon" : icon}
          data-slot="icon-morph-glyph"
          className="col-start-1 row-start-1 inline-grid size-full place-items-center"
          initial={enter}
          animate={rest}
          exit={enter}
          transition={t}
        >
          {all[icon] ?? null}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export { IconMorph }
export type { IconMorphProps }
