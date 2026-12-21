<!-- GENERATED from behaviors/button.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Button behavior

Run an action. It shows when the action is working, and it can stay reachable when it cannot be used.

**Use something else when:**

- A link: Choosing it goes to another page. Use Button asChild around the link to keep the button look.
- IconButton: The button shows only an icon. IconButton requires the label.
- ToggleGroup or Switch: Pressing it turns something on or off and the state must show.

**Basis:** native button, checked 2026-12-19. Behaviors come from the Button page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Vois source on the checked date. Native rows rest on standard browser behavior of the button it renders and were not tested in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Button | yes | A native button, or its only child with asChild. Props beyond the native ones: variant, size, static, leadingIcon, trailingIcon, loading and loadingLabel, and collapsed with collapsedLabel for a committing action whose surface closes next. |
| Label | yes | The visible text. It is the button's name. Icon-only sizes have none, so they need aria-label. |
| leadingIcon and trailingIcon | no | Icons beside the label. Sized by the Button and hidden from screen readers. |
| Spinner | no | Shows over the content once loading has lasted 400ms, and stays at least 500ms. The width does not change. |

## Interaction

- **BHV-BUTTON-001** `native` Clicking it, or pressing Enter or Space while it has focus, runs its action.
- **BHV-BUTTON-002** `native` A button that is not meant to submit does not submit its form. Only a submit button submits, and only a reset button resets. Pass type="submit" on the form's submit button.
- **BHV-BUTTON-003** `native` While the action runs, the button ignores further presses, keeps focus and keeps its width. Set loading yourself. The button does not know when the work is done.
- **BHV-BUTTON-004** `supply` Returning a promise from the action keeps the button in its working state until the promise settles. Vois Button has no promise tracking. Set loading when the work starts and clear it in finally.
- **BHV-BUTTON-006** `native` A disabled button does nothing when pressed, and Tab skips it.
- **BHV-BUTTON-007** `native` A button can stay focusable while it cannot be used. It reports itself as unavailable, and presses do nothing. Use aria-disabled, not disabled, when a tooltip or text near it explains why. (DS-A11Y-029)
- **BHV-BUTTON-008** `native` Rendered as a link, it keeps the link's destination and behavior, including opening in a new tab. A disabled link cannot be followed and leaves the tab order. A router link component keeps its href, because it may need one, so Open in new tab from the context menu still works on it. Leave the router link out while the button is disabled if that matters. (DS-A11Y-005)
- **BHV-BUTTON-011** `native` A pointer press scales the button down a little. A keyboard press does not animate, and reduced motion turns it off. (DS-ANIMATION-008, DS-ANIMATION-003, DS-ANIMATION-004)

## Focus

- **BHV-BUTTON-012** `native` Keyboard focus shows a ring that follows the button's corners. A pointer press shows none. (DS-A11Y-002, DS-A11Y-018)

## State

- **BHV-BUTTON-005** `supply` If the action fails, the button can show the error or a retry label, and the next press clears the error and runs it again. Keep the error in your own state. Show the message beside the button rather than as a new label.
- **BHV-BUTTON-009** `native` While the action runs the label stays the same. Only the look changes: after 400ms a spinner shows over the label.
- **BHV-BUTTON-020** `native` A quick action never flashes a spinner. The button locks the moment loading starts, but shows the spinner only once loading has lasted 400ms, and a spinner that showed stays at least 500ms. The button stays locked while the spinner shows. So a button can stay locked up to 500ms after loading ends. Don't clear loading early to make it feel faster: the lock is what stops a double press. (DS-A11Y-037)
- **BHV-BUTTON-010** `native` After about a second of waiting, screen readers hear a short loading message without focus moving. A quick action stays silent. Change the words with loadingLabel. Use words that say what is loading, such as "Saving order", when the button's own label does not. (DS-A11Y-037)
- **BHV-BUTTON-021** `native` For a committing action whose surface closes next, collapsed narrows the button into a circle that holds a spinner, in one move. Only when the surface is replaced and the result shows somewhere else, such as confirming a payment (motion-context.md section 3). Anywhere else, use loading. (DS-MOTION-003)
- **BHV-BUTTON-023** `native` Setting collapsed back to false returns the button at once, for a failure. It shows no success colour. Show the error yourself, near the button. The button only goes back to its label.
- **BHV-BUTTON-024** `native` Under reduced motion a collapse does not narrow. The label and the spinner crossfade in place. The hand-off follows suit: nothing travels, and the indicator fades in where the result appears. (DS-ANIMATION-004)
- **BHV-BUTTON-025** `differs` The spinner travelling on to where the result appears is not part of the Button. motion-context.md section 1, item 5. Build it in the screen for now: the flow's Handoff is the reference, and there is no registry item for it yet.

## Accessibility

- **BHV-BUTTON-013** `native` The hit area is at least the minimum size, and larger on a touch screen, even when the button looks smaller. (DS-A11Y-001)
- **BHV-BUTTON-014** `supply` The button has a clear text name. An icon-only button has an accessible name that says what it does. Vois Button does not require a name at the icon sizes. Use IconButton, which does. (DS-A11Y-007, DS-ICON-005)
- **BHV-BUTTON-015** `native` Icons beside the label stay out of its spoken name. An icon passed as a child is not hidden. Pass it as leadingIcon or trailingIcon, or give it aria-hidden. (DS-A11Y-008)
- **BHV-BUTTON-022** `native` While collapsed it ignores presses, stays enabled and focusable, and its name becomes collapsedLabel, such as Confirming…. Without collapsedLabel the name stays the visible label. (DS-A11Y-029)

## Common mistakes

- **BHV-BUTTON-016** `supply` Do not change the label to say the action is working. The name changes while the button has focus, and screen readers do not reliably say the new one.
- **BHV-BUTTON-017** `supply` Do not swap in pending text with an aria-label. If the text must change, change the text itself, so the name always holds the words on screen.
- **BHV-BUTTON-018** `supply` Do not leave type off a form's submit button. A Vois Button with no type does not submit.
- **BHV-BUTTON-019** `supply` Do not rely on loading alone for a form that submits asynchronously. Set it from the form's own pending state, and keep the button focusable while it waits.
