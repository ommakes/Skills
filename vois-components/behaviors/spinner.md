<!-- GENERATED from behaviors/spinner.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Spinner behavior

Show that a short action is running and its result will appear in place, such as a button submitting or a search running. It has no measurable end.

**Use something else when:**

- Skeleton: Content is loading into a layout you know, such as a page, a list or a card.
- Progress: The work has a real percentage or step count to show.
- Button with loading: The spinner belongs inside a Button. Set the Button's loading prop instead of placing a Spinner in it.

**Basis:** Vois, checked 2026-12-21. Spinner is outside the Notion UI SDK inventory, which has no Spinner page. Behaviors come from JOB-LOADING-STATE, LOOKALIKE-002, DS-A11Y-037, DS-ANIMATION-004 and DS-MOTION-001, checked against the Vois source on the checked date. The wait before it shows (400ms) and the least time a shown spinner stays (500ms) were chosen on 2026-12-21, after the decision to show nothing for short waits; the Button uses the same wait and locks at once. spinner.test.mjs checks the first render with a server render; the timers were checked by reading only. The spin keyframes were checked to ship by building spinner.tsx with the pinned Tailwind CLI 4.3.5. Not run in a browser or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Spinner | yes | An svg with one open arc that turns. Its color is currentColor, so it takes the text color around it. |
| status region | no | A span with role status and visually hidden text (the label). Rendered only when the Spinner stands alone, not when aria-hidden is set. |

## Interaction

- **BHV-SPINNER-006** `native` It is display only. It takes no clicks and no keyboard focus.
- **BHV-SPINNER-007** `native` Inside a Button, the Button's loading prop locks the button at once and shows the Spinner over the label after 400ms, keeping the width. Use the loading prop rather than placing a Spinner in the Button yourself. It waits and holds with the same 400ms and 500ms.

## State

- **BHV-SPINNER-001** `native` The arc turns once every --motion-duration-spin, at a steady speed, for as long as the Spinner is shown. (DS-MOTION-001)
- **BHV-SPINNER-002** `native` Under reduced motion the arc stays still. Nothing rotates. (DS-ANIMATION-004)
- **BHV-SPINNER-003** `native` It comes in three sizes: 16, 20 (the default) and 24, from the size tokens.
- **BHV-SPINNER-004** `native` Its color follows the text color around it, so it matches the control it sits in and shows in forced colors mode.
- **BHV-SPINNER-005** `native` A wait shorter than 400ms shows no spinner, so a quick action does not flash it. Until then the Spinner keeps its space but is invisible. delay={0} shows it at once. Use that only where something else already waited.
- **BHV-SPINNER-017** `native` A spinner that did appear stays at least 500ms, so it does not blink off a moment after it shows. This holds only when you drive the Spinner with useDelayedLoading and render <Spinner delay={0} /> while it is true. A parent that unmounts the Spinner the moment loading ends removes it at once.

## Accessibility

- **BHV-SPINNER-008** `native` A Spinner that stands alone tells screen readers what is loading, in a polite live region. (DS-A11Y-037)
- **BHV-SPINNER-009** `differs` The spoken text names what is loading, such as "Loading orders". The default says only "Loading". Pass label with what is loading whenever the page has more than one thing that could be. (DS-A11Y-037)
- **BHV-SPINNER-010** `native` The loading message is announced when the spinner appears. With delay={0} the status mounts already filled, which not every screen reader announces. Where that announcement must be heard, keep one role status element mounted and change its text, or set aria-busy on the region that is loading. (DS-A11Y-037)
- **BHV-SPINNER-011** `native` The arc itself is hidden from screen readers, so only the text is read.
- **BHV-SPINNER-012** `native` With aria-hidden set, the Spinner renders the bare svg and no status, for a place where something else already announces the wait.

## Common mistakes

- **BHV-SPINNER-013** `supply` Do not spin an icon by hand, such as Loader2 with animate-spin. Use the Spinner, or the Button's loading prop inside a Button. (DS-COMPONENT-001, DS-ANIMATION-004)
- **BHV-SPINNER-014** `differs` Do not pass aria-label to name the Spinner. It lands on the hidden svg and is never read. Use the label prop.
- **BHV-SPINNER-015** `supply` Do not set aria-hidden on a Spinner that is the only sign of loading. Nothing is announced then. (DS-A11Y-037)
- **BHV-SPINNER-016** `supply` Do not use a full-page spinner for a page or a list that is loading. Show a skeleton of the layout instead.
- **BHV-SPINNER-018** `supply` Do not leave a Spinner's own delay on when useDelayedLoading already waited. Pass delay={0}, or the wait adds up to 800ms.
