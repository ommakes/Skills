<!-- GENERATED from behaviors/text-morph.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# TextMorph behavior

Change a short label or title in place so the letters it keeps move to their new place, such as Save to Saved or Review order to Submit order, and the change reads as one edit.

**Use something else when:**

- Status button (motion-morphs.md section 8): A button shows working and done. A label, a spinner and a check are unrelated, so they crossfade in one grid cell.
- NumberRoll: Only a number changes. Digits roll by place; letters do not.
- Plain text: The text changes often or without the person's action, such as a live feed. Motion there is noise.

**Basis:** Vois, checked 2026-12-21. Written with the component on the checked date, from motion-morphs.md and the helpers in motion-logic.md, which the component imports from the registry's vois-motion-logic (generated from that doc). Type-checked in strict mode and rendered in jsdom (keys, ignored keypresses, the status text); the browser test in registry/scripts/text-morph.test.mjs covers the motion and was not run here, because this environment has no Chromium. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| TextMorph | yes | An inline-grid span. Its children is the text, a string. |
| layer | yes | aria-hidden. One per text while a crossfade runs, stacked in one grid cell so the box keeps the larger size. |
| glyph | yes | One span per grapheme cluster, keyed so a shared letter keeps its element and travels. |
| visually hidden text | yes | The final text, for screen readers. |

## State

- **BHV-TEXT-MORPH-001** `native` Letters both texts share travel to their new place while the others leave and enter, all in one --motion-duration-base with --motion-ease-standard. (DS-MOTION-003, DS-MOTION-001)
- **BHV-TEXT-MORPH-002** `native` A leaving letter fades out and rises by --motion-distance-short; an entering letter fades in from the same distance below. (DS-MOTION-001)
- **BHV-TEXT-MORPH-003** `native` When the texts share too little (fewer than half the shorter text's letters, or no two shared letters side by side), or either is over 48 graphemes, the whole text crossfades instead. (DS-MOTION-003)
- **BHV-TEXT-MORPH-004** `native` Under reduced motion every change crossfades in place over --motion-duration-fast. No letter travels or rises. (DS-ANIMATION-004)
- **BHV-TEXT-MORPH-005** `native` A new text during a morph wins: it is aligned against the text on screen, and letters already leaving finish leaving. (DS-MOTION-006)
- **BHV-TEXT-MORPH-006** `native` The first text shows without motion.
- **BHV-TEXT-MORPH-008** `native` Emoji and combining marks stay whole: the split is by grapheme cluster.
- **BHV-TEXT-MORPH-009** `differs` A number inside the label rolls by digit (Add 1 Wallet to Add 2 Wallets). Until it is built, keep numbers out of a morphing label, or put the number in its own NumberRoll beside the TextMorph (motion-morphs.md section 1 item 7).
- **BHV-TEXT-MORPH-010** `differs` A title over about six words crossfades. Keep a morphing title to about six words. For longer text, change it with a key so it remounts, or use plain text.

## Accessibility

- **BHV-TEXT-MORPH-007** `native` Screen readers get the final text once, from a visually hidden copy. The moving letters are aria-hidden, so a half-changed word is never read.

## Common mistakes

- **BHV-TEXT-MORPH-011** `supply` Do not morph a label to unrelated words to show progress (Continue to Done). Use a status button or a plain swap. (DS-MOTION-003)
- **BHV-TEXT-MORPH-012** `supply` Do not put a TextMorph on text that updates by itself several times a second. The letters never settle.
- **BHV-TEXT-MORPH-013** `native` Do not pass anything but a string as children. The split needs text.
