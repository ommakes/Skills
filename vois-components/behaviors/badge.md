<!-- GENERATED from behaviors/badge.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Badge behavior

A short label on a piece of content that gives its status or category, such as Draft, Paid or Design. It is read, not pressed.

**Use something else when:**

- Button: Pressing it does something. A badge that runs an action reads as a label and hides the action.
- Chip (a Badge with a separate dismiss Button): The person can apply and remove the label, or it is an active filter they can clear.
- Alert or Toast: The status is a message about the page or an action, not a label on one item.

**Basis:** Vois, checked 2026-12-21. Badge is outside the Notion UI SDK inventory, which has no Badge page. Behaviors come from JOB-LABEL-CONTENT, the DS-A11Y, DS-SHAPE and DS-COLOR rules and the item's own design notes (the Figma Labels and Status Labels sets), checked against the Vois source on the checked date. Contrast of each hue was not measured here. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Badge | yes | A span with the label text. With asChild it renders its child instead, such as a link. |
| icon | no | An optional svg before or after the text, 12 (16 at lg) in the label's icon color. |

## Interaction

- **BHV-BADGE-001** `native` A plain Badge is display only. It takes no clicks and no keyboard focus.
- **BHV-BADGE-002** `native` A Badge that is a link or a button, through asChild, gets hover, pressed and focus states, with disabled winning over pressed and pressed over hover. (DS-A11Y-002)
- **BHV-BADGE-003** `differs` A Badge that is a link or a button has a hit area of at least --hit-area-min, and --hit-area-coarse on a coarse pointer. On touch the hit area stays 44, not 48. Add the coarse step to the ::after layer, or give the link more room around it. (DS-A11Y-001)
- **BHV-BADGE-004** `differs` A disabled Badge link cannot be followed. Pointer clicks stop, but Tab and Enter still follow the link. Remove href (and stop the click) when the link is disabled, or render a span.

## State

- **BHV-BADGE-005** `native` It comes in three styles, solid, soft and outline, in the 16 label hues and the status colors info, positive, warning, negative, neutral, accent and aux. (DS-COLOR-008)
- **BHV-BADGE-006** `native` The shadcn names still work: default is solid accent, secondary is soft gray, destructive is soft negative and outline is a gray edge, unless a color is given.
- **BHV-BADGE-007** `native` Two sizes: 20 tall with 12/16 medium text, and lg at 24 tall with 14/20 semibold text. The shape is a pill. (DS-SHAPE-002)
- **BHV-BADGE-008** `native` On a solid fill the text and icon take the on-solid color Figma picks for that hue, light or dark.
- **BHV-BADGE-009** `native` The label stays on one line at its full width. It does not wrap, shrink or truncate. A long label can push past a narrow cell. Keep labels to a word or two.
- **BHV-BADGE-010** `supply` A badge whose text changes while the page is open, such as Saving to Saved, tells screen readers about the change. Badge is a plain span with no live region. Put the changing badge inside a polite role status element, or announce the change elsewhere.

## Accessibility

- **BHV-BADGE-011** `supply` The meaning is in the words. The color only repeats it. Badge does not check its content. Always write the status as text; never ship a color-only dot or an empty badge. (DS-COLOR-008)
- **BHV-BADGE-012** `supply` An icon in the badge that repeats the text is hidden from screen readers. Badge styles a child svg but sets no aria-hidden on it. Set aria-hidden on decorative icons; an icon-only badge needs a text name.
- **BHV-BADGE-013** `supply` A dismissible label (a chip) has its own remove Button with a name such as "Remove Design". Badge has no dismiss part. Place a Button with an aria-label next to the Badge text, never a button inside an asChild button.

## Common mistakes

- **BHV-BADGE-014** `supply` Do not make a badge the only way to run an action. Use a Button.
- **BHV-BADGE-015** `native` Do not put a sentence in a badge. It will not wrap.
- **BHV-BADGE-016** `supply` Do not nest a dismiss button inside a Badge that is itself a link or a button. Two controls in one is not reachable or named properly.
