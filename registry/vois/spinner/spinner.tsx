"use client"

// Vois Spinner: one open arc turning in a circle. Use it instead of a hand-rolled spinning icon
// (vois-components LOOKALIKE-002). The Button's `loading` prop uses it, waiting with useDelayedLoading.
//
// One turn takes --motion-duration-spin (vois-tokens DS-MOTION-001). Under reduced motion the arc stays
// still (DS-ANIMATION-004). The color is currentColor; sizes use the size tokens.
//
// Short waits show nothing. The Spinner keeps its space but stays invisible for `delay` (SPINNER_DELAY, 400ms),
// so an action that finishes sooner never flashes it. Standalone, its status region mounts empty and gets its
// text when the arc appears, so screen readers hear it then. Pass delay={0} where something else already waited.
// To also keep a spinner that did appear on screen for SPINNER_MIN_DURATION (500ms), so it never blinks off
// a moment after it shows, drive it with useDelayedLoading(loading) and render <Spinner delay={0} /> while it
// is true. These are wait thresholds, not animation timings, so they are numbers here, like the Button's
// announcement delay.
//
// The arc's geometry is from "Arc" in loading-dev (https://loading.dev/spinners/arc):
//   MIT License. Copyright (c) 2026 Jakub Krehel.
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
//   associated documentation files (the "Software"), to deal in the Software without restriction,
//   including without limitation the rights to use, copy, modify, merge, publish, distribute,
//   sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions: The above copyright notice and this
//   permission notice shall be included in all copies or substantial portions of the Software.
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
//   NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
//   NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
//   OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
//   CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const spinnerVariants = cva(
  "shrink-0 animate-[spin_var(--motion-duration-spin)_linear_infinite] motion-reduce:animate-none",
  {
    variants: {
      size: {
        sm: "size-[var(--size-icon-small)]",
        default: "size-[var(--size-20)]",
        lg: "size-[var(--size-icon-medium)]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type SpinnerProps = Omit<React.ComponentProps<"svg">, "children"> &
  VariantProps<typeof spinnerVariants> & {
    /** Text for screen readers when the spinner stands alone, naming what is loading ("Loading orders"). An aria-label
     *  is read the same way; label wins. Defaults to "Loading". Ignored when aria-hidden is set. */
    label?: string
    /** How long, in ms, the spinner waits before it shows. Defaults to SPINNER_DELAY. 0 shows it at once. */
    delay?: number
  }

/** A wait shorter than this shows no spinner. */
const SPINNER_DELAY = 400
/** A spinner that appeared stays at least this long. */
const SPINNER_MIN_DURATION = 500

// A number of ms that is not finite or is below 0 is read as the default, never as "wait forever".
const ms = (value: unknown, fallback: number) => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback)

// True once `delay` has passed since mount. With no wait it is true from the first render.
function useShownAfter(delay: number) {
  const [shown, setShown] = React.useState(delay === 0)
  React.useEffect(() => {
    if (delay === 0) {
      setShown(true)
      return
    }
    setShown(false)
    const timer = window.setTimeout(() => setShown(true), delay)
    return () => window.clearTimeout(timer)
  }, [delay])
  return shown
}

/**
 * Whether to show a spinner for `loading`: false until loading has lasted `delay`, then true, and once true it
 * stays true for at least `minDuration`, even if loading ends sooner. Render <Spinner delay={0} /> while it is true.
 */
function useDelayedLoading(
  loading: boolean,
  { delay = SPINNER_DELAY, minDuration = SPINNER_MIN_DURATION }: { delay?: number; minDuration?: number } = {}
) {
  const wait = ms(delay, SPINNER_DELAY)
  const hold = ms(minDuration, SPINNER_MIN_DURATION)
  const [show, setShow] = React.useState(false)
  const shownAt = React.useRef(0)
  React.useEffect(() => {
    if (loading) {
      if (show) return
      const timer = window.setTimeout(() => {
        shownAt.current = Date.now()
        setShow(true)
      }, wait)
      return () => window.clearTimeout(timer)
    }
    if (!show) return
    const left = hold - (Date.now() - shownAt.current)
    if (left <= 0) {
      setShow(false)
      return
    }
    const timer = window.setTimeout(() => setShow(false), left)
    return () => window.clearTimeout(timer)
  }, [loading, show, wait, hold])
  return show
}

function Spinner({ className, size, label, delay, "aria-label": ariaLabel, ...props }: SpinnerProps) {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true"
  // aria-label would land on the hidden svg and never be read, so it is taken as the label. label wins over it.
  const spoken = label ?? ariaLabel ?? "Loading"
  const shown = useShownAfter(ms(delay, SPINNER_DELAY))
  const svg = (
    <svg
      data-slot="spinner"
      data-shown={shown ? "true" : "false"}
      viewBox="0 0 24 24"
      fill="none"
      className={cn(spinnerVariants({ size }), !shown && "invisible", className)}
      {...props}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="18 44.8" strokeLinecap="round" />
    </svg>
  )
  if (hidden) return svg
  // Standalone: a status region with real text, which screen readers read more reliably than a label on
  // the svg. It mounts empty and gets its text when the arc shows, because a region mounted already filled
  // may not be announced. With delay={0} there is no empty first render: keep a role="status" element mounted
  // and change its text if that announcement must be heard.
  return (
    <span data-slot="spinner-status" role="status" className="inline-flex">
      {svg}
      <span className="sr-only">{shown ? spoken : ""}</span>
    </span>
  )
}

export { Spinner, spinnerVariants, useDelayedLoading, SPINNER_DELAY, SPINNER_MIN_DURATION }
