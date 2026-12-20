<!-- GENERATED from behaviors/tooltip.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Tooltip behavior

Name a control, or add a short plain-text hint, when the pointer rests on it or keyboard focus reaches it.

**Use something else when:**

- Popover: The content has a link, a button or anything else to interact with.
- HoverCard: The content is a rich preview of a link.
- Text beside the control: The information is needed to finish the task, including on a touch screen.

**Basis:** radix-ui, checked 2026-12-19. Behaviors come from the Tooltip page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| TooltipProvider | no | Shares timing across the tooltips inside it. A Tooltip with none above makes its own. |
| Tooltip | yes | The root. Holds the open state. |
| TooltipTrigger | yes | The control the tooltip names or describes. It must take focus. |
| TooltipContent | yes | The hint, with the tooltip role. It is in the page only while open. |

## Interaction

- **BHV-TOOLTIP-001** `native` Hovering the trigger or reaching it with Tab shows the tooltip. It stays open while the pointer moves onto it.
- **BHV-TOOLTIP-002** `native` The tooltip opens after the pointer rests on the trigger for a short delay. Keyboard focus opens it at once. Wrap the page in one TooltipProvider, so every tooltip shares the timing and the next one opens at once after one closes. Pass delayDuration to one Tooltip to change only that one.
- **BHV-TOOLTIP-003** `native` Pressing the trigger closes the tooltip, so it does not cover what the press changed.
- **BHV-TOOLTIP-004** `native` On a touch screen, a tap on the trigger only presses it, and the tooltip stays closed. (DS-A11Y-029)
- **BHV-TOOLTIP-005** `supply` An info button whose only job is the tip opens and closes it on a press, with a finger, a mouse or the keyboard. Radix Tooltip has no toggle mode. Use a Popover for a tip that opens on a press.
- **BHV-TOOLTIP-006** `native` Only one tooltip is open at a time.
- **BHV-TOOLTIP-007** `native` The tooltip flips to the other side when there is no room, and shifts to stay on screen.
- **BHV-TOOLTIP-008** `native` Scrolling closes the tooltip.
- **BHV-TOOLTIP-009** `supply` A tooltip can be turned off while its trigger keeps working. Radix has no disabled prop. Control open, or render the trigger without the Tooltip.
- **BHV-TOOLTIP-010** `supply` A tooltip that explains why an action is unavailable sits on a control that stays in the tab order and reports itself unavailable. A natively disabled button gets no pointer or focus events, so its tooltip never shows. Use aria-disabled on the Button. (DS-A11Y-029)

## Keyboard

- **BHV-TOOLTIP-011** `native` Tab onto the trigger opens the tooltip, and focus leaving it closes it.
- **BHV-TOOLTIP-012** `native` Escape closes the tooltip and leaves focus on the trigger, without closing a dialog or menu around it.

## State

- **BHV-TOOLTIP-013** `native` The tooltip fades and grows from its trigger. Under reduced motion it only fades, in place. Radix marks a keyboard-focus open and a skip-delay open the same way (instant-open), so the fade plays on both. A move to the next tooltip skips the delay, not the fade. (DS-ANIMATION-004, DS-ANIMATION-006)

## Accessibility

- **BHV-TOOLTIP-014** `native` The tooltip describes its trigger while it is open.
- **BHV-TOOLTIP-015** `supply` An icon-only trigger has a name of its own. The tooltip adds a description and never stands in for the name. Radix only describes. Give the trigger an aria-label with the same text as the tooltip. (DS-ICON-005, DS-A11Y-007)
- **BHV-TOOLTIP-016** `native` The trigger takes keyboard focus. With asChild the child must take focus itself, such as a Button, not a span or an icon. (DS-A11Y-029)
- **BHV-TOOLTIP-017** `supply` The tooltip holds plain text only.

## Common mistakes

- **BHV-TOOLTIP-018** `supply` Do not hide anything a person needs in a tooltip. On a touch screen it never opens. (DS-A11Y-029)
- **BHV-TOOLTIP-019** `supply` Do not put links or buttons in a tooltip. Use a Popover.
- **BHV-TOOLTIP-020** `supply` Do not put a tooltip on a natively disabled button. (DS-A11Y-029)
- **BHV-TOOLTIP-021** `supply` Do not use a title attribute in place of a tooltip.
