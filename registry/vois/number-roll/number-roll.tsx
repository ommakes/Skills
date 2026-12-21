"use client"
// Vois NumberRoll. A number that updates from live data, where only the digits that changed roll (vois-components
// motion-morphs.md, section 3, Live data; vois-components/behaviors/number-roll.json).
//
// Behavior:
//   - The value is formatted with Intl.NumberFormat (locale and options are the caller's), and each character is
//     keyed by its place from the decimal point (keyedNumberChars, motion-logic.md). A place whose digit did not
//     change keeps its key and does not move.
//   - A changed digit rolls inside its own mask over --motion-duration-fast with --motion-ease-standard: up when the
//     value grew, down when it shrank. A place that is new (999 to 1,000) fades in and the rest glide to make room.
//   - Rate limit: when more than two updates land within a second, the digits swap at once. A roll that never
//     finishes reads worse than none.
//   - Reduced motion: a changed digit crossfades in place over --motion-duration-fast, no roll (DS-ANIMATION-004).
//   - The first value shows without motion.
//   - Screen readers: the visual digits are aria-hidden. A visually hidden copy carries the value. With `live` (the
//     default) it is a polite status that announces the value once, after updates settle for ANNOUNCE_AFTER_MS.
//     Turn `live` off for a figure derived from something the person is typing, which announces itself.
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { keyedNumberChars, withinRateLimit } from "@/lib/motion-logic"
import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

/** Updates allowed per second before the digits stop rolling (motion-morphs.md: about two). */
const MAX_ROLLS_PER_SECOND = 2
/** How long updates must pause before the status announces the value. Not a motion token: it is not an animation. */
const ANNOUNCE_AFTER_MS = 1000

type NumberRollProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  locale?: string
  /** Intl.NumberFormat options: currency, fraction digits, compact notation and so on. */
  format?: Intl.NumberFormatOptions
  /** Announce the settled value in a polite status. Default true. */
  live?: boolean
}

function NumberRoll({ value, locale, format, live = true, className, ...props }: NumberRollProps) {
  const reduced = useReducedMotion() === true
  const chars = keyedNumberChars(value, locale, format)
  const text = chars.map((c) => c.char).join("")

  // Direction and rate limit are read once per new value, during render, so the entering digit gets them.
  const seen = React.useRef<{ value: number; times: number[]; dir: 1 | -1; roll: boolean }>({ value, times: [], dir: 1, roll: false })
  if (seen.current.value !== value) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now()
    const s = seen.current
    seen.current = {
      value,
      dir: value >= s.value ? 1 : -1,
      roll: withinRateLimit(s.times, now, MAX_ROLLS_PER_SECOND),
      times: [...s.times.filter((t) => now - t < 1000), now],
    }
  }
  const { dir, roll } = seen.current

  const [announced, setAnnounced] = React.useState(text)
  React.useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(() => setAnnounced(text), ANNOUNCE_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [text, live])

  const t = { duration: roll ? motionDuration.fast : 0, ease: motionEase.standard }
  const fade = { duration: roll ? motionDuration.fast : 0, ease: motionEase.standard }
  const glide = reduced || !roll ? false : ("position" as const)
  const from = reduced ? { opacity: 0 } : { y: `${dir * 100}%` }
  const to = reduced ? { opacity: 1 } : { y: "0%" }
  const away = reduced ? { opacity: 0 } : { y: `${dir * -100}%` }

  return (
    <span data-slot="number-roll" className={cn("inline-flex tabular-nums", className)} {...props}>
      <span aria-hidden="true" className="relative inline-flex whitespace-pre">
        <AnimatePresence initial={false} mode="popLayout">
          {chars.map((c) => (
            <motion.span
              key={c.key}
              data-slot="number-roll-place"
              className="relative inline-flex overflow-hidden"
              layout={glide}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={fade}
            >
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={c.char}
                  data-slot="number-roll-char"
                  className="inline-block"
                  initial={from}
                  animate={to}
                  exit={away}
                  transition={t}
                >
                  {c.char}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
      {live ? (
        <span role="status" className="sr-only">{announced}</span>
      ) : (
        <span className="sr-only">{text}</span>
      )}
    </span>
  )
}

export { NumberRoll }
export type { NumberRollProps }
