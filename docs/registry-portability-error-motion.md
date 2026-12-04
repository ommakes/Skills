# Registry portability and error acknowledgment

Canonical source: `ommakes/vois-skills` (`registry/`, `registry/CHANGELOG.md` 0.36.0). This repo mirrors it.

**Tabs** set their own box sizing, appearance, border, background, padding and font inheritance, so a trigger does not show the browser's button look in a host that does not ship Tailwind's Preflight. A panel with the `hidden` attribute stays hidden even if a host rule gives panels a display. Pill and underline, and the semantic token overrides, are unchanged. `npm run tabs:test` checks this with Preflight cut out of the stylesheet.

**Field** accepts an optional `errorMotionEvent` number. Each change shakes the control once (the `InputGroup` around it when there is one), as `DS-ANIMATION-010` says: `--motion-duration-shake`, `--motion-distance-shake`, `--motion-ease-emphasized` and the rule's keyframes. It runs the same for a pointer or a keyboard submit. The caller bumps it for a rejected submit or a server rejection, for the first invalid field only, which should also take focus. Never bump it while typing, on blur, on first render or for a network failure: Field cannot tell, so nothing else stops a shake there. The field must be invalid when the number changes, through `invalid` or through a `FieldError` that shows in the same update. Reduced motion, a disabled or read-only control, no `matchMedia` and a missing or unreadable token mean no shake. Typing cancels a running shake. Focus and value are untouched. `npm run field:test` checks all of this.

## Remaining work before release

- Run the two browser tests in Firefox and WebKit. They run in Chromium only.
- Audit other registry primitives and the brand selection tokens; define distribution options without breaking consumers.
- Add behavior card rows for the Field shake and the tabs reset (there is no Field card yet).
- Verify the registry publishing artifacts and consume the released version in Pushit. This is not a registry-wide audit.
