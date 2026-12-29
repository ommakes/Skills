"use client"
// Vois AmountField. A large money amount the person types, where each keypress shows what it did (vois-components
// motion-morphs.md, section 3, Typed input; vois-components/behaviors/amount-field.json).
//
// Behavior:
//   - A real <input inputmode="decimal"> takes the typing, so the phone's own number keyboard opens and screen readers
//     read and edit a normal text field. It sits over the figure, transparent. The figure is drawn from the value and
//     is aria-hidden.
//   - The value is a plain string of digits with at most one "." ("1234.5"). Typing the locale's decimal sign or "."
//     adds the point. Anything else is ignored, as are digits past the currency's fraction digits or `maxDigits`.
//   - A paste replaces the value. It may carry the currency sign or code and group separators ("$1,234.50").
//   - Digits are keyed by the order they were typed (keyedTypedChars, motion-logic.md), so appending a digit adds one
//     key. Only that digit moves: it rises into place from below inside its own mask over --motion-duration-fast with
//     --motion-ease-standard. A deleted digit drops out of the same mask. A digit replaced at the same key rolls.
//   - Group separators and the decimal point are their own elements. A new one enters like a digit; one that exists
//     glides to its new place as the digits around it move. The figure stays centred and its characters glide.
//   - Fit to width: the figure scales down as it grows so it stays inside the field, never below `minScale`
//     (fitScale, motion-logic.md). The scale follows the content and the field's width continuously.
//   - Empty, it shows a muted 0. The currency symbol sits where the locale puts it.
//   - `max`: a value over it sets aria-invalid and data-invalid. The field never shakes for it (DS-ANIMATION-010);
//     the caller changes the helper line and the action's look.
//   - Reduced motion: an entering or leaving digit crossfades in place over --motion-duration-fast, and the figure
//     re-centres and rescales at once (DS-ANIMATION-004).
//   - A polite status announces the formatted amount once the person pauses for ANNOUNCE_AFTER_MS, not each digit.
//
// Give it a name: a visible <label htmlFor> on the input's id, or aria-label. Describe the limit with
// aria-describedby pointing at the helper line.
import * as React from "react"
import { AnimatePresence, motion, usePresence, useReducedMotion } from "motion/react"

import { fitScale, keyedTypedChars } from "@/lib/motion-logic"
import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

/** How long typing must pause before the status announces the amount. Not a motion token: it is not an animation. */
const ANNOUNCE_AFTER_MS = 750

/** The digits and point the field keeps from what was typed, or null when the keypress should be ignored. */
export function cleanAmount(input: string, opts: { decimal: string; fractionDigits: number; maxDigits: number }): string | null {
  let out = ""
  let point = false
  let frac = 0
  let int = 0
  for (const ch of input) {
    if (ch >= "0" && ch <= "9") {
      if (point) { if (frac >= opts.fractionDigits) return null; frac++ }
      else { if (int >= opts.maxDigits) return null; int++ }
      out += ch
    } else if (ch === "." || ch === opts.decimal) {
      if (point || opts.fractionDigits === 0) return null
      point = true
      out += out === "" ? "0." : "."
    } else if (ch.trim() !== "") return null
  }
  // A leading zero goes when another digit follows it: "05" is 5, "0." stays.
  return out.replace(/^0+(?=\d)/, "")
}

/**
 * What a pasted amount means to the field, or null when it cannot be read for sure. It takes the currency's sign or
 * code, spaces and properly placed group separators ("$1,234.50"). A separator in the wrong place ("1,5" in en-US)
 * is not guessed at.
 */
export function pastedAmount(
  text: string,
  opts: { decimal: string; group: string; symbol: string; currency: string; fractionDigits: number; maxDigits: number },
): string | null {
  const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const spaced = (t: string) => t.replace(/\s+/g, " ")
  let t = spaced(text).replace(new RegExp(`^ ?(?:${esc(opts.symbol)}|${esc(opts.currency)}) ?| ?(?:${esc(opts.symbol)}|${esc(opts.currency)}) ?$`, "i"), "").trim()
  const group = spaced(opts.group)
  if (group) {
    // Thousands, or the Indian 12,34,567.
    const grouped = new RegExp(`^\\d{1,3}(?:${esc(group)}\\d{2,3})*${esc(group)}\\d{3}(?:${esc(opts.decimal)}\\d*)?$`)
    if (grouped.test(t)) t = t.split(group).join("")
  }
  return t === "" || t.includes(" ") ? null : cleanAmount(t, opts)
}

function currencyParts(locale: string | undefined, currency: string) {
  const f = new Intl.NumberFormat(locale, { style: "currency", currency })
  const parts = f.formatToParts(1.5)
  const at = parts.findIndex((p) => p.type === "currency")
  const first = parts.findIndex((p) => p.type === "integer")
  // Read from a long number, with grouping forced on, so that the group separator is there to read.
  const group = new Intl.NumberFormat(locale, { useGrouping: "always" } as unknown as Intl.NumberFormatOptions)
    .formatToParts(10000000)
    .find((p) => p.type === "group")?.value ?? ""
  return {
    symbol: parts[at]?.value ?? currency,
    before: at !== -1 && at < first,
    group,
    decimal: parts.find((p) => p.type === "decimal")?.value ?? ".",
    fractionDigits: f.resolvedOptions().maximumFractionDigits ?? 2,
  }
}

type AmountFieldProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "max"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** ISO 4217 code. Default "USD". */
  currency?: string
  locale?: string
  /** A value above this is invalid. */
  max?: number
  /** The most integer digits the field takes. Default 12. */
  maxDigits?: number
  /** The smallest the figure scales to as it grows. Default 0.5. */
  minScale?: number
}

function AmountField({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  currency = "USD",
  locale,
  max,
  maxDigits = 12,
  minScale = 0.5,
  className,
  onSelect,
  onPaste,
  ...props
}: AmountFieldProps) {
  const reduced = useReducedMotion() === true
  const [own, setOwn] = React.useState(defaultValue)
  const value = valueProp ?? own
  const money = currencyParts(locale, currency)
  const chars = keyedTypedChars(value, locale) ?? []
  const invalid = max !== undefined && value !== "" && Number(value) > max
  const formatted = value === "" ? "" : new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: value.includes(".") ? money.fractionDigits : 0, maximumFractionDigits: money.fractionDigits }).format(Number(value))

  // Slots made after the first paint animate in; the ones on screen at mount do not.
  const painted = React.useRef(false)
  React.useEffect(() => { painted.current = true }, [])

  const box = React.useRef<HTMLDivElement>(null)
  const figure = React.useRef<HTMLDivElement>(null)
  const [scale, setScale] = React.useState(1)
  React.useLayoutEffect(() => {
    const measure = () => {
      if (!box.current || !figure.current) return
      // offsetWidth ignores the transform, so this is the figure's own width at scale 1.
      setScale(fitScale(figure.current.offsetWidth, box.current.clientWidth, minScale))
    }
    measure()
    if (typeof ResizeObserver === "undefined" || !box.current) return
    const ro = new ResizeObserver(measure)
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [value, minScale, currency, locale])

  const [announced, setAnnounced] = React.useState(formatted)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setAnnounced(formatted), ANNOUNCE_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [formatted])

  const set = (next: string) => {
    if (valueProp === undefined) setOwn(next)
    onValueChange?.(next)
  }

  const fast = { duration: motionDuration.fast, ease: motionEase.standard }
  const now = reduced ? { duration: 0 } : fast
  const symbol = <span data-slot="amount-field-currency" className="inline-block">{money.symbol}</span>

  return (
    <div
      ref={box}
      data-slot="amount-field"
      data-invalid={invalid || undefined}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-[var(--radii-12)]",
        "text-[length:var(--font-size-huge-2x)] leading-[var(--line-height-huge-2x)] [font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)]",
        className,
      )}
    >
      <motion.div
        ref={figure}
        aria-hidden="true"
        data-slot="amount-field-figure"
        className={cn("relative inline-flex items-baseline whitespace-pre tabular-nums", value === "" && "text-[color:var(--text-secondary)]")}
        style={{ originX: 0.5, originY: 0.5 }}
        animate={{ scale }}
        transition={now}
      >
        {money.before && symbol}
        <AnimatePresence initial={false} mode="popLayout">
          {chars.map((c) => (
            <Slot key={c.key} char={c.char} appear={painted.current} reduced={reduced} />
          ))}
        </AnimatePresence>
        {!money.before && <>{" "}{symbol}</>}
      </motion.div>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        data-slot="amount-field-input"
        aria-invalid={invalid || undefined}
        className="absolute inset-0 h-full w-full cursor-text rounded-[var(--radii-12)] bg-transparent text-transparent caret-transparent selection:bg-transparent focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[color:var(--border-state-focus)]"
        value={value}
        onChange={(e) => {
          const next = cleanAmount(e.target.value, { decimal: money.decimal, fractionDigits: money.fractionDigits, maxDigits })
          if (next !== null) set(next)
        }}
        onPaste={(e) => {
          onPaste?.(e)
          if (e.defaultPrevented || e.currentTarget.readOnly) return
          // A paste is a whole amount, so it replaces what is there: the figure has no caret to paste at.
          const next = pastedAmount(e.clipboardData.getData("text/plain"), { ...money, currency, maxDigits })
          if (next === null) return
          e.preventDefault()
          set(next)
        }}
        onSelect={(e) => {
          // The figure has no caret, so typing always happens at the end.
          const el = e.currentTarget
          const end = el.value.length
          if (el.selectionStart !== end || el.selectionEnd !== end) el.setSelectionRange(end, end)
          onSelect?.(e)
        }}
        {...props}
      />
      <span role="status" className="sr-only">{announced}</span>
    </div>
  )
}

// One character. The outer span holds the place and glides; the inner span moves inside its mask. A slot that is
// leaving (a deleted digit) drops its character out of the mask, then tells AnimatePresence it can go.
function Slot({ char, appear, reduced }: { char: string; appear: boolean; reduced: boolean }) {
  const [present, safeToRemove] = usePresence()
  const t = { duration: motionDuration.fast, ease: motionEase.standard }
  const below = reduced ? { opacity: 0, y: "0%" } : { opacity: 1, y: "100%" }
  const above = reduced ? { opacity: 0, y: "0%" } : { opacity: 1, y: "-100%" }
  return (
    <motion.span
      data-slot="amount-field-char"
      className="relative inline-flex overflow-hidden"
      layout={reduced ? false : "position"}
      transition={t}
    >
      <AnimatePresence initial={appear} mode="popLayout">
        <motion.span
          key={char}
          className="inline-block"
          variants={{ below, shown: { opacity: 1, y: "0%" }, above }}
          initial="below"
          animate={present ? "shown" : "below"}
          exit="above"
          transition={t}
          onAnimationComplete={() => { if (!present) safeToRemove?.() }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  )
}

export { AmountField }
export type { AmountFieldProps }
