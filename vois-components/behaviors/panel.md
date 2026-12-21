<!-- GENERATED from behaviors/panel.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Panel behavior

Show detail about the selected item in a pane that stays beside the main area while the item is selected, such as a properties pane.

**Use something else when:**

- Sheet or Dialog: The pane opens for one task and closes when it is done.
- Sidebar: The pane holds app navigation.
- PanelLayout: You need the pane to push or float by window width. PanelLayout places a Panel for you.

**Basis:** Vois, checked 2026-12-21. Panel is outside the Notion UI SDK inventory. Behaviors come from vois-components JOB-SECONDARY-CONTENT, the DS-PANEL rules and the item's own design notes, checked against the Vois source on the checked date. Where it sits and when it floats is the Panel layout card. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Panel | yes | The pane, an <aside>. side is right or left; width is min, default or max. |
| PanelHeader, PanelTitle and PanelDescription | no | The title block, with a line under it. PanelTitle is an h2. |
| PanelContent | yes | The body. Takes the free height and scrolls inside. |
| PanelFooter | no | Actions, with a line above them, aligned to the end. |

## Interaction

- **BHV-PANEL-001** `native` The pane keeps its width in a row and does not shrink when the main area needs room.
- **BHV-PANEL-002** `native` The width is one of the push panel tokens: 280, 320 (the default) or 400. (DS-PANEL-005, DS-PANEL-008)
- **BHV-PANEL-003** `native` The body scrolls inside while the header and footer stay put.
- **BHV-PANEL-004** `supply` It pushes the main area aside when there is room, floats over it when not, and fills the screen below md. Panel only draws the pane. Place it with PanelLayout, which does this (BHV-PANEL-LAYOUT-001 to 003). (DS-PANEL-001, DS-PANEL-002, DS-PANEL-003)
- **BHV-PANEL-005** `supply` Edits made in the pane apply at once. A single action that publishes or copies them goes in the footer.

## Keyboard

- **BHV-PANEL-006** `supply` A keyboard can scroll the body even when it holds no link or field. Pass tabIndex={0} to PanelContent when it has nothing focusable. It then shows a focus ring inside its edge.

## Focus

- **BHV-PANEL-007** `native` The focused body shows a 2px ring inside its edge. (DS-A11Y-018)
- **BHV-PANEL-008** `supply` Opening the pane for a new selection leaves focus where it was. A pane beside the page is not a dialog. Do not move focus into it on open, unless the user opened it from a control and expects to edit.

## State

- **BHV-PANEL-009** `native` The edge faces the main area: on the left of a right pane, on the right of a left one.

## Accessibility

- **BHV-PANEL-010** `differs` The pane is a complementary landmark with a name. Pass aria-labelledby pointing at the PanelTitle's id, or aria-label, so a screen reader can tell it from other landmarks.
- **BHV-PANEL-011** `differs` The title is a heading at the right level for the page. Render it as another level with your own heading if h2 does not fit the page outline. (DS-A11Y-015)

## Common mistakes

- **BHV-PANEL-012** `supply` Do not set the width in pixels. Use the width prop or a panel token. (DS-PANEL-008)
- **BHV-PANEL-013** `supply` Do not put app navigation in a Panel. Use a Sidebar.
- **BHV-PANEL-014** `supply` Do not use a Panel for a task that ends, such as a form someone submits and leaves. Use a Sheet or Dialog. (DS-PANEL-001)
