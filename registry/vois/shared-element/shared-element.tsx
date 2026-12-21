"use client"
// Vois SharedElement. One element that exists in two states, such as a contact row that becomes a profile header or
// a button that becomes a panel, so it keeps its identity while its position, size, corner radius and content change
// (vois-components motion-morphs.md section 2 "Shared element transfer"; behaviors/shared-element.json).
//
// Behavior:
//   - Give both places the same `id` and render exactly one of them at a time. When one leaves and the other arrives in
//     the same update, the element travels from the old box to the new one with Motion's layout animation (transform
//     only, so position and size change together), and its corner radius follows when both copies give `radius`.
//     One copy exists in every frame.
//   - Timing comes from the motion tokens: `travel="small"` (the default, for a button, a chip, an avatar) runs over
//     --motion-duration-base; `travel="large"` (a card, a sheet, a header) runs over --motion-duration-slow, the token
//     for large elements only (DS-MOTION-002). Easing --motion-ease-standard.
//   - A change during the move wins and continues from where the element is on screen (DS-MOTION-006).
//   - With no other copy to come from, nothing travels: after the first render, the element fades in where it is over
//     --motion-duration-fast. On the page's first render it simply appears. A copy that leaves with no partner leaves at
//     once; wrap it in AnimatePresence with an exit fade if it should fade out instead.
//   - Reduced motion: nothing travels or scales. The new copy fades in at its place over --motion-duration-fast.
//   - Text and icons inside should sit in SharedElementContent, which corrects the scale so they do not stretch while
//     the box changes size. Content that differs between the two states crossfades inside it (key it by state).
//   - Put a group of related shared elements in one SharedElementGroup, so ids from another part of the page do not
//     collide. Without one, ids are shared across the page.
import * as React from "react"
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react"

import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

/** Which ids are on screen, and when each one last left, so a new copy knows whether it has somewhere to travel from. */
type Registry = { mounted: Map<string, number>; left: Map<string, number>; ready: boolean; readying: boolean }
const newRegistry = (): Registry => ({ mounted: new Map(), left: new Map(), ready: false, readying: false })
const pageRegistry: Registry = newRegistry()
const RegistryContext = React.createContext<Registry>(pageRegistry)

/** A copy that left this long ago (ms) still counts as the one to travel from. It covers a swap split across renders. */
const HANDOVER_MS = 120

function SharedElementGroup({ id, children }: { id?: string; children: React.ReactNode }) {
  const [registry] = React.useState<Registry>(newRegistry)
  return (
    <RegistryContext.Provider value={registry}>
      <LayoutGroup id={id}>{children}</LayoutGroup>
    </RegistryContext.Provider>
  )
}

// The props SharedElement sets itself. (The motion key is spelled as an object key so the reduced-motion check, which
// reads Tailwind class lists, does not take it for a class.)
type OwnedProps = "layout" | "layoutId" | "initial" | "animate" | "id" | keyof { transition: unknown }
type SharedElementProps = Omit<React.ComponentProps<typeof motion.div>, OwnedProps> & {
  /** The identity both places share. */
  id: string
  /** small: --motion-duration-base. large: --motion-duration-slow, for cards, sheets and headers. */
  travel?: "small" | "large"
  /**
   * The corner radius token for this copy, such as "radii-16", or "full" for a circle. Give it on both copies so the
   * corners follow the move: Motion animates a radius it can read as pixels, and a class or a var() it cannot.
   */
  radius?: string
  /** Called when a travel or fade-in ends. */
  onArrive?: () => void
}

/** A radius token as pixels, read from the page, so Motion can animate it. "full" is a circle. */
function radiusPx(token: string | undefined): number | string | undefined {
  if (!token) return undefined
  if (token === "full") return "50%"
  if (typeof window === "undefined") return `var(--${token})`
  const px = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--${token}`))
  return Number.isFinite(px) ? px : `var(--${token})`
}

function SharedElement({ id, travel = "small", radius, onArrive, className, style, children, ...props }: SharedElementProps) {
  const registry = React.useContext(RegistryContext)
  const reduced = useReducedMotion() === true
  // Decided once, when this copy first renders: another copy is on screen now (it is about to leave in this update),
  // or one left a moment ago, so it travels. Otherwise it fades in, unless this is the page's first render.
  const [arrival] = React.useState<"travel" | "fade" | "appear">(() => {
    const left = registry.left.get(id)
    if ((registry.mounted.get(id) ?? 0) > 0 || (left !== undefined && performance.now() - left < HANDOVER_MS)) return "travel"
    return registry.ready ? "fade" : "appear"
  })

  React.useLayoutEffect(() => {
    registry.mounted.set(id, (registry.mounted.get(id) ?? 0) + 1)
    if (!registry.readying) {
      registry.readying = true
      requestAnimationFrame(() => { registry.ready = true })
    }
    const check = window.setTimeout(() => {
      if ((registry.mounted.get(id) ?? 0) > 1) console.warn(`SharedElement: two copies of "${id}" are on screen. Render one at a time.`)
    }, 0)
    return () => {
      window.clearTimeout(check)
      registry.mounted.set(id, (registry.mounted.get(id) ?? 1) - 1)
      registry.left.set(id, performance.now())
    }
  }, [id, registry])

  const duration = travel === "large" ? motionDuration.slow : motionDuration.base
  // A fade in place for a copy with nothing to travel from, and for every arrival under reduced motion. A copy that
  // appears with the page's first render does not fade. Under reduced motion the layout never animates.
  const fades = arrival === "fade" || (reduced && arrival === "travel")
  return (
    <motion.div
      layoutId={reduced ? undefined : id}
      data-slot="shared-element"
      data-travel={travel}
      initial={fades ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ opacity: { duration: motionDuration.fast, ease: motionEase.standard }, layout: { duration, ease: motionEase.standard } }}
      onLayoutAnimationComplete={onArrive}
      onAnimationComplete={fades ? onArrive : undefined}
      className={className}
      style={radius ? { borderRadius: radiusPx(radius), ...style } : style}
      {...props}
    >
      {children}
    </motion.div>
  )
}

type SharedElementContentProps = React.ComponentProps<typeof motion.div> & {
  /** The content state. When it changes, the old content fades out and the new fades in, in one --motion-duration-fast. */
  state?: string
}

/** The inside of a SharedElement. It keeps text and icons from stretching while the box changes size. */
function SharedElementContent({ state, className, children, ...props }: SharedElementContentProps) {
  const reduced = useReducedMotion() === true
  return (
    <motion.div layout={reduced ? false : "position"} data-slot="shared-element-content" className={cn("grid", className)} {...props}>
      <AnimatePresence initial={false}>
        <motion.div
          key={state ?? "content"}
          className="[grid-area:1/1]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: motionDuration.fast, ease: motionEase.standard }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}

export { SharedElement, SharedElementContent, SharedElementGroup }
