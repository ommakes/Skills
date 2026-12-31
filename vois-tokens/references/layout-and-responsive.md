# Layout, Viewport, and Responsive Behavior `[DS-LAYOUT]` `[DS-RESPONSIVE]`

## Viewport Height Units

Stop using `vh`. It breaks on mobile because browser chrome changes the available height as you scroll. Use the right unit for the context: `[DS-LAYOUT-001]`

| Unit | What it means | Use for |
|------|--------------|---------|
| `svh` | Small viewport height — assumes maximum browser chrome visible | Hero sections, desktop modals, anything that must fit on first load |
| `lvh` | Large viewport height — assumes minimum browser chrome | Full-screen backgrounds, decorative elements that can extend under chrome |
| `dvh` | Dynamic viewport height — updates as chrome appears/disappears | Interfaces that should resize as mobile keyboard or nav appears: an app shell with a bottom bar or a sticky action bar, a chat, a checkout, a bottom sheet, a full-screen form (`references/overlays.md`) |

```css
/* Hero that fits even with address bar showing */
.hero { min-height: 100svh; }

/* Background that fills generously */
.bg-cover { height: 100lvh; }

/* Chat interface that resizes as mobile keyboard appears */
.chat-container { height: 100dvh; }
```

Default to `svh` for anything that needs to fit on screen. Only reach for `dvh` when you specifically need the layout to respond to browser chrome changes. An app shell with a bottom bar is one of those: in `100svh` or `100lvh` the bar starts under the browser's own toolbar on a phone.

## Zoom and the Viewport Tag

People must always be able to zoom. The viewport tag is `width=device-width, initial-scale=1` and never sets `maximum-scale`, `minimum-scale` or `user-scalable=no` (in the Next.js `viewport` export: no `maximumScale`, `minimumScale` or `userScalable: false`). To stop iOS zooming in when a field takes focus, keep the field's text at 16px or more on a touch screen. Never make the page unzoomable for it. `[DS-RESPONSIVE-014]`

`env(safe-area-inset-*)` is 0 unless the viewport tag has `viewport-fit=cover`. So a page that pads any edge with a safe-area inset (`[DS-GRID-005]`, `[DS-RESPONSIVE-010]`, `[DS-GRID-011]`) adds `viewport-fit=cover`, and a page that adds `viewport-fit=cover` pads every fixed bar and every edge-to-edge screen with `max(<the token padding>, env(safe-area-inset-*))`. Backgrounds reach the edge. Content and controls stay inside the insets. `[DS-RESPONSIVE-015]`

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```


## Performance on Long Pages

For pages with significant vertical scroll, use `content-visibility: auto` on sections that are far below the fold to skip rendering them until they approach the viewport: `[DS-LAYOUT-002]`

```css
.page-section {
  content-visibility: auto;
  contain-intrinsic-size: 0 500px; /* estimated height prevents scroll jump */
}
```

Don't apply this to sections visible on initial load.

## Responsive Behavior `[DS-RESPONSIVE]`

- **Mobile-first.** The unprefixed/base style is the mobile baseline; breakpoint-scoped styles layer on as progressive enhancements — Tailwind's `md:`/`lg:` prefixes, or a `stylex.defineConsts()` breakpoint used as a conditional key in `stylex.create()` (see `[DS-STYLEX-006]`). `[DS-RESPONSIVE-001]`
- Test at the start of each grid class, `narrow` (360px), `sm` (600px), `md` (768px) and `lg` (1024px), before considering a component done. These are the values of `--width-viewport-min` and the breakpoint tokens in `references/grid.md`. `[DS-RESPONSIVE-002]`
- Use **container queries** for component-level responsiveness. Use **breakpoints** for layout-level responsiveness. Write both in `em`, as `[DS-CSS-007]` says: `@container (width < 37.5em)`, not `600px`. `[DS-RESPONSIVE-003]`
- Touch targets, font sizes, and contrast ratios must meet minimums at every breakpoint. `[DS-RESPONSIVE-004]`
- Don't build desktop-first and assume it'll work on mobile. It won't. `[DS-RESPONSIVE-005]`
- **Hover is an extra, never the only way.** Something hidden until hover (row actions, a card's overlay, a "More" button) is hidden only on a device with a mouse: inside `@media (hover: hover) and (pointer: fine)` (Tailwind: `[@media(hover:hover)_and_(pointer:fine)]:opacity-0`, or `pointer-fine:opacity-0` from Tailwind 4.1). Everywhere else it is visible at rest. It also shows on keyboard focus (`:focus-within`, `group-focus-within:`). Tailwind v4 gates `hover:` and `group-hover:` to hover devices, but not the hidden state the element rests in, so `opacity-0 group-hover:opacity-100` stays hidden on a phone. Menus open on click and tap; with a mouse, hover may open them sooner. Width never tells you the input: an iPad Pro is wide and has a finger. `[DS-RESPONSIVE-016]`
- **Set up a container query in three steps.** (1) The query styles the container's children, never the container itself: put `container-type: inline-size` (Tailwind `@container`) on a wrapper and the styles on what is inside it. (2) Inline-size containment means the container's width can no longer come from its content, so a container inside a shrink-to-fit parent (an auto-width flex item, an `inline-block`, an `auto` grid track, an absolutely positioned box) collapses to zero. Give it a width: `inline-size: 100%`, or `flex: 1; min-width: 0`. (3) Use `container-type: size` only on a box whose height is set, because it contains the height too and collapses it otherwise. `[DS-RESPONSIVE-017]`
- **The keyboard is part of the viewport, on every screen.** Any bar pinned to the bottom (a checkout's Pay bar, a chat composer, a form's action bar, a questionnaire's bar) stays above the on-screen keyboard: put it inside the scrolling container, or, if it must be `position: fixed`, track `window.visualViewport` into a `--kb` variable and set `bottom: var(--kb)`. `interactive-widget=resizes-content` works only in Chromium, so never rely on it alone. The bottom nav bar hides while the keyboard is open. The focused field scrolls into view above the bar, with its label and error. `references/questionnaire-ui.md` (`[DS-RESPONSIVE-011]`) has the questionnaire version. `[DS-RESPONSIVE-018]`

### Judgment Under Constraint

The rules above are mechanical — they tell you *how* to test responsiveness.
They don't tell you what to do when content genuinely doesn't fit at a
breakpoint. That's a judgment call, and the default AI move (scale
everything down proportionally until it fits) is usually the wrong one:

- **Preserve task hierarchy before shrinking type.** Identify what the user
  is actually on the screen to do — the primary task or piece of content —
  and keep it at a comfortable, legible size at every breakpoint. Let
  secondary and tertiary content (metadata, supporting stats, decorative
  elements) absorb the constraint first. A dashboard card losing its
  helper caption on mobile is fine; its headline metric shrinking below
  `--text-h2` so the caption can keep its size is backwards. `[DS-RESPONSIVE-006]`
- **Reflow, then collapse, then hide, then shrink — in that order.** When
  something doesn't fit: first try reflowing it (grid to single column,
  row to stack); then collapsing it (a filter bar into a "Filters" button
  with a sheet, a toolbar into an overflow menu); then hiding it if it's
  truly secondary (a column, a badge, a hint that only matters at a glance
  on larger screens). Shrinking text or spacing to cram the same layout
  into less room is the last resort, not the first move — and it never
  overrides the type-scale, touch-target, or contrast minimums in
  `[DS-RESPONSIVE-004]`. `[DS-RESPONSIVE-007]`

## Component-Level Layout Rules `[DS-LAYOUT-COMP]`

- No `padding-bottom`/`margin-top` used to space siblings — use `gap` on the parent. `[DS-LAYOUT-COMP-001]`
- No wrapper divs that serve no layout purpose. `[DS-LAYOUT-COMP-002]`
- `min-width: 0` on flex children containing text or overflow-prone content. `[DS-LAYOUT-COMP-003]`
- Text that people or data supply (URLs, email addresses, file names, ids, hashes) gets `overflow-wrap: anywhere`, so one long string cannot push the layout wider than the screen. A grid track that holds text is `minmax(0, 1fr)`, not `1fr`, for the same reason. `[DS-LAYOUT-COMP-007]`
- Images with set dimensions need `object-fit`. `[DS-LAYOUT-COMP-006]`
- Use `aspect-ratio` instead of the padding-top percentage hack. `[DS-LAYOUT-COMP-005]`

Tables have their own scroll, sticky, and scrollbar rules. See `references/data-tables.md` (`DS-TABLE-*`).

## Sizing: Hug, Fill, Fixed, Flex `[DS-LAYOUT-SIZE]`

Decide how each element gets its width before you give it one.

Buttons, chips and badges hug their content: no fixed width and no stretch. Full width only where a pattern says so, such as a sticky bar or stacked actions on a phone. `[DS-LAYOUT-SIZE-001]`

Text fields, selects and textareas fill their container, and the cap comes from the width tokens (DS-LAYOUT-WIDTH-002). Never give a field its own pixel width. `[DS-LAYOUT-SIZE-002]`

Icons, avatars and thumbnails have a fixed size and do not shrink in a flex row. `[DS-LAYOUT-SIZE-003]`

Forms, dialogs and reading columns flex: they use the space available up to a maximum, and never set a fixed width that can overflow a narrower screen. `[DS-LAYOUT-SIZE-004]`

Text beside a fixed item still needs `min-width: 0` (`DS-LAYOUT-COMP-003`).

## Form, Field, and Dialog Widths `[DS-LAYOUT-WIDTH]`

Widths come from tokens in `data/tokens.json` (`widths`). Never a raw value.

Form containers use `max-width: var(--width-form-max)`. `[DS-LAYOUT-WIDTH-001]`

Single-line fields use `max-width: var(--width-field-max)` by default. Short fixed-format values (postal code, state code, expiry, security code) use `var(--width-field-narrow)`. Only textareas may extend to `var(--width-form-max)`. `[DS-LAYOUT-WIDTH-002]`

Layouts hold at `var(--width-viewport-min)` with no horizontal scroll. `[DS-LAYOUT-WIDTH-003]`

Desktop dialogs use `max-width: var(--width-dialog-sm)` with `min-width: var(--width-dialog-sm-min)`, or `var(--width-dialog-lg)`. Which tier applies is decided in vois-patterns `[PATH-D-SIZE]`. `[DS-LAYOUT-WIDTH-004]` The values are Figma variables: `--width-dialog-sm-min` is 360, `--width-dialog-sm` is 480 and `--width-dialog-lg` is 640. A large dialog is a full page below `--breakpoint-md`. A dialog is never wider than the viewport minus 16 on each side.

## Auto-growing Text Fields `[DS-LAYOUT-FIELD]`

Text areas grow with what the user types. Use the CSS property, not JavaScript. `field-sizing: content` is Baseline newly available as of June 2026 (Chrome 123, Safari 26.2, Firefox 152), so browsers older than those still need the fallback.

Use `field-sizing: content` (Tailwind v4: `field-sizing-content`). No `scrollHeight` measuring, no `ResizeObserver`, no autosize libraries. `[DS-LAYOUT-FIELD-001]`

Always set an explicit `inline-size`. Content sizing also shrinks the width, and without one the field collapses to a sliver. `[DS-LAYOUT-FIELD-002]`

Set the minimum and maximum height in text lines with the `lh` unit, plus the field's block padding. Do not rely on the `rows` attribute for the minimum, because browsers ignore `rows` under `field-sizing: content`. At the maximum, the field scrolls inside itself. `[DS-LAYOUT-FIELD-003]`

Wrap the styles in `@supports`. Keep the `rows` attribute and `resize: vertical` as the fallback for browsers without support. `[DS-LAYOUT-FIELD-004]`

An input never runs past its container. Date and time inputs need their native appearance removed, because iOS gives them a width that `width: 100%` and `min-width: 0` do not override. Check every input at 320 wide, inside dialogs too. `[DS-LAYOUT-FIELD-005]`

```css
/* Form textarea */
@supports (field-sizing: content) {
  .textarea-auto {
    --pad: calc(var(--spacing) * 2);          /* spacing step 2 */
    field-sizing: content;
    inline-size: 100%;
    max-inline-size: var(--width-form-max);
    padding-block: var(--pad);
    min-block-size: calc(var(--textarea-min-lines) * 1lh + var(--pad) * 2);
    max-block-size: calc(var(--textarea-max-lines) * 1lh + var(--pad) * 2);
    overflow-y: auto;
    resize: none;
  }
}

/* AI chat input: same pattern, one line to start, no width cap */
@supports (field-sizing: content) {
  .chat-auto {
    --pad: calc(var(--spacing) * 2);
    field-sizing: content;
    inline-size: 100%;
    padding-block: var(--pad);
    min-block-size: calc(var(--chat-input-min-lines) * 1lh + var(--pad) * 2);
    max-block-size: calc(var(--chat-input-max-lines) * 1lh + var(--pad) * 2);
    overflow-y: auto;
    resize: none;
  }
}
```

The line-count tokens are `--textarea-min-lines`, `--textarea-max-lines`, `--chat-input-min-lines`, and `--chat-input-max-lines`. The height math is exact when the field's outline is a shadow border (`[DS-SURFACE-007]`) or has no border. A real border adds its width to the height.

Where this applies: `[PATH-FIELD-TEXTAREA-AUTOSIZE]` and `[PATH-FIELD-CHAT-INPUT]` in vois-patterns.
