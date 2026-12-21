"use client"
// Vois TextMorph. A one-line label or title that keeps the letters it shares with the next text and moves them,
// so Save becomes Saved and Review order becomes Submit order as one move (vois-components motion-morphs.md,
// section 1; vois-components/behaviors/text-morph.json).
//
// Behavior:
//   - The old and new text are split into grapheme clusters and aligned with alignLabels (motion-logic.md). Letters
//     in both travel to their new place (Motion layout, transform only). Letters only in the old text fade out and
//     rise by --motion-distance-short; letters only in the new text fade in from the same distance below. It all runs
//     in one --motion-duration-base with --motion-ease-standard (DS-MOTION-003: one token, old and new overlap).
//   - When alignLabels says the texts share too little (Continue to Pay $42), or either is over 48 graphemes, the
//     whole text crossfades in one grid cell instead, so the box keeps the larger size while both show.
//   - Reduced motion: every change crossfades in place over --motion-duration-fast, opacity only (DS-ANIMATION-004).
//   - A new text during a morph wins: it is aligned against the text being shown, and letters already leaving keep
//     leaving (DS-MOTION-006).
//   - Screen readers get the final text once, from a visually hidden copy. The moving letters are aria-hidden.
//
// Not covered yet: a number inside the label rolling by digit (motion-morphs.md section 1, item 7), and a title over
// about six words crossfading by rule. Keep labels short; the caller picks the words (righter).
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { alignLabels } from "@/lib/motion-logic"
import { motionDistance, motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

type Glyph = { id: number; char: string }
type Shown = { text: string; glyphs: Glyph[]; layer: number }

// Graphemes of one text, each with a fresh id. alignLabels of a text with itself is the grapheme split, at any length.
function fresh(text: string, next: () => number): Glyph[] {
  return alignLabels(text, text).ops.map((op) => ({ id: next(), char: op.char }))
}

/** The next shown state: shared letters keep their ids (they travel), new ones get fresh ids, or a new layer to crossfade. */
export function nextShown(prev: Shown, text: string, reduced: boolean, next: () => number): Shown {
  if (prev.text === text) return prev
  const { ops, morphs } = alignLabels(prev.text, text)
  if (reduced || !morphs) return { text, glyphs: fresh(text, next), layer: prev.layer + 1 }
  const glyphs: Glyph[] = []
  for (const op of ops) {
    if (op.kind === "stay") glyphs.push({ id: prev.glyphs[op.from!].id, char: op.char })
    else if (op.kind === "enter") glyphs.push({ id: next(), char: op.char })
  }
  return { text, glyphs, layer: prev.layer }
}

type TextMorphProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The text to show. A change morphs from the text on screen. */
  children: string
}

function TextMorph({ children, className, ...props }: TextMorphProps) {
  const reduced = useReducedMotion() === true
  const ids = React.useRef(0)
  const next = React.useCallback(() => ++ids.current, [])
  const [shown, setShown] = React.useState<Shown>(() => ({ text: children, glyphs: fresh(children, next), layer: 0 }))
  // Derived during render, so the new letters are on screen in the same frame as the new text.
  if (shown.text !== children) setShown(nextShown(shown, children, reduced, next))

  const morph = { duration: motionDuration.base, ease: motionEase.standard }
  const fade = { duration: reduced ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }
  const rise = reduced ? 0 : motionDistance.short

  return (
    <span data-slot="text-morph" className={cn("inline-grid align-baseline", className)} {...props}>
      <span aria-hidden="true" className="col-start-1 row-start-1 inline-grid">
        <AnimatePresence initial={false}>
          <motion.span
            key={shown.layer}
            data-slot="text-morph-layer"
            className="relative col-start-1 row-start-1 inline-flex whitespace-pre"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={fade}
          >
            <AnimatePresence initial={false} mode="popLayout">
              {shown.glyphs.map((g) => (
                <motion.span
                  key={g.id}
                  data-slot="text-morph-glyph"
                  className="inline-block whitespace-pre"
                  layout={reduced ? false : "position"}
                  initial={{ opacity: 0, y: rise }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -rise }}
                  transition={morph}
                >
                  {g.char}
                </motion.span>
              ))}
            </AnimatePresence>
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only">{children}</span>
    </span>
  )
}

export { TextMorph }
export type { TextMorphProps }
