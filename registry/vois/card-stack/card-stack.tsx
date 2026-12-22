"use client"
// Vois CardStack. A pile of cards, such as the cards in a wallet, where each one peeks out above the next, a press
// brings a card to the front, and the front card opens into the header of its detail as one element
// (vois-components motion-morphs.md section 7 "Stack and regroup" and section 2 "Shared element transfer";
// behaviors/card-stack.json).
//
// Behavior:
//   - Cards sit on top of each other. Each one behind shows a strip as tall as --hit-area-min above the next, so the
//     strip is a full-size tap target. The last card in `order` is in front and shows whole.
//   - Pressing a card behind brings it to the front: it rises to the front place and the cards in between each step
//     back one place. Pressing the front card opens it. Both are buttons, so Enter and Space do the same.
//   - Each card is drawn inside a SharedElement (vois-shared-element), so every move is one element changing place:
//     a reorder runs over --motion-duration-base, and opening runs over --motion-duration-slow (a card is a large
//     element, DS-MOTION-002), with --motion-ease-standard. A press during a move wins and continues from where the
//     cards are on screen (DS-MOTION-006).
//   - While a card is open, it leaves the stack and CardStackHeader draws it in the detail. The cards left behind
//     close the gap, dim and drop back 4%, and cannot be pressed until the card closes. Closing (onOpenChange(null))
//     carries the card home to the front of the stack and puts focus back on it.
//   - The detail is yours: render CardStackHeader with the open value where its header goes, move focus to the
//     detail's heading, and give it a Back button and Escape.
//   - Removing: set CardStackHeader's `removing`, and the open card folds away where it is (it shrinks to 90% and
//     fades over --motion-duration-base). In onRemoved, take it out of `cards` and close it. The cards behind come back
//     to full strength and focus goes to the new front card.
//   - Reduced motion: nothing travels or scales. A card that changes place fades in at its new place, the header fades
//     in at its place, both over --motion-duration-fast, and the cards behind only dim.
import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { SharedElement, SharedElementContent } from "@/components/ui/shared-element"
import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"

type Card = { value: string; label: string }

type CardStackProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Names this stack, so its cards' shared ids do not collide with another stack on the page. */
  id: string
  /** The cards, back to front. The last one is in front. */
  cards: readonly Card[]
  /** Draws one card's face. Without it the card shows its label. */
  renderCard?: (card: Card) => React.ReactNode
  /** Called with the new order, back to front, when a card behind is brought to the front. */
  onOrderChange: (order: string[]) => void
  /** The value of the open card, or null. */
  open: string | null
  /** Called with a value when the front card is pressed. Call it with null to close. */
  onOpenChange: (value: string | null) => void
  /** The stack's accessible name, such as "Cards". */
  label: string
  /** The corner radius token, such as "radii-16". It travels with the card into the header. */
  radius?: string
  /** Classes for each card's box: its background, border and size. Give the same to CardStackHeader. */
  cardClassName?: string | ((card: Card) => string)
}

const sharedId = (stack: string, value: string) => `card-stack-${stack}-${value}`

function CardStack({ id, cards, renderCard, onOrderChange, open, onOpenChange, label, radius = "radii-16", cardClassName, className, ...props }: CardStackProps) {
  const reduced = useReducedMotion() === true
  const buttons = React.useRef<Record<string, HTMLButtonElement | null>>({})
  // The card that is on its way home. It travels over the slow token, like the open, and then gets focus.
  // Worked out during render, so the card's first frame home already carries the slow timing.
  // A card that was removed while open has no home to go to, so focus goes to the new front card instead.
  const [returning, setReturning] = React.useState<string | null>(null)
  const [focusFront, setFocusFront] = React.useState(false)
  const [lastOpen, setLastOpen] = React.useState<string | null>(open)
  if (lastOpen !== open) {
    setLastOpen(open)
    const home = lastOpen && !open ? lastOpen : null
    const kept = home !== null && cards.some((c) => c.value === home)
    setReturning(kept ? home : null)
    if (home !== null && !kept) setFocusFront(true)
  }
  React.useEffect(() => {
    if (returning) buttons.current[returning]?.focus({ preventScroll: true })
  }, [returning])

  // Bringing a card to the front moves its list item to the end, and a moved element loses focus, so put it back.
  const refocus = React.useRef<string | null>(null)
  React.useLayoutEffect(() => {
    const el = refocus.current ? buttons.current[refocus.current] : null
    refocus.current = null
    if (el && document.activeElement !== el) el.focus({ preventScroll: true })
  }, [cards])

  const settled = React.useRef(false)
  React.useEffect(() => { settled.current = true }, [])

  const shown = cards.filter((c) => c.value !== open)
  const front = shown[shown.length - 1]?.value
  React.useEffect(() => {
    if (!focusFront) return
    setFocusFront(false)
    if (front) buttons.current[front]?.focus({ preventScroll: true })
  }, [focusFront, front])
  const classFor = (card: Card | undefined) => (!card ? undefined : typeof cardClassName === "function" ? cardClassName(card) : cardClassName)

  const press = (card: Card) => {
    if (card.value === front) return onOpenChange(card.value)
    if (buttons.current[card.value] === document.activeElement) refocus.current = card.value
    onOrderChange([...cards.filter((c) => c.value !== card.value).map((c) => c.value), card.value])
  }

  return (
    <div
      data-slot="card-stack"
      data-open={open ? "true" : undefined}
      className={cn("relative isolate", className)}
      {...props}
    >
      <ul
        aria-label={label}
        inert={open ? true : undefined}
        className="relative"
        style={{ paddingTop: `calc(var(--hit-area-min) * ${Math.max(shown.length - 1, 0)})` }}
      >
        {/* Holds the front card's height, since the cards themselves are placed over it. */}
        <li aria-hidden="true" className={cn("invisible", classFor(shown[shown.length - 1] ?? cards[0]))} />
        {shown.map((card, i) => (
          <li
            key={card.value}
            className="absolute inset-x-0"
            style={{ top: `calc(var(--hit-area-min) * ${i})`, zIndex: i + 1 }}
          >
            <SharedElement
              id={sharedId(id, card.value)}
              travel={card.value === returning ? "large" : "small"}
              radius={radius}
              data-card={card.value}
              data-front={card.value === front ? "true" : undefined}
              onArrive={card.value === returning ? () => setReturning(null) : undefined}
              className="overflow-hidden"
            >
              <motion.div
                // Under reduced motion a card that changes place fades in at its new place instead (motion-morphs.md
                // section 7): keying it by place remounts it there. Not on the first render.
                key={reduced ? `${card.value}-${i}` : card.value}
                initial={reduced && settled.current ? { opacity: 0 } : false}
                animate={{ opacity: open ? 0.5 : 1, scale: open && !reduced ? 0.96 : 1 }}
                transition={{ duration: reduced ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }}
              >
                <button
                  ref={(el) => { buttons.current[card.value] = el }}
                  type="button"
                  aria-describedby={card.value === front ? undefined : `${sharedId(id, card.value)}-hint`}
                  className={cn(
                    "block w-full text-left outline-none focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-[color:var(--border-state-focus)] focus-visible:outline-offset-[calc(var(--focus-ring-width)*-1)]",
                    classFor(card),
                  )}
                  onClick={() => press(card)}
                >
                  <SharedElementContent state="stack">{renderCard ? renderCard(card) : card.label}</SharedElementContent>
                  {card.value === front ? null : <span id={`${sharedId(id, card.value)}-hint`} className="sr-only">Brings it to the front</span>}
                </button>
              </motion.div>
            </SharedElement>
          </li>
        ))}
      </ul>
    </div>
  )
}

type CardStackHeaderProps = Omit<React.ComponentProps<typeof SharedElement>, "id" | "travel"> & {
  /** The CardStack's id. */
  stack: string
  /** The open card's value. */
  value: string
  /** True folds the card away in place: it shrinks to 90% and fades out over --motion-duration-base. */
  removing?: boolean
  /** Called when the fold ends. Take the card out of `cards` and close it here. */
  onRemoved?: () => void
}

/**
 * The open card, drawn where the detail's header goes. It travels there from the stack as one element. With
 * `removing`, it folds away where it is, and onRemoved tells you when to take it out of the stack.
 */
function CardStackHeader({ stack, value, radius = "radii-16", removing = false, onRemoved, className, children, ...props }: CardStackHeaderProps) {
  const reduced = useReducedMotion() === true
  const folded = reduced ? { opacity: 0, scale: 1 } : { opacity: 0, scale: 0.9 }
  return (
    <SharedElement id={sharedId(stack, value)} travel="large" radius={radius} data-card={value} data-removing={removing ? "true" : undefined} className="overflow-hidden" {...props}>
      <motion.div
        className={className}
        initial={false}
        animate={removing ? folded : { opacity: 1, scale: 1 }}
        transition={{ duration: reduced ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }}
        onAnimationComplete={removing ? onRemoved : undefined}
      >
        <SharedElementContent state="header">{children}</SharedElementContent>
      </motion.div>
    </SharedElement>
  )
}

export { CardStack, CardStackHeader }
export type { Card as CardStackCard }
