# Registry portability and error acknowledgment

Tabs must explicitly normalize native button appearance, border style, box sizing, background, padding and font inheritance without relying on Preflight. Hidden panels must remain hidden. Preserve pill and underline variants and semantic token overrides.

Field accepts an optional `errorMotionEvent` counter. Increment it only for the first actionable invalid field after an explicit pointer-triggered validation failure, including repeat attempts. Never increment on typing, initial render, keyboard submission, or unrelated network failures. Set `invalid` in the same render. The control or enclosing InputGroup moves, not the label or error. The existing base duration and space-4 tokens provide the proposed 250ms and 4px defaults; reduced motion, disabled/read-only controls and missing tokens suppress animation. Preserve focus and value. No motion is required for comprehension.

## Remaining work before release

- Verify computed styles in Chromium, Firefox and WebKit with Preflight on/off and host resets.
- Test first/repeated failure, keyboard submission, initial invalid state, compound controls, cancellation, focus and reduced motion.
- Audit other registry primitives and brand selection tokens; define distribution options without breaking consumers.
- Integrate canonical rule/behavior metadata and eval coverage after reviewing existing rule IDs; do not introduce a keyboard exception.
- Verify registry publishing artifacts and consume the released version in Pushit. Do not treat this initial patch as a completed registry-wide audit.
