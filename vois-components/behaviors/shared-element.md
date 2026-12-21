<!-- GENERATED from behaviors/shared-element.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# SharedElement behavior

Keep one element's identity while it moves between two states, so its position, size, corner radius and content change as one move: a row that becomes a detail header, a button that becomes a panel.

**Use something else when:**

- Handoff: A small pending indicator, such as a spinner, goes on to where a result will show after its surface closes.
- TextMorph or IconMorph: Only a label or an icon changes, in the same place.
- A crossfade: The two states hold different content that only shares a shape (motion.md, Shared element row).

**Basis:** Vois, checked 2026-12-21. Written with the component on the checked date, from motion-morphs.md section 2 and motion-context.md section 1. Built on Motion's layoutId. Type-checked in strict mode. The browser tests in registry/scripts/motion-components.test.mjs cover the motion and were not run here, because this environment has no Chromium. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| SharedElement | yes | The element. Props: id (the identity both copies share), travel (small: --motion-duration-base, the default; large: --motion-duration-slow, for cards, sheets and headers), radius (a radius token such as radii-16, or full; give it on both copies) and onArrive. Any div prop. |
| SharedElementContent | no | The inside. It keeps text and icons from stretching while the box changes size. Props: state, a key for the content; when it changes, the old content fades out as the new fades in. |
| SharedElementGroup | no | A scope for ids, so the same id in another part of the page does not collide. Props: id. |

## State

- **BHV-SHARED-ELEMENT-001** `native` When one copy leaves and the other arrives in the same update, the element travels from the old box to the new one, position and size together, with transform only. (DS-MOTION-003)
- **BHV-SHARED-ELEMENT-002** `native` travel small runs over --motion-duration-base and travel large over --motion-duration-slow, both with --motion-ease-standard. (DS-MOTION-001, DS-MOTION-002)
- **BHV-SHARED-ELEMENT-003** `native` The corner radius follows the move when both copies give a radius token. A radius from a class or a var() does not follow: Motion cannot read it.
- **BHV-SHARED-ELEMENT-004** `native` A change during the move wins and continues from where the element is on screen. (DS-MOTION-006)
- **BHV-SHARED-ELEMENT-005** `native` With no other copy to travel from, the element fades in at its place over --motion-duration-fast. On the page's first render it appears with no motion.
- **BHV-SHARED-ELEMENT-006** `native` Under reduced motion nothing travels or scales. The new copy fades in at its place over --motion-duration-fast. (DS-ANIMATION-004)
- **BHV-SHARED-ELEMENT-007** `native` Text and icons inside SharedElementContent keep their shape while the box changes size, and content that differs between the states crossfades.
- **BHV-SHARED-ELEMENT-008** `differs` A copy that leaves with no copy arriving leaves at once. Wrap it in AnimatePresence with an exit fade over --motion-duration-fast when it can leave with nowhere to go.

## Accessibility

- **BHV-SHARED-ELEMENT-009** `supply` Moving the element does not move focus. Move focus to the new state's heading after the change, and back to the element that opened it on Back. The shared-element page shows both. (DS-A11Y-038)

## Common mistakes

- **BHV-SHARED-ELEMENT-010** `supply` Do not render both copies at once. Render one, and swap them in one update. A warning in the console names an id with two copies on screen.
- **BHV-SHARED-ELEMENT-011** `supply` Do not move more than one shared element at a time, except a pair that reads as one, such as an amount and its unit. (DS-MOTION-011)
- **BHV-SHARED-ELEMENT-012** `supply` Do not use travel large for a small element. The slow token is for cards, sheets and headers. (DS-MOTION-002)
