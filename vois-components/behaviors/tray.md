<!-- GENERATED from behaviors/tray.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Tray behavior

Walk the person through a short sequence of steps from the bottom of the screen, such as review then choose speed then confirm, while the screen they came from stays visible behind it.

**Use something else when:**

- Drawer: There is one step. A Tray with one step is a Drawer.
- A full page: The content is long, needs its own URL, or the person will stay in it.
- Stepper: The steps are a long form the person fills in and returns to.

**Basis:** Vois, checked 2026-12-22. Written with the component on the checked date, from motion-tray.md sections 1 and 2 (the grow from a button and the expand to a full screen were added in vois-components 1.70.0) and the helpers in motion-logic.md (vois-motion-logic). Type-checked in strict mode and rendered in jsdom (the step swap, Close turning to Back, the title, focus on the title after the swap, Back); the browser tests in registry/scripts/motion-components.test.mjs cover the motion and were not run here, because this environment has no Chromium. Not run on a phone or with a screen reader. The height move uses the clip-path approach, the first in motion-tray.md's order; the tray benchmark ran on desktop Chromium only.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Tray | yes | A bottom vois-drawer. Props: step, the value of the TrayStep to show; onBack, the header's Back; open, defaultOpen and onOpenChange, as on Drawer; trigger, a TrayTrigger if the tray opens from one inside it; origin, the button the tray grows out of (a ref or the element), such as a floating action button; relocate, a screen's primary button whose action the step repeats in its TrayFooter with the same label, which travels into the tray (use origin or relocate, not both). |
| header | yes | One icon button (Close on the first step, Back after) and the title, a TextMorph. The title is the dialog's title and takes focus after each swap. |
| TrayStep | yes | One step: value, title, optional description, full (the step fills the screen), and its content. |
| TrayFooter | no | The step's actions, stacked, the primary last in the markup and on top. |

## Interaction

- **BHV-TRAY-004** `native` The header button is Close on the first step and closes the tray, and Back on later steps and calls onBack. Its icon turns between the two.

## Keyboard

- **BHV-TRAY-008** `native` A step change made with the keyboard swaps at once, with no resize or fade. (DS-ANIMATION-003)

## Focus

- **BHV-TRAY-007** `native` Focus moves to the title after a swap ends, never during it.
- **BHV-TRAY-010** `native` It is a dialog: focus moves in when it opens, Escape and a tap on the backdrop close it, and focus returns to what opened it. (DS-MODAL-001)

## State

- **BHV-TRAY-001** `native` One sheet stays open while steps swap inside it. It never unmounts between steps. (DS-MOTION-004)
- **BHV-TRAY-002** `native` The height follows the new step: the bottom edge stays put and the top edge moves with an inset() clip over --motion-duration-base with --motion-ease-standard. (DS-MOTION-001, DS-MOTION-004)
- **BHV-TRAY-003** `native` The old step fades out while the new one fades in, in the same token. The old one leaves the flow, so the sheet measures only the new one. (DS-MOTION-003)
- **BHV-TRAY-005** `native` The title changes with the step, keeping the letters the two titles share.
- **BHV-TRAY-006** `native` A new step during a swap wins: the next move starts from the height on screen. (DS-MOTION-006)
- **BHV-TRAY-009** `native` Under reduced motion the height changes at once and the steps crossfade over --motion-duration-fast. (DS-ANIMATION-004)
- **BHV-TRAY-011** `native` While the height moves, the sheet keeps its shadow and top edge: a plate under the sheet draws them at the moving top edge, with the same corners, and goes when the move ends. The clip on DrawerContent still cuts the sheet's own shadow; the plate stands in for it. Growing out of a button keeps the button's look, so it has no plate.
- **BHV-TRAY-012** `native` With relocate, the screen's button carries over into the tray as its own button: it travels from its place to its place in the step's TrayFooter and takes that size and look over --motion-duration-base, while the sheet's top edge rises from the button's row and the header, content and secondary action fade in over the second half. Closing carries it back. The footer button is found by its label, so it must read the same as the screen's. When the tray's action differs, label it for what it does and use the label morph (TextMorph) instead.
- **BHV-TRAY-016** `native` With origin, the tray grows out of that button: the sheet starts as the button's box, corners and fill and grows to its own box over --motion-duration-base, and the step content fades in over the second half. (DS-MOTION-001, DS-MOTION-003)
- **BHV-TRAY-017** `native` The origin button is hidden while the tray is open. Closing the tray any way shrinks it back into the button first, then the button shows again and takes focus. (DS-A11Y-020)
- **BHV-TRAY-018** `native` When the origin is off screen or sits outside the area the tray will cover, the tray rises from the bottom edge instead.
- **BHV-TRAY-019** `native` A TrayStep with full fills the screen. Moving to or from it expands or shrinks the tray with the same clip over --motion-duration-slow, the top corners flattening or rounding as it goes. The drag handle hides and the step scrolls inside. (DS-MOTION-002)
- **BHV-TRAY-020** `native` Under reduced motion nothing grows: the tray fades in place and the origin button stays on screen. A full step resizes at once and the steps crossfade. (DS-ANIMATION-004)
- **BHV-TRAY-022** `native` Under reduced motion the button does not travel: the tray fades in place and the screen's button stays where it is. (DS-ANIMATION-004)

## Common mistakes

- **BHV-TRAY-013** `supply` Do not make two adjacent steps the same height. The change does not read. Change the content.
- **BHV-TRAY-014** `supply` Do not put more than one job in a step: one piece of content or one primary action.
- **BHV-TRAY-015** `supply` Do not open a second drawer or dialog from a step. Add a step instead. (DS-MODAL-006)
- **BHV-TRAY-021** `supply` Do not pass an origin that moves or scrolls away while the tray is open. The tray shrinks back to where the button is when it closes.
- **BHV-TRAY-023** `supply` Do not use relocate when the tray's button is a different action. Moving a button that then does something else misleads; label it for its action and morph the label instead.
