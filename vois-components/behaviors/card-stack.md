<!-- GENERATED from behaviors/card-stack.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# CardStack behavior

Show a pile of cards, such as a wallet, where each card behind peeks out above the next, a press brings a card to the front, and the front card opens into the header of its detail as one element.

**Use something else when:**

- SharedElement: One element moves between two states and there is no pile to reorder.
- A list or a grid: People compare or scan many items. A stack shows one item whole and hides most of the rest.
- Carousel: People swipe through items side by side.

**Basis:** Vois, checked 2026-12-22. Written with the component on the checked date, from motion-morphs.md sections 2 and 7 and motion-context.md section 1. Built on vois-shared-element, so each card is one Motion layoutId. The browser tests in registry/scripts/motion-components.test.mjs cover the motion and were not run here, because this environment has no Chromium. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| CardStack | yes | The pile. Install vois-card-stack; import from @/components/ui/card-stack. Props: id (names the stack, string), cards ({ value: string; label: string }[], back to front; the last is in front), renderCard ((card) => ReactNode, the card's face; it gets the same { value, label }), onOrderChange ((order: string[]) => void: the values back to front, with the pressed card last), open (string \| null) and onOpenChange ((value: string \| null) => void), label (the stack's accessible name), radius (a radius token name such as "radii-16", the default) and cardClassName (each card's box: a string, or (card) => string). |
| CardStackHeader | yes | The open card, drawn where the detail's header goes. Props: stack (the CardStack's id), value (the open card), radius, removing (folds the card away where it is), onRemoved (called when the fold ends), and any div prop. Give it the same box classes as the card. Put the detail above the stack in the same column, so the stack sits below it, dimmed, while the card is open; the card page and the stack never overlap. |

## Interaction

- **BHV-CARD-STACK-002** `native` Pressing a card behind brings it to the front. It rises to the front place and the cards in between each step back one place, over --motion-duration-base. Enter and Space do the same, and focus stays on the card. (DS-MOTION-001)
- **BHV-CARD-STACK-003** `native` Pressing the front card opens it: onOpenChange gets its value.
- **BHV-CARD-STACK-016** `supply` Actions in the detail that open a tray, such as Send, grow the tray out of their own button with Tray's origin. A confirm for removing the card is an AlertDialog, not a tray (JOB-CONFIRM-DESTRUCTIVE). The card-stack page shows Send growing its tray and Remove card asking in an AlertDialog. Escape closes the tray or dialog first, then the detail.

## Focus

- **BHV-CARD-STACK-015** `native` When a card that was removed while open closes, focus goes to the new front card, and the cards behind come back to full strength.

## State

- **BHV-CARD-STACK-001** `native` Each card behind shows a strip as tall as --hit-area-min above the next, so the strip is a full-size tap target. The card in front shows whole. (DS-A11Y-001)
- **BHV-CARD-STACK-004** `native` An open card leaves the stack and travels into CardStackHeader as one element, position, size and corner radius together, over --motion-duration-slow with --motion-ease-standard. One copy is on screen in every frame. (DS-MOTION-002, DS-MOTION-003)
- **BHV-CARD-STACK-005** `native` While a card is open, the cards behind close the gap, dim to half strength and drop back 4%, and cannot be pressed. The cards behind move as context, not as a second shared element (motion-context.md section 1, Container expansion). No blur. (DS-MOTION-011)
- **BHV-CARD-STACK-006** `native` Closing carries the card home to the front of the stack over --motion-duration-slow, and focus returns to it. (DS-A11Y-038)
- **BHV-CARD-STACK-007** `native` A press during a move wins and continues from where the cards are on screen. (DS-MOTION-006)
- **BHV-CARD-STACK-008** `native` Under reduced motion nothing travels or scales. A card that changes place fades in at its new place, the header fades in at its place, and the cards behind only dim, all over --motion-duration-fast. (DS-ANIMATION-004)
- **BHV-CARD-STACK-014** `native` With removing set, the open card folds away where it is: it shrinks to 90% and fades out over --motion-duration-base, then onRemoved is called. Under reduced motion it only fades, over --motion-duration-fast. (DS-MOTION-001, DS-ANIMATION-004)

## Accessibility

- **BHV-CARD-STACK-009** `supply` The detail is yours: move focus to its heading when it opens (tabIndex -1, and keep a focus-visible ring on it rather than outline-none), and give it a Back button and Escape that call onOpenChange(null). The card-stack page shows all three. (DS-A11Y-038, DS-A11Y-003)
- **BHV-CARD-STACK-010** `native` Each card behind carries a hint, read after its name, that pressing it brings it to the front.

## Common mistakes

- **BHV-CARD-STACK-011** `supply` Do not render the open card in the stack and in the header at once. Render CardStackHeader only for the open value.
- **BHV-CARD-STACK-012** `supply` Do not shrink the peek below --hit-area-min to fit more cards. Use a list when there are too many to stack. (DS-A11Y-001)
- **BHV-CARD-STACK-013** `supply` Do not add a stagger to the cards that step back. They land together.
- **BHV-CARD-STACK-017** `supply` Do not remove a card on one press. Ask first in an AlertDialog (JOB-CONFIRM-DESTRUCTIVE), and set removing only once it is confirmed and the dialog has closed.
