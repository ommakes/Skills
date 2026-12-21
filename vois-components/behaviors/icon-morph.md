<!-- GENERATED from behaviors/icon-morph.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# IconMorph behavior

Change one icon in place when its job changes, such as close becoming back in a tray header or menu becoming close, so the person sees the same control taking on a new job.

**Use something else when:**

- A status button (motion-morphs.md section 8): A button shows working and done. A spinner and a check are not one icon turning.
- Two separate buttons: Both actions are on offer at the same time.

**Basis:** Vois, checked 2026-12-21. Written with the component on the checked date, from motion-morphs.md section 4 and DS-SURFACE-014 and the helpers in motion-logic.md (vois-motion-logic). Type-checked in strict mode and rendered in jsdom (which plan each change takes, one glyph for a turn and two for a crossfade); the browser tests in registry/scripts/motion-components.test.mjs cover the motion and were not run here, because this environment has no Chromium. Not run on a phone or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| IconMorph | yes | An aria-hidden span sized 1em, so it takes the font size of the button around it. icon names the icon; icons adds or replaces icons by name; morphs lists the pairs that turn. |
| glyph | yes | The icon itself. One during a turn, two while a crossfade runs. |

## State

- **BHV-ICON-MORPH-001** `native` A declared pair (close to back, menu to close) turns one icon from 90 degrees to rest over --motion-duration-fast with --motion-ease-standard. The reverse change turns from -90. (DS-MOTION-001)
- **BHV-ICON-MORPH-002** `native` Any other change crossfades with scale 0.25 to 1, opacity and a 4px blur, on motionSpring.standard. (DS-SURFACE-014, DS-MOTION-006)
- **BHV-ICON-MORPH-003** `native` Under reduced motion every change is an opacity crossfade over --motion-duration-fast. Nothing turns, scales or blurs. (DS-ANIMATION-004)
- **BHV-ICON-MORPH-004** `native` The first icon shows without motion.
- **BHV-ICON-MORPH-006** `differs` A change during a turn continues from where the icon is. Rare in practice, because the person presses once per change. Do not change the icon on a timer.

## Accessibility

- **BHV-ICON-MORPH-005** `native` The icon is hidden from screen readers. The button around it carries the name. (DS-A11Y-007)

## Common mistakes

- **BHV-ICON-MORPH-007** `supply` Do not leave the button's name the same when the icon changes. Change the name with it (Close to Back). (DS-A11Y-007)
- **BHV-ICON-MORPH-008** `supply` Do not declare a pair whose shapes are unrelated. Let it crossfade.
