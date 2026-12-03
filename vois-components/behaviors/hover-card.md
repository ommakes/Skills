<!-- GENERATED from behaviors/hover-card.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Hover card behavior

A hover card shows a small preview of where a link leads, such as a person's profile, while the link itself keeps working as a normal link.

**Use something else when:**

- Tooltip: you need a tip on a button
- Popover: the content opens with a press

**Basis:** radix-ui, checked 2026-12-03. Behaviors come from the Hover Card page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix source on the checked date. Rows that say a real browser were also run in Chromium with Playwright 1.63, on a clock the page could not move, with a link and a card built from the vois item.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| HoverCard (root) | yes | Holds the open state, and the openDelay and closeDelay props. |
| HoverCardTrigger | yes | The link itself, an a element, so give it an href. Pressing it follows the link. |
| HoverCardContent | yes | The preview shown beside the link. |
| HoverCardArrow | no | In vois-hover-card this is the arrow prop on HoverCardContent, on by default. It points at the middle of the link from the side the card landed on, and follows the card after a flip. |

## Interaction

- **BHV-HOVER-CARD-001** `native` Resting the pointer on a link opens its preview after a short pause. Moving the pointer away closes it after a brief grace period. Both are props on HoverCard.
- **BHV-HOVER-CARD-002** `native` The pointer can cross the gap between the link and the card without the card closing. This works by time, not by shape. A pointer that takes longer than 300 ms to cross finds the card closing. See the row that asks about the safe polygon.
- **BHV-HOVER-CARD-003** `decide` Hover cards use the safe polygon: the shape is drawn again on each move, a pointer that stops inside it hands over after 50 ms, and there is no fixed close delay. Radix uses a 300 ms close delay and no shape. vois-safe-polygon exists and the menubar item uses it. Open: wire it into HoverCard, or keep the delay. The 50 ms comes from a design post that quotes a CHI 2015 study that was not checked here. Ask before changing it.
- **BHV-HOVER-CARD-004** `native` Pressing the link still follows it to its destination. Give the trigger an href. A trigger without one is not a link.
- **BHV-HOVER-CARD-005** `differs` On touch screens a tap follows the link without opening the preview, since there is no hover. Where a tap leaves the page, nobody sees the card. Where it does not, as with client-side routing, the card can open after the tap. To stop it, handle onFocus on the trigger and call event.preventDefault() for a tap, since Radix then skips its own handler. Not run in a browser.
- **BHV-HOVER-CARD-006** `supply` The card can be turned off for a link, leaving a plain link with no preview. Radix has no disabled prop. Render the link without HoverCard.
- **BHV-HOVER-CARD-007** `supply` A feed or list can share a single card among many links, with only the link that opened it marked as active. Each HoverCard in Radix owns one trigger. Render one per link, or build the sharing yourself.
- **BHV-HOVER-CARD-008** `native` The card flips to the other side and shifts along the link when there is not enough room, so it stays on screen.

## Keyboard

- **BHV-HOVER-CARD-009** `native` Tabbing to a link opens its preview after the same pause as hovering, so moving quickly through links does not flash a card at every stop.
- **BHV-HOVER-CARD-010** `differs` With the card open, pressing Tab again moves focus into the card, and tabbing past its end continues on to the page after the link. A card can contain links of its own, and focus can move into them from the trigger link. A keyboard user cannot reach anything in a Radix hover card. Put nothing in it that is not also on the page the link goes to. If the card must hold links, use a Popover.
- **BHV-HOVER-CARD-011** `native` Pressing Enter on the link follows it.
- **BHV-HOVER-CARD-012** `native` Pressing Escape closes the card and leaves focus on the link.

## Focus

- **BHV-HOVER-CARD-013** `differs` Focus leaving the card closes it. Focus never enters a Radix card, so what closes it is the link losing focus, after the 300 ms delay.

## State

- **BHV-HOVER-CARD-014** `native` The trigger that opened the card is marked as open, and the card is marked open or closed.
- **BHV-HOVER-CARD-015** `differs` Every opening and closing carries a stated reason, such as hovering the trigger, focusing it, focus leaving, pressing Escape or pressing outside, and a change can be cancelled before it happens. There is no reason. To refuse a change, control the open prop and ignore it.
- **BHV-HOVER-CARD-016** `native` The card stays mounted until its closing animation finishes.
- **BHV-HOVER-CARD-017** `supply` A callback runs once the closing transition is complete. Radix has no such callback. Listen for animationend on the content.

## Accessibility

- **BHV-HOVER-CARD-018** `supply` The card is a preview beside a link, not a dialog. Everything inside it should also be reachable from the page the link goes to, since touch and screen reader users may never open it. hover-card.tsx says the same in its header comment. Nothing checks it, so check it when you write the card's content.

## Common mistakes

- **BHV-HOVER-CARD-019** `supply` Do not put content only inside the card that cannot be reached from the page the link goes to. Touch and screen reader users may never open the card.
