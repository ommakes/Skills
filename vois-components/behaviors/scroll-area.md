<!-- GENERATED from behaviors/scroll-area.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Scroll area behavior

Give a block of content its own scrolling region with a thin, themed scrollbar, while the browser still does the scrolling.

**Use something else when:**

- Page scroll: The content is the page itself. Let the page scroll.
- Pagination: People need to know how much there is or jump to a place in a long list.
- Resizable: People should be able to make the region bigger instead of scrolling it.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Scroll Area page of the Notion UI SDK inventory (2026-11-21), which describes a richer scroll area (edge states, follow-to-end, a scroll-to-end button). Rows Radix has no part for are supply. The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| ScrollArea (root) | yes | The region. Give it a size. Its props go to the Radix root, not the viewport. |
| Viewport | yes | The real scroller, built in by ScrollArea. It holds your children. |
| ScrollBar | no | A vertical bar is added for you. Add a second ScrollBar with orientation="horizontal" for wide content. |
| Thumb | yes | The draggable part of a bar, built into ScrollBar. It shows only when its axis overflows. |
| Corner | no | Built in. Fills the corner where two bars meet. |

## Interaction

- **BHV-SCROLL-AREA-001** `native` Wheel, touch, keyboard and find in page scroll the content as usual.
- **BHV-SCROLL-AREA-002** `differs` Content wider than the area can be scrolled sideways. Wide content is cut off. Add <ScrollBar orientation="horizontal" /> for it.
- **BHV-SCROLL-AREA-003** `native` Dragging the thumb moves the content as far as the thumb moves, without selecting text.
- **BHV-SCROLL-AREA-004** `supply` Escape during a thumb drag puts the content back where the drag started. Radix has no Escape handling for a drag. Leave it out unless a long list needs it.
- **BHV-SCROLL-AREA-005** `differs` Pressing the track pages toward the pointer and keeps paging while held. A press on the track jumps there at once. Expect it.
- **BHV-SCROLL-AREA-006** `native` A wheel over the scrollbar scrolls the content, then the page once the content cannot scroll further.
- **BHV-SCROLL-AREA-007** `native` Pressing a scrollbar never moves focus.
- **BHV-SCROLL-AREA-008** `native` The bar shows while the pointer is over the area or it scrolls, and hides 600ms later. Pass type="always" where the bar is the only sign that there is more.
- **BHV-SCROLL-AREA-009** `native` A hidden bar ignores the pointer, so it never catches presses meant for the content under it.
- **BHV-SCROLL-AREA-010** `supply` Edge fades, follow-to-end for a chat, and a scroll-to-end button. Radix has none of these. Build them on the viewport's scroll position if a log or chat needs them.

## Keyboard

- **BHV-SCROLL-AREA-011** `native` Once focus is in the area, the arrow keys, Page Up, Page Down, Home, End and Space scroll it.
- **BHV-SCROLL-AREA-012** `differs` An area that scrolls but holds nothing focusable is a tab stop of its own. Chrome and Firefox make such a scroller focusable by themselves; Safari does not. There is no prop that puts tabIndex on the viewport, so in Safari a keyboard cannot scroll an area with no link or field in it.

## Focus

- **BHV-SCROLL-AREA-013** `native` The focused area shows a 2px ring inside its edge. (DS-A11Y-018)

## State

- **BHV-SCROLL-AREA-014** `native` The thumb is visible at rest against the page and cards, and darkens on hover and drag.

## Accessibility

- **BHV-SCROLL-AREA-015** `native` Screen readers skip the scrollbars and scroll the content themselves.
- **BHV-SCROLL-AREA-016** `supply` An area worth finding has a landmark role and a spoken name, or role log for a chat. The viewport takes no props here. Put the role and the name on a wrapper inside it, or around the ScrollArea.

## Common mistakes

- **BHV-SCROLL-AREA-017** `supply` Do not put a ScrollArea around the whole page. The page already scrolls.
- **BHV-SCROLL-AREA-018** `supply` Do not hide the only sign that there is more. Use type="always" when nothing else shows the content continues.
