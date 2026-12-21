<!-- GENERATED from behaviors/collapsible.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Collapsible behavior

Tuck away one block of secondary detail that most readers skip, such as advanced options or a tool call's arguments.

**Use something else when:**

- Accordion: There is a set of panels, or one should close when another opens.
- Tabs: The panels are alternatives and one is always shown.
- Popover: The detail should float over the page instead of pushing content down.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Collapsible page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Notion's CollapsiblePanel is CollapsibleContent here. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Collapsible (root) | yes | Holds open or closed. Takes open, defaultOpen, onOpenChange and disabled. |
| CollapsibleTrigger | yes | A button that opens and closes the content. Usually asChild around a Button or a row. Its text says what it opens. |
| CollapsibleContent | yes | The content. Do not give it your own id. |

## Interaction

- **BHV-COLLAPSIBLE-001** `native` Pressing the trigger opens or closes the content.
- **BHV-COLLAPSIBLE-002** `native` Opening and closing animate the content's height, measured from the content. (DS-ANIMATION-001)
- **BHV-COLLAPSIBLE-003** `native` Content that is open on the first paint does not animate.
- **BHV-COLLAPSIBLE-004** `native` Under reduced motion the height changes at once and the content fades in, and it fades out on --motion-duration-instant. (DS-ANIMATION-004)
- **BHV-COLLAPSIBLE-005** `native` Closing waits for the close animation before the content is removed.
- **BHV-COLLAPSIBLE-006** `native` The open state can be controlled, so a change can be refused or made from a button elsewhere.
- **BHV-COLLAPSIBLE-007** `supply` A callback reports when opening or closing has finished. Radix has no such callback. Listen for animationend on CollapsibleContent.

## Keyboard

- **BHV-COLLAPSIBLE-008** `native` Enter or Space on the trigger opens or closes the content, and focus stays on the trigger.
- **BHV-COLLAPSIBLE-009** `supply` Tab moves from the trigger into the open content. Radix does not move focus. Tab order follows the DOM, so put CollapsibleContent right after the trigger.

## Focus

- **BHV-COLLAPSIBLE-010** `supply` Closing while focus is inside the content moves focus back to the trigger. Radix removes the content and focus drops to the page. If a control inside can close it, focus the trigger in onOpenChange.
- **BHV-COLLAPSIBLE-011** `differs` A disabled trigger stays in the tab order and says it is disabled. A disabled collapsible cannot be reached with Tab. Vois keeps this on purpose, so disabled items act the same in Accordion, Collapsible, Tabs, Toggle group and Dropdown menu. Say why it is closed in text beside it if that matters.

## State

- **BHV-COLLAPSIBLE-012** `differs` Closed content is kept, so a field inside keeps what was typed. Closing removes what is inside. Keep field values in state above the Collapsible.
- **BHV-COLLAPSIBLE-013** `differs` Find in page and a link to something inside can open closed content. Find in page does not see closed content. Leave content open if people need to search it.
- **BHV-COLLAPSIBLE-014** `native` Disabling the root stops the trigger from opening or closing it.

## Accessibility

- **BHV-COLLAPSIBLE-015** `native` The trigger says whether the content is open, and points to it while it is open.
- **BHV-COLLAPSIBLE-016** `supply` The trigger's text says what it opens. "Show advanced options" or "Tool call: search", not "More".
- **BHV-COLLAPSIBLE-017** `supply` The chevron turns when the content opens. The item draws no chevron. If you add one, hide it from screen readers, and under reduced motion turn it at once (a disclosure chevron is one of the parts DS-ANIMATION-004 keeps instant). (DS-A11Y-008, DS-ANIMATION-004)

## Common mistakes

- **BHV-COLLAPSIBLE-018** `supply` Do not pass your own id to CollapsibleContent. It replaces the id the trigger's aria-controls points to.
- **BHV-COLLAPSIBLE-019** `supply` Do not stack several Collapsibles as a set of sections. Use an Accordion.
