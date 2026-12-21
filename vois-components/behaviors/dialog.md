<!-- GENERATED from behaviors/dialog.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Dialog behavior

Open a focused task over the page.

**Use something else when:**

- AlertDialog: The question needs an explicit answer.
- Drawer: The task should show as a sheet from an edge of the screen, for example on small touch screens.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Notion UI SDK inventory (2026-11-21). The support tags were first checked against radix-ui/primitives@eb3a2b7 on 2026-11-23, and rechecked against the versions above and the Vois source on 2026-12-21, including the dismissable-layer code for Escape, outside presses and nested dialogs. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Dialog (root) | yes | Holds the open state. |
| DialogTrigger | no | Opens the dialog from the page. Needed for focus to return on close. |
| DialogContent | yes | The dialog itself. |
| DialogTitle | yes | Names the dialog. Hide it visually if the design shows none. |
| DialogDescription | no | Gives context. It describes the dialog only while one is rendered. |
| DialogOverlay | no | Dims the page behind a modal dialog. Radix locks page scroll through it, so a modal dialog without one leaves the page scrollable. vois-dialog draws it with the content. |
| DialogClose | no | A dialog can have several Close parts. |

## Interaction

- **BHV-DIALOG-001** `native` Closing the dialog returns focus to where you started. Works only when a Trigger exists. See BHV-DIALOG-008 for a dialog opened from code. (DS-A11Y-021)
- **BHV-DIALOG-002** `differs` Either close button, Escape, or a press outside closes the dialog. A form inside that submits as a dialog closes it on a valid submission, and the pressed button's value is the result. Close buttons, Escape and a press on the scrim work. Radix has no form-as-dialog result: close the dialog yourself on a valid submission, and keep the pressed button's value in your own state. (DS-A11Y-022)
- **BHV-DIALOG-003** `native` An ordinary form stays open until you close the dialog yourself. Call preventDefault in the form's submit handler so the page does not reload.
- **BHV-DIALOG-004** `supply` A keyboard shortcut on the trigger opens the dialog from anywhere on the page. It uses Command on Apple platforms and Control elsewhere, and the trigger shows the keys. Radix has no shortcut part.
- **BHV-DIALOG-005** `differs` The dialog stays mounted until its closing animation finishes. A callback runs after opening or closing has finished. Presence waits for a CSS animation, not a transition. vois-dialog uses keyframes, so its exit plays (dialog.tsx). For a done callback, listen for onAnimationEnd on DialogContent.
- **BHV-DIALOG-006** `decide` A dialog opened inside another dialog joins its stack. Closing the parent closes its children. The topmost dialog closes first. In Radix only the topmost dialog hears Escape, and while a modal child is open the parent ignores presses outside (dismissable-layer). A child rendered inside the parent's content unmounts when the parent closes. Radix does not mark the parent. The Vois rule says never nest modals: replace the content of the same dialog, or use a page. (DS-MODAL-006)

## Keyboard

- **BHV-DIALOG-007** `native` Enter or Space on the trigger opens the dialog.

## Focus

- **BHV-DIALOG-008** `differs` Where focus starts and where it goes after closing can each be chosen. The default returns to the trigger, or to the element focused before a dialog was opened from code. Pass onOpenAutoFocus and onCloseAutoFocus to choose. Radix always cancels the focus scope's return to the element focused before, so a dialog opened from code with no Trigger leaves focus on the page body unless you move it in onCloseAutoFocus. (DS-A11Y-021)
- **BHV-DIALOG-009** `supply` Focusing the dialog itself makes reading start at the top. Keeping the header and actions outside the scrolling area keeps them in view while long content scrolls. Radix focuses the first tabbable element, not the dialog: focus DialogContent in onOpenAutoFocus if reading must start at the top. vois-dialog keeps the header and footer in view: only DialogBody scrolls (dialog.tsx, data-slot dialog-scroll is a flex column). Content that is not in a DialogBody scrolls as a whole, header and footer included. (DS-MODAL-004)

## State

- **BHV-DIALOG-010** `native` In the default modal mode the page is blocked, scrolling locks, and Tab stays inside. Radix hides the page from screen readers and blocks pointer events. It does not use the inert attribute. Scroll locks only while an Overlay is drawn, which vois-dialog always does. DS-MODAL-001 asks for inert on custom dialogs. (DS-MODAL-001)
- **BHV-DIALOG-011** `supply` In focus-trap mode, Tab stays inside while the page can still scroll and receive clicks. A click on the page also closes the dialog unless closing on outside press is turned off. Radix Dialog has two modes. Modal traps Tab and also hides and blocks the page; non-modal (modal={false}) does not trap Tab. For a trap that leaves the page usable, use non-modal and keep Tab inside yourself. (DS-A11Y-022, DS-MODAL-001)
- **BHV-DIALOG-012** `differs` In non-modal mode the dialog sits beside the page and focus can leave it. Escape closes it while focus is inside. Outside presses close it only when that is enabled. By default a press outside, or focus moving out, closes a non-modal dialog, and Escape closes it wherever focus is while it is the topmost layer. To keep it open, call preventDefault in onInteractOutside. To limit Escape to focus inside, check focus in onEscapeKeyDown. vois-dialog draws no scrim in this mode, because Radix renders the Overlay only when modal. (DS-A11Y-022)
- **BHV-DIALOG-013** `supply` Selected parts of the page, such as a chat launcher, can stay usable while a modal dialog is open. Radix keeps only its own popovers, menus, tooltips and hover cards opened inside the dialog usable (the focus-scope branch registry). The rest of the page stays hidden from screen readers (hideOthers) and unclickable (body pointer-events none). Which parts qualify is a product decision. To keep one usable, use a non-modal dialog.
- **BHV-DIALOG-014** `differs` When dismissal is turned off, Escape, an outside press or a back gesture keeps the dialog open and reports the attempt. Explicit close buttons and closing from code still work. Radix has no dismissal flag and no back-gesture handling. Call preventDefault in onEscapeKeyDown and onInteractOutside and report the attempt from there. A browser or phone back gesture is yours to handle. Block dismissal only while closing would lose money, a delete or a legal step. (DS-A11Y-022)
- **BHV-DIALOG-015** `supply` One dialog can serve several triggers, each passing its own content. Opening it from code returns a promise that resolves when it closes, with how it closed and any result value.
- **BHV-DIALOG-016** `supply` As a sheet on small touch screens, a swipe down closes a dismissible sheet. A protected sheet springs back and reports the attempt. Radix Dialog has no sheet mode. Use a Drawer item for this. (DS-RESPONSIVE-008)

## Accessibility

- **BHV-DIALOG-017** `differs` The dialog is labelled by its title. It is described by its description only while one is shown. It is marked as modal while it is modal. Radix marks the rest of the page aria-hidden instead of setting aria-modal, so screen readers still stay in the dialog. Nothing to add. (DS-A11Y-019)
- **BHV-DIALOG-018** `differs` An icon-only close button needs an accessible name. Radix draws no close button. vois-dialog's built-in close button (showCloseButton) has a visually hidden Close label. A close button you add yourself needs its own name. (DS-A11Y-007, DS-A11Y-019)

## Common mistakes

- **BHV-DIALOG-019** `supply` Do not apply the centered dialog's translation to a sheet presentation. The sheet manages its own position and movement.
- **BHV-DIALOG-020** `supply` Do not put the header and actions inside the scrolling area. Keep them outside so they stay in view while long content scrolls. Put the long content in a DialogBody. vois-dialog scrolls only the DialogBody, so its DialogHeader and DialogFooter stay put. (DS-MODAL-004)
