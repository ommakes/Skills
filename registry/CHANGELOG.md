# Changelog

## Unreleased

- **Error or focus, never both.** A field with an error that you are using, or whose list is open, now looks like any other field in use: the blue ring, the active edge and the white fill, with no red edge, fill, icon or text. The red comes back when focus leaves, if the value is still wrong. It was both at once. This covers Input, Textarea, InputGroup, NumberField, InputOTP, Select, Combobox, the color field and swatch picker, Checkbox, Radio, Switch, the choice rows and cards, and the toggle and segmented controls. The message under the field and `aria-invalid` do not change. After a failed submit that moves focus to the first bad field, that field shows its message and the focus ring, and turns red once you leave it. If your app shows an error only as a red edge, add a message.
- **Checkbox, Radio and Switch with an error:** when one is checked, selected or on, the red edge is now a 2px ring outside it, with a 2px gap. It was inside, on the blue fill, where it hardly showed. An empty box and a switch that is off look the same as before. An unselected radio's own ring turns red.
- **Checkbox and Switch, in dark:** the on fill is a much lighter blue under the same black mark or knob. Radio, Slider, Range slider and Progress have it too, because they read `--control-on` as the checkbox does. In dark, `--control-on` and `--switch-on` now point at `--icon-accent`, the color the solid badge and the current page already have, where they were `--base-accent-solid`. Light is the same. If your app sets `--base-accent-solid` to its own brand color, check `--icon-accent` in dark too.
- **New: chart colors.** 27 tokens, in light and dark, each pointing at a color Vois already has: eight series colors (`--chart-1` to `--chart-8`), seven steps for how much of one thing (`--chart-seq-*`), two directions from a middle (`--chart-div-*`), four statuses (`--chart-status-*`), a quiet gray (`--chart-muted`), and the grid, axis, label and surface. All of them are in Figma.
- The series colors win over the `--chart-1` to `--chart-5` that `shadcn init` writes. If your app sets its own, set them on `:root:root` and `.dark.dark` instead. With a `vois-tokens.css` from before January 1, 2027, the five names still hold shadcn's colors.
- Chart reads the new grid, axis, label and surface tokens. They look the same. Its legend now lists the series in the order they are drawn, which is the order of their colors. Recharts sorted them by letter.
- **Table and Data table look different:** a table that stands alone sits on a tinted, rounded frame. The header and totals are on the frame, with no strong line under the header, and the rows are one rounded card. `frame={false}` brings the plain table back.
- **Table in a Card:** the frame goes away by itself, the lines run to the Card's edges, and the first column lines up with the Card's title. Card now sets `--card-inset`, its padding, which the table reads. If you change a Card's padding with a class other than `p-0` or `px-0` and it holds a table, set `[--card-inset:...]` instead.
- **Rows are shorter:** 32, 44 and 56 in Table (they were 48, 61 and 72) and 44 and 56 in Data table (48 and 64), with a 40 header. Text is the same size. With a touch screen no row is under 48. In a compact Table a checkbox's hit area stops at the edge of its row.
- New tokens: `--table-frame`, `--table-divider`, `--table-header-h`, `--table-row-h-dense`, `--table-row-h-regular` and `--table-row-h-comfortable`. All six are in Figma.
- Table and Data table, in dark: the line between rows is a step stronger, because it almost disappeared. Light is the same.
- Data table: new `expanded`. It adds a chevron to the first column and shows more about a row under it.
- Table and Data table: a row's color is set in one place, and every cell, pinned ones too, follows it. Nothing looks different.
- **Two tokens renamed, same colors:** `--border-default` is now `--border-interactive`, and `--bg-card` is now `--bg-surface`, which also takes over from `--bg-foreground`. The old names stay in `vois-tokens.css` as aliases, so installed components and your own CSS keep working. If your app sets `--border-default` or `--bg-card` to its own color, set the new name too, because new components read that one.
- New components also work beside a `vois-tokens.css` from before the rename: each published file names the old token as a backup, `var(--border-interactive,var(--border-default))`. `scripts/old-names.mjs` writes them in after the build, and the source files don't have them.
- **Softer lines at rest:** the gray of a control is now only on things you press, type in or drag. Separator with `decorative={false}` and the Stepper's line to a step that isn't done are `--border-subtle`. The Data table's loading bars are a fill, `--bg-recessed-strong`, the same as Chart's. Glass menus and dialogs where the glass can't show, the poll result rows, the survey battery's items and the cut-off line in a ranking are `--border-pretty`. With more contrast turned on, Separator and Stepper keep the stronger line.
- New: Table (`vois-table`), a simple table from the Figma Table / Cell and Table / Column Header sets: three densities, sortable headers, selected rows, a sticky header, and rows that stack in a narrow space. It has shadcn's part names and takes the place of its `table.tsx`.
- New: Chart (`vois-chart`), shadcn's Chart over Recharts on Vois tokens. It needs a text alternative, keeps the focus ring, and adds a table view and loading, empty and failed states. It installs `recharts`, a new dependency.
- **Data table looks different:** its header and cells now follow the Figma Table / Column Header and Table / Cell sets, as Table does. The header is semibold `--text-subtle` on a lighter tint over a 2px line, and 40 tall (it was 41). Columns that can sort always show an icon, and a press anywhere in the header cell sorts. The text stays 14px and the rows 48 or 64. A column that can sort gets 8px on top of its `minWidth`, for the icon and the heavier label.
- Data table: with a scrollbar that takes up room, the table was wider than its space by that much. It always scrolled sideways a little and showed an edge beside the actions. It fits now.
- Table, Data table and Chart's table: numbers are in the mono font at medium weight, and semibold in a `TableFooter`. `align="end"` turns it on, and the new `numeric` prop on a cell or column decides it by itself.
- **Segmented control looks softer:** the chosen item's edge is `--border-subtle`, where it was `--border-default`. `treatment="defined"` brings the old edge back.
- **Badge, in dark:** the solid accent badge, which is the default, is now a light blue under dark text like every other solid color. It was a mid blue. Light is the same. It follows your theme's `--icon-accent`.
- **Pagination and Calendar, in dark:** the current page, the selected day and both ends of a range have the same light blue under dark text, 10:1 where it was 3.4:1. Light is the same. Pagination's focus ring now has a 2px gap, so it shows around the current page.
- **A nested checkbox is 18:** in a table, a grid, a menu or a list of options, a Checkbox with no `size` is now 18, and 24 everywhere else. Data table, ChoiceList, ChoiceCard and the questionnaire's ChoiceGroup use the small checkbox, and the small radio beside it. Hit areas are the same. `size="default"` keeps the 24 box.
- Data table: the checkboxes sit in the middle of their row. They were 3px high. On a coarse pointer a header with a checkbox is 48 tall, so its hit area no longer covers part of the first row's.
- New check, `table-chart.test.mjs`: both in a real browser. `check-registry.mjs` lets a component read `--app-header-h`, which the app sets, when it has a fallback.

- 41 component files now start with `"use client"`, because they crashed on a Next.js server page: Card and Button when rendered at all, Switch and Pagination because they attach a handler, Badge only as a disabled link. The other component files work without the line and stay without it.
- **A changed limit:** a server page can no longer call the helpers those files export, such as `buttonVariants()` and `badgeVariants()`. Render `<Button asChild>` or `<Badge asChild>` around the link instead, or call the helper from a client file.
- Segmented control: with no `defaultValue`, it chose nothing when a server page rendered it. It now picks the first enabled item there too.
- Button and Badge with `asChild`, and FieldControl: a child that a server page sends late is now taken on. Button put the link inside a `<button>`, and FieldControl threw.
- Avatar: `src` is typed as a string only, so `next build` type-checks an app that installed it.
- The 68 items that use `cn` no longer install shadcn's `utils`. shadcn changed that file in September 2026, so in an app with an older one the install stopped to ask about overwriting it, and an agent got no component. `lib/utils.ts` now has to be there already, as `npx shadcn init` leaves it. `check-registry.mjs` fails if `utils` comes back.
- README: the install command starts with `yes n |`, which keeps your own files and installs the rest.
- New check, `check-client.mjs`: it fails when a component needs `"use client"` and lacks it, or has the line and tells its children apart by type.

- Select: the list now fades and grows from the edge nearest the field, and fades out, as the combobox and menus do. It opened and closed with no motion before. It stays 4px from the field. Under reduced motion, and with `position="item-aligned"`, it only fades.

- Alert: the action is now one soft-filled control, a text or icon button, in place of the blue link, and `AlertAction` takes exactly one element. New `placement` of `top` or `bottom` for a strip flush with a container's edge.

- Colors: synced from the Figma variables. The base palette changed, so most colors shift. A few status text, icon and solid-negative tokens point at a different step, as in Figma. The focus ring is `--blue-11` in light to keep 4.5:1.

- New: Alert (`vois-alert`), an inline message in info, positive, notice, negative and branded, styled from the Figma Alert set.

- Button: new `positive` variant (green), for the primary button of a payment action only.

- Input: date and time inputs ran off narrow screens on iOS. They now size like other fields.

- Stepper: a finished step that can be pressed was 32px. Its hit area is now at least 44px, and 48px on touch. It looks the same.

- Carousel and anchor picker: your own `onClick` or `onKeyDown` now runs alongside the built-in behavior instead of replacing it. `preventDefault` stops the built-in part.
- Number field and slider field: a typed decimal comma ("1,5") is read, where it was thrown away before.
- Color picker, color field and swatch picker: new `name` and `form` props post the value with a form.
- Amount field: a pasted amount with a currency sign or separators ("$1,234.50") is now taken, and a paste replaces the value.
- Avatar upload: with `name` set, the form now gets the accepted file. It arrived empty before.
- Likert battery: arrow keys no longer jump to the next statement. Enter, Space or a click finishes one.
- Data table: cut text is much cheaper to draw. All truncated strings share one size watcher and one canvas, and no longer re-render to show the cut. In our test on a slowed processor, the work to load 500 rows halved. No visible change.
- XY pad (also in the color picker, gradient editor and control panel): its two sliders are 24 square, the smallest target WCAG allows. Nothing looks different.
- Step slider: the thumb now comes right after the input in the markup, so the accessibility check can see the focus ring it already drew.
- Tray: the DOM motion moved to `tray-motion.ts`, which the registry item now installs beside `tray.tsx`. Opening and closing a relocated button share one setup. No behavior change.
- Data table: the middle truncation, hover preview and scroll lock code moved to `data-table-parts.tsx`, which the registry item now installs beside `data-table.tsx`. Imports do not change.
- Questionnaire: built on Vois tokens and the registry Button, Input, Textarea, Checkbox and RadioGroup. `rowFocusRing` is gone; `rowClasses` replaces it.
- Specialized inputs: check on blur, format, and clear errors as they are fixed. New VIN, money, percent, SSN and driver's license inputs; checks exported from `lib/field-formats`. `storedName` posts the stored form. SSN and license take `value`/`onValueChange`, not `onChange`.
- Segmented control, choice list, slider and swatch picker share `useControllable`. Pagination uses a real ellipsis.
- Segmented control is much simpler: one CSS-placed thumb slides behind the items and the label color fades, instead of cloning the labels into a clipped layer. A press during the resizable hover wait now turns the line active at once.

- DataTable: under 600px at most two buttons float on the selected row before the more menu, the bulk bar starts at two selected rows, and row lines use --border-pretty.
- DropdownMenu: under 640px it opens as a tray at the bottom of the screen.
- New `vois-filters`: one button for every filter of a list (an icon button below sm, a full screen drawer on a phone) and `FilterChips`.
- DataTable: under 600px an Open button leads the floating row actions where the row opens a record.

- DataTable: under 600px a tap selects a row and its actions float at the row's right edge. The Select button and the More button on every row are gone, and the name opens the record.

- DataTable: one swipe scrolls one axis on touch screens, not only one wheel gesture.

- DataTable: under 600px the selected count shows once, in the bulk bar.

- DataTable: new `allRows` prop keeps the selection through search, filters and pages. The bulk bar counts selected rows that are not shown, and `bulkActions` gets them as a second argument. Without `allRows`, nothing changes.

- DataTable: under 600px a sideways table shows checkboxes only after Select, like the stacked list.

- DataTable: under 600px a table that scrolls sideways pins only the selection box and first column. More floats over the row instead of sitting in a pinned column, so the data keeps the width.

- SegmentedControl: where `window.matchMedia` is missing (jsdom, some webviews), a pointer press now changes the choice instead of throwing.

- SegmentedControl defaults to a rounded clip-path reveal of selected fill and stationary active foreground on pointer selection. Retains Vois motion tokens, geometry and accessibility fallbacks; adds browser regressions.

- Standard IconButton treatments: Ghost, Soft and Outlined; Glass remains media-only. Ghost icon sizes now use existing Action Icon fills, Soft retains its family, and Outlined uses eight new component aliases for fills, borders and external focus ring without depending on Secondary colors. ButtonGroup adds opt-in `layout="spaced"` for icon actions, retaining the default joined layout and avoiding overlapping hit targets. Added harness examples and server regression tests.

- Consolidated Gray-5-5 into Gray-6 (#858585 in both modes); light functional borders unchanged, dark borders stay Gray-5. Deprecated CSS alias retained. Dark Icon-Subtle changes to Gray-5 for elevated-surface contrast; disabled text aliases retained. Added palette ordering, alias and composite icon contrast regression tests.

## [0.62.0] - 2026-12-28

Accessibility fixes for components that were failing the rendered check.

- Calendar: days from the next or last month use `--calendar-text-outside` (was the disabled text color, under 4.5:1). Day buttons are named "Sunday, May 26, 2024", not "May 26th", so the visible number is in the name. The token is in `figma-pending.json` until Figma has it.
- SegmentedControl: the inactive label uses `--text-secondary`, which passes contrast in dark.
- NavigationMenu: the top-level list wraps on a narrow screen. The Number roll example buttons wrap too.
- Accessibility baseline: removed the two fixed ScrollArea findings. Added NavigationMenu (Radix's own hidden focus proxy, as with Select and DropdownMenu) and the open Combobox (its trigger already wears the focus ring while the list is open).
- XyPad keeps its 20 point size. Its two hidden range inputs sit on the same spot, so the target-size findings on XyPad, ColorPicker, ControlPanel and GradientEditor are baselined as an exception (the pad itself is the pointer target; the inputs serve keyboard and screen readers).

## [0.61.0] - 2026-12-28

- Dialog and AlertDialog are 360 to 480 wide (new `--width-dialog-sm-min`), the large Dialog is 640 and a full page below 768. The values are in `figma-pending.json` until Figma has them.

## [0.60.0] - 2026-12-23

- Shared functional borders, recessed surfaces, disabled/focus/error state aliases and stronger contrast preference. Gray-5-5 light; Gray-5 dark in code to keep the popup boundary at 3:1 pending Figma palette reconciliation. No global primitive or scrim changes.
- Compact 18px checkbox/radio; standard 40 × 24 web switch (compact 32 × 20, native 52 × 32); filled thumbs, optional showIO, and hover, pressed and invalid states with independent focus.
- Compatibility aliases retained. Regenerated token CSS and updated contrast, behavior and control tests.

## [0.59.1] - 2026-12-23

### Changed

- **Dividers inside fields.** The line beside an InputGroup segment (a button or a prefix such as "https://") uses `--input-border`, was `--border-default`. After 0.59.0 it was darker than the box around it. Dark mode looks the same, since both tokens are Gray-5 there.

## [0.59.0] - 2026-12-23

Lighter field edges in light mode, and field states that read apart. The heavy gray edge looked wrong next to everything else.

- **The field edge is Gray-4 in light, was Gray-5-5.** `--input-border` for an empty field and `--border-state-filled` (was Gray-6) for a filled code slot. It is 1.6:1 on a card, under 3:1 on purpose: the visible label shows where the field is (WCAG 1.4.11, vois-tokens `DS-A11Y-004`). A field with no visible label should use `--control-border`. Dark values, and the Checkbox, Radio and Switch edges, are unchanged.
- **More contrast on request.** `vois-tokens.css` has a `prefers-contrast: more` block that puts both edges back at Gray-5-5 (3:1). It is built from the new `source/more-contrast.json`.
- **In use:** a focused field, or an open Select, Combobox, SwatchPicker or ColorField, has a white fill and a 1px `--border-state-active` edge inside the focus ring. The edge used to stay gray.
- **Filled:** an Input, Textarea, InputGroup, Select or Combobox with a value is white (`--input-active`), as in Figma. Only an empty one is soft gray. To detect it, a text field with no placeholder now gets a blank one.
- **Fixed:** a focused prefilled field kept its blue fill, although focus should win over prefill.
- `build-tokens.test.mjs` checks the light edge and its floor, the 3:1 values under more contrast, and the in-use look.

## [0.58.0] - 2026-12-23

Controls for tuning a value by hand, in light and dark. No new dependency.

- **New `vois-range-slider`:** one track with two thumbs. Dragging between them moves both, and `minGap` keeps them apart.
- **New `vois-slider-field`:** the Figma Slider Field in code. Label, scale and a value you can type in one row, 40 or 32 tall. `RangeSliderField` has two ends.
- **New `vois-number-field`:** type, step with buttons (hold to repeat) or drag a mark. `VectorField` groups two to four axes and can keep their proportion.
- **New `vois-xy-pad`**, **`vois-angle-field`** (with `AngleDial`) and **`vois-anchor-picker`:** two values at once, a direction, and one of nine points.
- **New `vois-color-picker`** (with `ColorField`) and **`vois-gradient-editor`:** for colors a person makes. A product's own surfaces still take tokens.
- **New lib `vois-control-logic`:** the number and drag helpers under them. The color and gradient helpers are `lib/color-logic.ts`, in `vois-color-picker`.
- Every slider part is a native range input. `onValueCommit` on each control runs once when a change ends.
- `npm run controls:test`: unit, server and browser tests, with the 3:1 contrast of each handle measured in both modes. The `control-panel` harness page shows them together.

## [0.57.2] - 2026-12-22

- **Fixed `vois-tray`:** the sheet's shadow and top edge no longer drop out while the height moves between steps or to a full screen. The clip that moves the top edge cut them off. Now a plate under the sheet, with no fill, draws the same shadow, 1px edge and corners at the moving top edge, and goes when the move ends. A close or a new step during the move takes it away too.
- `npm run motion-components:test` grows to 63 browser tests: the plate follows the edge, carries the shadow and goes at the end.
- The `card-stack` page opens its remove dialog from an `AlertDialogTrigger` on Remove card, so Keep card puts focus back on that button. Without a trigger the dialog sent focus to the page; the Skills browser run caught it.

## [0.57.1] - 2026-12-22

Phase 3 of the card stack plan, from a blind run of the new wallet design task (DT-08 in public Skills). No component changes.

- The `card-stack` page asks before removing a card in an AlertDialog, as JOB-CONFIRM-DESTRUCTIVE says, in place of a one-step tray. The tray card calls a one-step tray a Drawer, and two of three agents noticed the clash. Send still grows its tray out of its button.
- The detail's heading keeps a focus-visible ring in place of `outline-none` (DS-A11Y-003). All three agents copied `outline-none` onto the heading they focus.
- The remove tests open the dialog by role, and one checks that Keep card puts focus back on Remove card.

## [0.57.0] - 2026-12-22

Phase 2 of the card stack plan (vois-components 1.73.0). Stacks that do not set the new props behave as before.

- **`vois-card-stack` removes a card:** `CardStackHeader` takes `removing` and `onRemoved`. With `removing`, the open card folds away where it is (it shrinks to 90% and fades over `--motion-duration-base`), then `onRemoved` fires so you take it out of `cards` and close it. The cards behind come back to full strength and focus goes to the new front card. Under reduced motion it only fades, over `--motion-duration-fast`. An empty stack no longer breaks.
- The `card-stack` page's detail gets Send, which grows its tray out of the Send button, and Remove card, which grows a confirm tray out of its button and folds the card away once confirmed. Escape closes a tray before the detail.
- `npm run motion-components:test` grows to 62 browser tests: Send growing its tray, Keep card, the fold away and the new front card, and the fold under reduced motion.

## [0.56.0] - 2026-12-22

Phase 1 of the card stack plan (vois-components 1.72.0). Nothing that shipped before changes.

- **New `vois-card-stack`:** a pile of cards (`CardStack`, `CardStackHeader`). Each card behind peeks out a strip as tall as `--hit-area-min`, so the strip is a full-size tap target. Pressing a card behind brings it to the front while the others step back one place, over `--motion-duration-base`, and focus stays on it. Pressing the front card opens it: it travels into `CardStackHeader` as one element (built on `vois-shared-element`) over `--motion-duration-slow`, and the cards behind close the gap, dim and drop back 4%, and cannot be pressed. Closing carries it home to the front and returns focus to it. Under reduced motion nothing travels or scales: moved cards and the header fade in at their places over `--motion-duration-fast`.
- `MOTION_ITEMS` adds it. New `card-stack` page: a wallet with Everyday, Savings and Travel cards; the open card's detail has Back and Escape, with focus on the card's name.
- `npm run motion-components:test` grows to 58 browser tests: bring to front, open, Back, Escape, Back during the opening move, the keyboard, and reduced motion.

## [0.55.1] - 2026-12-22

Step 3 of the persistent-element plan. No component changes.

- New `send-journey` harness page: one flow with the five motion moves in order. The floating button grows the Quick actions tray out of itself (`origin`); Send money swaps to Send to in the same sheet; picking a contact shrinks the tray back into the button, then the contact's row travels to the Send screen's header and changes size and state there (`SharedElement`); Continue grows the Review tray out of itself; and Add a note expands Review to the full screen (`full`), Done bringing it back. Six real-browser tests cover each move and reduced motion.

## [0.55.0] - 2026-12-22

Button relocation for `vois-tray` (vois-components 1.71.0). Trays without the new prop behave as before.

- **`vois-tray` takes the screen's button into the tray:** pass `relocate`, a ref to (or the element of) a screen's primary button whose action the tray's step repeats in its `TrayFooter` with the same label. Instead of rising, the sheet's top edge rises from the button's row; the footer's button starts at the screen button's box, corners, fill and text color and moves to its own over `--motion-duration-base`, and the header, content and the secondary action fade in over the second half. The screen button is hidden while the tray is open. Closing it any way carries the button back to its place, then the tray closes, the screen button shows again and takes focus. If no footer button has the same label, the tray rises from the edge and logs a warning. Reduced motion fades the tray in and leaves the button alone. Use `origin` or `relocate`, not both.
- New `tray-move` page: a Send button on a screen moves into the Review tray, where Edit fades in beside it.

## [0.54.1] - 2026-12-21

Fixes from the first real-browser run of 0.54.0.

- **`vois-tray` grows from a button that sits above the sheet's top edge:** a floating action button often does. The tray used to skip the grow and rise from the edge. Now the sheet holds itself taller while it grows (its content held in place), starts as the button's box and its top edge travels down to its own place. The shrink back does the same.
- Focus goes back to the `origin` button when the tray closes. It used to land on the page, because the button was hidden before the dialog noted what had focus.
- A close during a grow or a step change now lets go of that move before it measures the sheet, so the shrink starts from the sheet's real size.
- The real-browser tests read a clip in the short form the browser gives back (`inset(40px 0px 0px)`), which hid the full-screen expand from them.

## [0.54.0] - 2026-12-21

Step 2 of the persistent-element plan (vois-components 1.70.0). Trays without the new props behave as before.

- **`vois-tray` grows out of its button:** pass `origin` (a ref or the element), such as a floating action button. The sheet starts as the button's box, corners and fill and grows to its own box over `--motion-duration-base` with an `inset()` clip, the fill easing from the button's to the sheet's, while the step content fades in over the second half. The Drawer's slide is off for it. The button is hidden while the tray is open; closing it any way (Close, the backdrop, Escape) shrinks the sheet back into the button, then the tray closes and the button shows again with focus. If the button is off screen or outside the area the tray covers, the tray rises from the edge instead. Reduced motion fades in place and leaves the button alone.
- **`vois-tray` expands to a full screen:** a `TrayStep` with `full` fills the screen (square corners, the top safe area, no handle, the step scrolls). Moving to or from it runs the same clip over `--motion-duration-slow`, the top corners flattening or rounding as it goes, and Back reverses it.
- The Tray now always controls its Drawer, so it can hold it open while it shrinks. `open`, `defaultOpen`, `onOpenChange` and `trigger` work as before.
- New `tray-grow` page: a floating action button opens Quick actions, whose Add a note step expands to a full screen, and a Continue button opens a Review tray.
- `npm run motion-components:test` grows to 41 browser tests: the grow from the floating button, the shrink on Close and on Escape, the grow from Continue, the expand and Back, and reduced motion.

## [0.53.0] - 2026-12-21

Step 1 of the persistent-element plan (vois-components 1.69.0). Nothing that shipped before changes.

- **New `vois-shared-element`:** one element in two places (`SharedElement`, `SharedElementContent`, `SharedElementGroup`). Render one copy at a time with the same `id`; when one leaves and the other arrives in the same update, it travels from the old box to the new one with Motion's layout animation, position and size together, over `--motion-duration-base`, or `--motion-duration-slow` with `travel="large"`. A `radius` token on both copies makes the corners follow. A change mid-move continues from where it is. With nothing to travel from it fades in place, except on the page's first render. Reduced motion fades in place over `--motion-duration-fast`. `SharedElementContent` keeps text from stretching and crossfades content that differs between the states. A console warning names an id with two copies on screen.
- `MOTION_ITEMS` adds it. New `shared-element` page: a contact row opens into its detail header and Back carries it home, with focus on the name and back on the row.
- `npm run motion-components:test` grows to 35 browser tests: open, Back, Back during the opening move, the keyboard, and reduced motion.

## [0.52.0] - 2026-12-21

Phase 3 of the send-flow prototype: Confirm (vois-components 1.68.0). Nothing that shipped before changes.

- **`vois-button` gains `collapsed` and `collapsedLabel`:** for a committing action whose surface closes next (motion-context.md section 3). The button locks at once, eases to its disabled look and narrows into a circle holding a Spinner over `--motion-duration-fast`, the label fading out in the same move. It stays enabled and focused, and its name becomes `collapsedLabel`. Setting it back to false returns the button at once. Reduced motion keeps the width and crossfades. Plain CSS on an inline width, so the Button still installs without Motion.
- **The Send screen ends the flow:** the tray's Send button collapses, the tray closes, and the spinner travels to the Activity tab over `--motion-duration-base` as one indicator, then the status there morphs from Sending to Sent. Under reduced motion, or with the tab off screen, it fades in at the tab. The hand-off lives in the harness story, not the registry, for now. New `button-collapse` page.
- `npm run motion-components:test` grows to 30 browser tests: the collapse with a pointer, a failure, the keyboard and reduced motion, and the hand-off with and without reduced motion.

## [0.51.1] - 2026-12-21

- **Fixed `vois-tray`:** a step change made with the pointer now moves the top edge with the `inset()` clip. Before, the sheet mounts in the Drawer's portal after the Tray renders, so the Tray never recorded its opening height, read it as 0 and swapped at once. The Tray now watches the sheet from a callback ref. Caught by the browser test for the clip move, which now says what the sheet did when it fails.

## [0.51.0] - 2026-12-21

Phase 2 of the send-flow prototype: the step tray (vois-components 1.67.0). Nothing that shipped before changes.

- **New `vois-tray`:** a bottom vois-drawer used as a sequence of steps (`Tray`, `TrayStep`, `TrayFooter`, `TrayTrigger`). One sheet stays open while the steps swap (`DS-MOTION-004`). Its height follows each step with the clip-path approach from motion-tray.md: the bottom edge stays, the top edge moves with an `inset()` clip over `--motion-duration-base`, and the old step fades out while the new one fades in. The header is one icon button, Close on the first step and Back after, and a TextMorph title. A new step during a swap starts from the height on screen. Focus moves to the title after the swap. A keyboard change swaps at once, and reduced motion resizes at once and crossfades over `--motion-duration-fast`. The shadow over the top edge is clipped while the height moves, the catch the spec names.
- **New `vois-icon-morph`:** one icon whose job changes in place. Close to back and menu to close turn one icon from 90 degrees over `--motion-duration-fast`; any other pair crossfades with the DS-SURFACE-014 values on `motionSpring.standard`; reduced motion fades. Built-in close, back and menu icons, and `icons` to add more.
- `MOTION_ITEMS` adds both. The Send screen's Continue opens the tray: Review (to, amount, speed, fee, total), then Choose speed with the segmented control, and Back.
- `npm run motion-components:test` grows to 24 browser tests: the turn, the crossfade and reduced motion for IconMorph; the open state, the clip move and its release, Close to Back, focus on the title, Back, a keyboard change, reduced motion, Back during a swap and Close for the Tray.

## [0.50.0] - 2026-12-21

Phase 1 of the send-flow prototype: the first registry items that animate with Motion (vois-components 1.66.0). Nothing that shipped before changes.

- **New `vois-text-morph`:** a one-line label whose shared letters travel to their new place while the others fade and rise by `--motion-distance-short`, in one `--motion-duration-base` (motion-morphs.md section 1). It crossfades when the labels share too little or are over 48 graphemes, and always under reduced motion. Screen readers get the final text once.
- **New `vois-number-roll`:** a live number where only the changed digits roll, keyed by place, over `--motion-duration-fast`. A new place fades in and the rest glide. Above two updates a second the digits swap at once. Reduced motion crossfades. A polite status announces the settled value; `live={false}` for a figure that follows typing.
- **New `vois-amount-field`:** a large typed money amount on a real `inputmode="decimal"` input. Each typed digit rises into place inside its mask, a deleted one drops out, separators glide, and the figure scales to fit its width, never below `minScale` (0.5). `max` sets `aria-invalid` and `data-invalid`, with no shake. Ignores letters, a second point and digits past the currency's decimals.
- **New `vois-motion-logic`:** the helpers from `motion-logic.md` (`alignLabels`, `keyedNumberChars`, `keyedTypedChars`, `fitScale` and the rest) as `lib/motion-logic.ts`, written from the doc by `scripts/build-motion-logic.mjs`. `check-registry` fails when the file is stale.
- `MOTION_ITEMS` now lists the three new components, each depending on `motion@15.0.3`.
- Harness pages `text-morph`, `number-roll`, `amount-field` and `send-flow` (a Send screen: recipient, amount, converted line, helper line, Continue).
- New `npm run motion-components:test` (14 browser tests): the letters that stay, the crossfade, reduced motion and a second press for TextMorph; the digits that roll, a new place, reduced motion and fast updates for NumberRoll; typed digits, separators, ignored keys, fit to width, max and reduced motion for AmountField; and the Send screen end to end. It skips where Chromium is not installed.

## [0.49.0] - 2026-12-21

Groundwork for components that animate with Motion (motion.dev). Nothing that ships today changes how it moves (vois-tokens 1.58.1).

- **New item `vois-motion-tokens`:** `lib/motion-tokens.ts` with `motionDuration` (seconds), `motionDistance` (px), `motionEase` (cubic-bezier points) and `motionSpring.standard` (bounce 0 at the base duration). `build-tokens.mjs` writes it in the same run as `motion-tokens.css`, from the same values, and `--check` fails if it is stale. It does not import Motion.
- **Motion is pinned and fenced.** `motion` 15.0.3 is an exact dev dependency, for the harness and the type check. `check-registry` fails when an item imports Motion and is not listed in `MOTION_ITEMS` (empty today), when a listed item does not depend on `motion@15.0.3`, and on any `framer-motion` import. The existing components stay on CSS transitions.
- New `npm run motion-tokens:test`: every token goes through Motion's own `Transition` type in strict TypeScript. `build-tokens.test.mjs` checks that every value in the TS file equals the CSS file, and `check-registry.test.mjs` covers the Motion fence.

## [0.48.0] - 2026-12-21

Two places where a component disagreed with the motion specs, settled toward the Family motion the specs come from (vois-components 1.65.0).

- **Drawer:** the slide, the scrim fade and the settle after a drag run on `--motion-duration-base` (250ms) with `--motion-ease-standard`, the open and dismiss timing in `vois-components` `motion-tray.md`. They ran on `--motion-duration-slow` (400ms) with `--motion-ease-emphasized`. `DS-MOTION-002` still allows the slow token for a large surface; it is a ceiling, not the default. Reduced motion is unchanged: no slide, a fade in on `--motion-duration-fast` and out on `--motion-duration-instant`. `npm run drawer:test` checks the new timing.
- **SegmentedControl:** a pointer press slides the chosen fill from the old item to the new one over `--motion-duration-fast` with `--motion-ease-standard`, as `motion-morphs.md` (Directional transition) asks for a segmented control. The slide is a separate fill (`data-slot="segmented-control-thumb"`, hidden from assistive tech) that moves with transform only; the labels stay put. A keyboard choice (Space or Enter), a value the app sets and reduced motion swap the fill in place as before (`DS-ANIMATION-003`, `DS-ANIMATION-004`). A press during a slide starts the next one from where the fill is (`DS-MOTION-006`). Each item now carries `data-value`. A `ref` on `SegmentedControl` still reaches the root.
- New `npm run segmented-control:test` (5 browser tests): the pointer slide and its tokens, no slide from the keyboard or under reduced motion, a press during a slide, and the new item always ending with its own fill. It skips where Chromium is not installed.

## [0.47.0] - 2026-12-21

The last touch targets, and the seven design calls PR 210 left open, each set to its suggested default (vois-components 1.64.0).

- **Touch targets reach 48 on five more items.** Menubar and NavigationMenu triggers, ToggleGroup items, and the Toast's action and close X get `--hit-area-coarse` under `any-pointer: coarse` (DS-A11Y-001). Pagination numbers, Previous and Next now take a 44 square to the pointer (the numbers were 32 wide), 48 on a coarse pointer, and the row gap grows from 12 to 16 there so neighboring areas meet and don't overlap. Nothing visible changes size. ToggleGroup items grow in height only, because they touch.
- **DropdownMenu:** checkbox and radio items keep the menu open when chosen. Pass `closeOnSelect` to close it. Plain items still close it. Arrow keys wrap in the menu and in submenus (`loop` defaults to true).
- **Menubar:** arrow keys wrap inside each menu and submenu (`loop` defaults to true on `MenubarContent` and `MenubarSubContent`). Its checkbox and radio items still close the menu.
- **Command:** Up and Down wrap (`loop` defaults to true), so the Combobox list wraps too. In a `CommandDialog` the first Escape clears the search when it holds text, and the next closes the palette. A `Command` on the page clears on Escape too; in a Popover the first Escape still closes. `CommandInput` keeps its own search when no `value` is passed; a controlled one clears through `onValueChange("")`.
- **Accordion:** `type` defaults to `"single"` and `collapsible` to true, so pressing the open heading closes it. `collapsible={false}` keeps one item open. `type="multiple"` is unchanged.
- **Card:** a card with a `CardLink` inside shows the hover and pressed looks by itself. `interactive` is ignored and marked deprecated, so it can no longer make a card look clickable with nothing to click. The harness stories drop it.
- **Kept as they are, on purpose:** disabled items leave the tab order in Accordion, Collapsible, Tabs, ToggleGroup and DropdownMenu, as Radix does, so they all match. The Spinner's default spoken text stays "Loading". Only their card notes change.
- `npm run card-gaps:test` gains 7 tests (26 in all). The menu, Escape and wrap fixes need a browser, so those tests read the code; the Accordion, Card and Pagination ones render on the server.

## [0.46.0] - 2026-12-21

Components now do what their behavior cards say, where the cards found a gap in Vois code (vois-components 1.63.0).

- **Touch targets reach 48.** Badge links and buttons, Checkbox, Radio, Switch, Slider, Segmented control items, the Inspector toggle, and AvatarUpload's corner X and Undo get `--hit-area-coarse` under `any-pointer: coarse`, as the Button already did (DS-A11Y-001). Nothing visible changes size.
- **Disabled links can't be followed.** A Badge or Button rendered as a link with `aria-disabled` leaves the tab order, and its press, Enter and middle-click do nothing. A plain `<a>` also loses its href, so Open in new tab does nothing either. A router link component keeps its href, since it may need one.
- **Avatar:** `loading="lazy"` on AvatarImage now waits to fetch the photo until the avatar is within 200px of the viewport (Radix fetches with `new Image()`, which ignores it). Changing `src` keeps the old photo until the new one has loaded, so the initials don't flash. `useSteadySrc` moved here from AvatarUpload, which imports it.
- **Spinner:** an `aria-label` is read as the label (it used to land on the hidden svg). `label` wins when both are given.
- **CollectionGrid:** `role="list"` for Safari with VoiceOver, and each item width is the larger of its token and the same width in rem, so a larger browser text size drops a column.
- **ToggleGroup** is horizontal by default, so Up and Down no longer move focus in its row.
- **InputOTP** slots are `aria-hidden`, so a screen reader reads the code once, from the input.
- **Accordion:** AccordionTrigger takes `level` (2 to 6, default 3) for the heading. A `forceMount` AccordionContent is hidden while closed (it closes at once, with no exit animation). **Tabs:** a `forceMount` TabsContent is hidden while inactive.
- **Dialog:** only the DialogBody scrolls, so the header and footer stay in view with long content (DS-MODAL-004). Content outside a DialogBody scrolls as a whole, as before.
- **Progress** fills from the start side, so from the right on a right-to-left page.
- **ScrollArea:** the viewport takes `tabIndex={0}` while it overflows and holds nothing focusable, so Safari's keyboard can scroll it too.
- **NavigationMenu:** the header comment no longer says Down opens a panel (it only moves into an open one).
- **Questionnaire:** the NPS question uses the Vois Slider and shows no thumb, no fill and "Not answered" until the first answer (`vois-questionnaire` now needs `vois-slider`). A long answer grows from `rows_start` to `rows_max` lines, then scrolls. Required questions set `aria-required` where ARIA allows it (text fields and radio groups; a Likert fieldset gets the radiogroup role); checkbox groups, the NPS slider and ranking say Required in the legend. Helpers are tied to their field or group with `aria-describedby`. Rows, fields and the results heading use the Vois focus ring instead of the shadcn ring. Result bars grow over `--motion-duration-base` (250ms) and fade in over `--motion-duration-fast` under reduced motion. New copy string `notAnswered`.
- `npm run card-gaps:test`: a server render checks each fix's first render (19 tests). Effects don't run there, so the Avatar swap, the lazy fetch after scrolling, the ScrollArea tab stop and the bars' timing are checked by reading the code. Eight mutations (one per fix) each fail a test.

## [0.45.0] - 2026-12-21

- **New item `vois-avatar-upload`** (`vois/avatar-upload/avatar-upload.tsx`), from the Figma Upload Profile and Logo set (Indicators page). A field for setting a profile picture (`shape="profile"`, a circle) or a workspace logo (`shape="workspace"`, a rounded square), at 48 (`sm`, the default), 64 and 88.
  - The picture is one button. Empty, it shows a green plus and opens the file picker. Filled, it shows a white ellipsis and opens the Figma Profile Edit Dropdown (Upload picture, Remove current picture) when `onRemove` is given. Hover and press lay `--bg-overlay-dark` over it; focus is the Vois ring.
  - Not in Figma yet, added on request: `status` (positive, warning, critical) puts a status mark in the bottom-right corner with its own glyph and a required `statusLabel`, and `removeAction="corner"` puts an X in the top-right corner. See `FIGMA-TODO.md`.
  - Checks the picked file against `accept` (PNG, JPG and WebP by default) and `maxSize` (2 MB) and says why it was turned away; shows the file under a spinner while `uploading`; announces errors, "Uploading" and "Picture removed" in one status line; offers Undo with `onRestore`; moves focus back to the picture after a remove.
  - Swapping the picture keeps the old one until the new one loads, and the glyph waits 300ms before it shows, so it does not flash (the gaps in Avatar's card).
  - Needs `vois-avatar`, `vois-dropdown-menu` and `vois-spinner`. Harness page `avatar-upload`.

## [0.44.0] - 2026-12-21

- **Spinner: short waits show nothing.** A Spinner keeps its space but stays invisible for `delay` (default `SPINNER_DELAY`, 400ms), so an action that ends sooner never flashes it. `delay={0}` shows it at once. A `delay` that is negative or not a finite number is read as the default, never as no wait. Standalone, its `role="status"` region mounts empty and gets the label when the arc shows, so screen readers hear it then.
- **`useDelayedLoading(loading, { delay, minDuration })`**, exported from the spinner: false until `loading` has lasted `delay` (400ms), then true for at least `minDuration` (`SPINNER_MIN_DURATION`, 500ms) even if loading ends sooner, so a spinner that appears never blinks off a moment later. Render `<Spinner delay={0} />` while it is true.
- **Button: lock at once, spinner later.** `loading` still sets `aria-busy` and `aria-disabled` and ignores presses from the first render, but the label stays visible and no spinner shows until loading has lasted 400ms. A spinner that showed stays at least 500ms, and the button stays locked while it shows, so what you see and what you can press agree. A quick save no longer flashes. The announcement after about a second is unchanged.
- The spinner file now starts with `"use client"`, because it uses hooks.
- `npm run spinner:test`: a server render checks the first render (invisible, empty status), `delay={0}`, a bad delay on the first render, `aria-hidden`, a loading Button (locked, no spinner yet), a Button that is not loading, and the hook's first value. The timers themselves, and the guard that reads a bad delay as 400ms, are not run: a server render runs no effects. Three mutations (no Button `delay={0}`, no default wait, a status filled on mount) each fail a check.

## [0.43.1] - 2026-12-20

- **Resizable: the divider's hover color waits for hover intent** (vois-tokens `DS-SPLIT-001`). The line turns `--border-state-active` only after the pointer rests on it for `--motion-duration-instant`, so a pointer that crosses it on the way somewhere else does not light it. A press and a drag still turn it at once, and leaving the line turns it back at once. Nothing fades: the color changes in one step after the wait. The browser test checks the wait, the press and the way back.

## [0.43.0] - 2026-12-20

Reduced motion now fades instead of cutting (vois-tokens `DS-ANIMATION-004`, 1.53.0). Before, every item switched motion off under `prefers-reduced-motion`, so menus, dialogs and panels popped in and out and color changes snapped. Now nothing moves and nothing cuts:

- **Overlays fade in place.** Dialog, Alert Dialog, Dropdown Menu, Menubar, Popover, Hover Card, Tooltip, Navigation Menu, Toast and Drawer drop their slide, rise or grow and only fade: in on `--motion-duration-fast`, out on `--motion-duration-instant`, with `--motion-ease-standard`. The scrims of Dialog and Alert Dialog were already opacity only, so they now run for everyone. Command and Combobox get it through Dialog and Popover.
- **Navigation Menu fades out on close**, with motion allowed or not. Before, Radix removed the viewport, and the panel in it, the moment the menu closed, so the panel's exit fade never showed.
- **Accordion, Collapsible and Inspector sections** change height at once and fade their content in and out.
- **Carousel:** a Previous or Next press (or a call to `useCarousel().scrollPrev` / `scrollNext`) still jumps, then fades the slides in over `--motion-duration-fast`. An arrow key jumps with no fade (`DS-ANIMATION-003`).
- **Color changes keep their timing** in Badge, Button (its press scale still needs motion), Calendar, Card, Checkbox, Choice List, Input, Input Group, Input OTP, Inspector, Menubar, Navigation Menu, Pagination, Segmented Control, Scroll Area, Stepper, Switch, Tabs, Toggle Group and the questionnaire rows. Where a transition also lists `box-shadow`, reduced motion keeps only the color properties, so an edge or ring changes at once.
- **Tap to rank:** under reduced motion the other rows step into place while one is dragged or moved by key, instead of gliding (dnd-kit's sortable transition is off there).
- **Unchanged on purpose:** the Switch thumb, the chevrons in Inspector and Navigation Menu, the Navigation Menu viewport's resize, a determinate Progress or poll bar, Radio Group and Choice Card rings, the Slider thumb ring and the Button press scale still change at once under reduced motion. Loops still stop: the Spinner arc, the Data Table skeleton pulse, the Input OTP caret blink and the indeterminate Progress sweep. The Field error shake is still skipped.
- `npm run reduced-motion:test`: checks every item's classes and keyframes without a browser, and opens each overlay with reduced motion emulated in a real browser. `drawer:test` now expects the fade.

## [0.42.1] - 2026-12-20

- Combobox: when the popup opens, a screen reader now hears the chosen option first. cmdk only points the search field at the highlighted option after the highlight moves, so the field pointed at nothing until you pressed an arrow key. Found by the new `combobox:test` check in a real browser.

## [0.42.0] - 2026-12-20

- Combobox: the list is named "Options" (new `listLabel` prop) instead of cmdk's default "Suggestions", which told screen reader users the wrong thing about a list of options.
- `combobox:test` checks what a screen reader is told, in a real browser: each trigger's name and description, the invalid and disabled states, the named dialog and search field, the option the search field points at as you move, disabled options, and checked options in multiple mode. A person still has to listen with a real screen reader for wording and timing.

## [0.41.0] - 2026-12-19

- Add `vois-combobox`: search a list and choose one value, or several with `multiple`. It is built from `vois-popover` and `vois-command` (cmdk), the shadcn/ui recipe, so it adds no library. The trigger has the Vois Input heights and states and the combobox role. Typing filters by label ignoring case and accents, the arrow keys skip disabled options, and Enter chooses. Single mode closes and returns focus to the trigger, and multiple mode toggles, keeps the list open and clears the search. A visually hidden native select submits the value, checks `required` and follows a form reset. Chips, a clear button and server results are not built. Its page is on `registry.voisdesign.com/components/combobox/`.

## [0.40.0] - 2026-12-19

- `registry.voisdesign.com` has a page for every component at `/components/<name>/`: the real component in the light and dark theme to try with the keyboard (with its open states, where it has them), every rule from its behavior card with whether it is built in or yours to add, the tokens its own file names with their light and dark values, and the known limits of the accessibility check. The home list links to each one. Every part is built from `registry.json`, the harness stories, the behavior cards (`vois-components/behaviors`) and the token CSS on each build, and the build fails if a page would leave out a card line or a card has no component (`scripts/component-pages.mjs`).
- The accessibility harness can be built under a base path. The site serves it at `/harness/`, where the component pages embed it. CI still builds it at `/`.

## [0.39.1] - 2026-12-19

- Switch: Enter does nothing when the form's submit button is inside a disabled `<fieldset>`, as the browser does. Before, it pressed that button anyway.

## [0.39.0] - 2026-12-19

- Button: `type` defaults to `button`, so a Button inside a form no longer submits it unless you pass `type="submit"`. **Check your forms:** a submit Button that relied on the old default needs `type="submit"` now. With `asChild` the child keeps its own type, and a native `<button>` child with none gets `button`.
- Button: after about a second of `loading`, screen readers hear "Loading" (or `loadingLabel`) from a polite live region outside the button. A quicker action stays silent, and the button's name does not change (`DS-A11Y-037`).
- Switch: Enter no longer toggles it. Enter submits the form the Switch is in, the way it does from a native checkbox. Space still toggles.
- Tooltip: opens after 400ms on hover instead of at once, and at once on keyboard focus. A `TooltipProvider` around the page now sets the timing for every Tooltip inside it; before, each Tooltip's own provider overrode it.
- Command: `CommandDialog` names its search field with its `title`, or with the new `label` prop, so screen readers no longer fall back to the placeholder (`DS-A11Y-030`).

## [0.38.0] - 2026-12-12

- `registry.voisdesign.com` has a home page: how to install, and a searchable list of every item with its command. It looks like vois.design and is built from the registry's own Button, Input and Icon Button. `npm run build` writes it to `public/`, from `site/` and `registry.json`.

## [0.37.1] - 2026-12-12

- The registry is hosted at `registry.voisdesign.com`, not `registry.vois.design`.

## [0.37.0] - 2026-12-12

- The registry is hosted at `registry.vois.design`.
- Every item declares what it needs, so one `shadcn add` installs the tokens, theme and imported items. Before, some names (such as `vois-input`) pointed at shadcn's own registry.
- Add the shadcn/ui MIT notice. It installs with `vois-tokens`.

- Add `vois-data-table`: pinned header, first column and row actions, one-axis scrolling, middle truncation (`MiddleTruncate`), three-state sort, range selection and a floating bulk bar. Rows open a record and move with the arrow keys. It can stripe rows and show a hover card on chosen cells. It has paging, loading and load-error states, and stacks into a list on a phone when it has 4 or fewer columns.

- Rectangular Buttons scale from a configurable base radius. Their focus outlines follow the resulting corners.

- Add specialized inputs for email, phone, URL, US ZIP code, and person name.

- Enabled Switch thumbs use white in both themes.

- Field labels support a stacked description, a help tooltip, and a trailing slot for status or actions.

- Use `--border-pretty` for decorative menu, popup, panel, drawer, static card, and separator edges.

- Calendar dates form a continuous range band within each week, and the caption opens a month picker.

- Consecutive selected checkbox rows share one outer border in a choice list.

- Selected radios in invalid choice lists and cards use `--icon-negative`.

- Dialog and Alert Dialog surfaces have no outer border. Command Dialog retains its menu outline.

## [0.36.0] - 2026-12-04

- **`vois-field`: optional error shake.** `Field` takes `errorMotionEvent`, a number the caller bumps for a rejected submit. Each change shakes the control once (the `InputGroup` around it when there is one), as `DS-ANIMATION-010` says: its keyframes, `--motion-duration-shake`, `--motion-distance-shake` and `--motion-ease-emphasized`, for a pointer or a keyboard submit. No shake under reduced motion, for a disabled or read-only control, or when a token is missing or not a number. Typing cancels a running shake. A bump on a field that is not invalid yet waits for the rest of the same task, so a `FieldError` that shows one render later still shakes, and a field that turns invalid later does not. A `ref` passed to `Field` still gets the element.
- **`vois-tabs`: the trigger and the panel no longer rely on a host's reset.** The trigger sets box sizing, appearance, border, background, padding and font inheritance itself, and a panel with the `hidden` attribute stays hidden. Pill and underline look the same as before: the variant classes are more specific and still win.
- New `npm run field:test` and `npm run tabs:test`, real-browser tests wired into CI. Each guard was removed in a copy and a test failed. `tabs:test` runs with Preflight cut out of the stylesheet.
- Port to the public repo byte for byte after this merges.

## [0.35.0] - 2026-12-04

- `motion-tokens.css` adds `--motion-duration-shake` and `--motion-distance-shake` for the error shake (`DS-ANIMATION-010`). Pending in Figma.
- Port to the public repo after this merges.

## [0.34.1] - 2026-12-03

- **`vois-dropdown-menu`: a second Escape pressed while the submenu is still fading now closes the menu.** The submenu stays mounted for its exit animation and is still the top layer, so the second Escape reached it, and it only closed itself again. It now lets Radix close the menu when it is already closing. The browser test presses both Escapes with no wait between them, and failed before the fix.
- Port to the public repo byte for byte after this merges.

## [0.34.0] - 2026-12-03

- **`vois-dropdown-menu`: submenus use the safe polygon.** Crossing an item on the way to an open submenu no longer picks it or closes the submenu, however slowly the pointer travels (Radix's own shape expired after 300 ms). A pointer that turns away picks the item at once, and one that stops inside the shape picks it after 50 ms. The item needs `vois-safe-polygon`, which `registryDependencies` installs. Mouse only.
- **`vois-dropdown-menu`: Escape in a submenu closes only the submenu**, with focus back on its trigger. A second Escape closes the menu. Radix closed the whole menu on the first. `DropdownMenuSub` is controlled inside for this and still takes `open`, `defaultOpen` and `onOpenChange`.
- A held item that the pointer leaves for the submenu no longer lets Radix focus the menu. That focus move would close the submenu, so without this the shape held the item but the submenu still closed on arrival.
- New `npm run dropdown-menu:test`: a real-browser test on a clock the page cannot move. It covers the diagonal, a path slower than 300 ms, the stop, the turn away, and both Escapes. Each guard was removed in a copy and its test failed.
- Port to the public repo byte for byte after this merges: `scripts/check-mirror.mjs` fails if anything tracked in `registry/` differs.

## [0.33.0] - 2026-12-03

- **New item: `vois-safe-polygon`** (`registry:lib`, installs as `lib/safe-polygon.ts`). The hover rule for a pointer that travels toward an open popup, with no dependency: the hull of the pointer and all 4 popup corners, drawn again on every move; a move inside it holds back the item the pointer crosses, a move outside it, such as a turn away, lets that item respond at once, and a pointer that stops inside it lets the item respond after 50 ms. No close delay. A missing, non-finite, empty or inverted rect holds nothing. `npm run safe-polygon:test` tests the geometry and the timing on a fake clock.
- **`vois-menubar`: the safe triangle is replaced by the safe polygon.** The triangle ran from the pointer to the 2 nearest corners of the menu. It held a trigger the pointer crossed on the way, but a pointer that stopped on that trigger sent no more events, so the trigger never responded. The shape now joins all 4 corners and is drawn again on each move, so a turn away switches at once and a stop switches after 50 ms. Mouse only, as before. The item needs `vois-safe-polygon`, which `registryDependencies` installs.
- **`vois-menubar`: hovering from one menu to the next no longer closes the bar.** With the exit animation, the menu that was closing stayed mounted, and when focus entered the next menu it dismissed itself, and Radix closed the whole bar, the new menu too. It showed only with motion on, because reduced motion unmounts the old menu at once. The same happened for Arrow Right from an open menu. `MenubarContent` now ignores a press or focus outside itself once another menu is the open one, so the menu that is closing has nothing left to dismiss. The same dismissal also closed the bar when you clicked an item in the new menu while the old one was still fading. This was in every earlier version, and the old test only checked `preventDefault`, so it never saw it.
- **A hold ends when anything else changes the open menu.** A click or a key on the held trigger within the 50 ms, or the bar closing, cancels the hold, so the timer cannot pull focus out of a menu the person just opened. A pointer that leaves the bar and its menus forgets its last position (`reset`), so one that comes back is not drawn from where it left.
- The menubar browser test now runs on a clock the page cannot move by itself, so "after 50 ms" and "at once" are exact. It covers the diagonal, the stop, the turn away, a move along the bar, a pointer that leaves a held trigger for the page, a click during the hold, a pointer that comes back from the page, Arrow Right from an open menu, Escape and an outside click.
- The count in `README.md` is 53 items (49 components, 2 theme items and 2 libs).
- Port to the public repo byte for byte after this merges: `scripts/check-mirror.mjs` fails if anything tracked in `registry/` differs.

---

## [0.32.2] - 2026-11-27

Docs and comments only; no item changes.

- `README.md` counted forty-six items. `registry.json` has 52 (49 components, 2 theme items, 1 lib), and the list under the count is not complete, so it now says so.
- "`vois-components` Job 5" is `JOB-SWITCH-VIEWS` in `README.md`, `tabs.tsx` and `segmented-control.tsx`. Jobs have no numbers since vois-components 1.45.0.
- `README.md`, `harness/README.md`, `harness/build.mjs` and `scripts/menubar.test.mjs` name `vois-loop` scripts and the `a11y` workflows, which exist only in the private repo. Each now says so, because this folder is mirrored to the public repo byte for byte.

---

## [0.32.1] - 2026-11-25

Contrast fixes found by the rendered accessibility check on `main` (axe-core 4.14.1, Chromium 1255).

- **Dark `--select-soft-active` is `Blue-A3`, was `Blue-A5`.** `Blue-A5` over the popup surface gave `#495e73`, so the checked Menubar item had `--text-accent` at 3.8:1 and its shortcut at 3.1:1. On `Blue-A3` the accent text is 4.9:1. Light is unchanged. It is a pending Figma change (`source/figma-pending.json`, `FIGMA-TODO.md`).
- **Dark `--text-negative` is `Tomato-6`, was `Tomato-7`.** A destructive Menubar item was 4.3:1 on the popup surface. `Tomato-6` is 5.7:1 there and 5.2:1 on the highlighted row. Light is unchanged. Also a pending Figma change.
- **A shortcut in a checked Menubar or Dropdown Menu item uses `--text-secondary`.** `--text-hint` is 4.0:1 on the `Blue-A3` row.
- **Calendar weekday headers use `--text-hint`, were `--text-state-disabled`.** They are labels, not disabled controls, and the disabled color was 4.05:1 on white and 3.8:1 on the dark surface.

Not fixed here: Calendar days from the next or last month (drawn as disabled but still clickable, 4.05:1) and the selected day in dark (white on `Blue-9`, 3.5:1).

---

## [0.32.0] - 2026-11-25

- **New item: `vois-drawer`**, shadcn's Drawer on Vaul 1.1.2 (an exact dependency). Parts: `Drawer`, `DrawerTrigger`, `DrawerPortal`, `DrawerOverlay`, `DrawerContent`, `DrawerClose`, `DrawerHeader`, `DrawerBody`, `DrawerFooter`, `DrawerTitle`, `DrawerDescription`. It is a modal that slides in from the bottom, top, left or right and can be dragged away. The `DS-MODAL` and `DS-PANEL` rules apply.
  - **Focus:** `autoFocus` is on by default. Vaul's default is off, so a keyboard user who opened a drawer kept focus on the trigger, under the scrim.
  - **Size:** bottom and top are at most 90dvh. Left and right use the `--panel-overlay-sm`, `-md` and `-lg` widths and go full screen below `md`.
  - **Motion:** the slide and the scrim run on `--motion-duration-slow`. Vaul's own 0.5s is overridden, and motion stops under reduced motion.
  - **Not exported:** the nested drawer (`DS-MODAL-006`). A second step replaces the content of the same drawer.
  - **You supply:** a `DrawerTitle` on every drawer, even a visually hidden one.
- **New item: `vois-carousel`**, shadcn's Carousel on `embla-carousel-react` 8.6.0 (exact). Parts: `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`, `useCarousel`. Horizontal or vertical.
  - Arrow keys move the slides, but not when the focus is in a text field, select or editable area, and not when a modifier key is held.
  - The end buttons use `aria-disabled`, not `disabled`, so they keep focus.
  - Under reduced motion, button and key presses jump. Embla moves slides by physics, not CSS, so there is no motion token to bind.
- **New item: `vois-resizable`**, shadcn's Resizable on `react-resizable-panels` 4.24.2 (exact). Parts: `ResizablePanelGroup`, `ResizablePanel`, `ResizableHandle` (with an optional grip). It is separate from `vois-panel-layout`, which places one side panel by the `DS-PANEL` rules.
  - A `--border-default` line, a grip, and a focus ring. The ring needed `focus-visible:outline-solid`, because Tailwind's `outline-hidden` sets the outline style to none.
- Each item has a harness story, a rendered surface in `vois-render.json`, and a browser test (`npm run drawer:test`, `carousel:test`, `resizable:test`). The tests share `scripts/harness-browser.mjs`. They skip when Playwright or Chromium is missing.

## [0.31.0] - 2026-11-25

- **New item: `vois-input-otp`**, built from the Figma OTP Input frame (`3454:4086`) on the `input-otp` library (1.5.0, a dependency). Parts: `InputOTP`, `InputOTPGroup`, `InputOTPSlot`, `InputOTPSeparator`. It is for a short one-time code, with one real input under the slots.
  - **Paste is not blocked.** A paste with spaces or dashes ("986 354", "986-354") is cleaned and fills the field. A whole code replaces what is there, a short paste goes in at the caret, and a long one is cut to the length. Pass `pasteTransformer` to change the cleaning. A read-only or disabled field ignores paste.
  - **Slot looks:** resting, filled, active, invalid (set `aria-invalid` on `InputOTP`), read-only and disabled. The active slot shows an external focus ring and a blinking caret on an empty slot. The caret does not blink when reduced motion is on.
  - **You supply:** the label, the error message, and `aria-describedby`. The library adds neither a name nor `aria-invalid`. The harness page composes the label, a status icon and a Resend link from `vois-field` and `vois-button`.
  - The completion event (`onComplete`) fires only when the code goes from partial to full, not when one full code is replaced by another.
- **New items: `vois-progress` and `vois-separator`**, shadcn's Progress and Separator (Radix) on Vois tokens. They have no Figma frame, so they take the shadcn look.
  - **Progress** clamps the value to 0 through `max` before Radix sees it (Radix turns an out of range value into indeterminate and logs an error). No value means indeterminate: a 40% fill sweeps on `--motion-duration-spin`, and under reduced motion it is still and full width. It is display only, and you name it with `aria-label` or `aria-labelledby`.
  - **Separator** is a 1px `--border-default` line, horizontal or vertical, and decorative by default. Set `decorative={false}` when the line alone shows a division.
- Browser test: `npm run input-otp:test` (typing, paste, read-only, disabled, looks). It skips where Playwright or Chromium is missing.

---

## [0.30.0] - 2026-11-24

- **`vois-menubar`: three behaviors Radix does not have.**
  - **Safe triangle.** While a menu is open, moving the mouse from its trigger toward the menu no longer switches to a trigger the pointer crosses on the way. A move along the bar still switches. Mouse only.
  - **Arrow Up** on a trigger opens its menu on the last item.
  - **Tab** inside an open menu closes it and moves focus to the next tab stop after the bar (Shift+Tab, the one before). Radix blocks Tab there.
  - `Menubar` now owns the open value when you do not pass `value`, so a trigger can open its own menu. Controlled use (`value` and `onValueChange`) works as before.
- **`vois-calendar`:** today's day button has `aria-current="date"`.
- **`vois-pagination`:** `PaginationContent` has `role="list"`, so the list is still announced when CSS removes the bullets.

## [0.29.0] - 2026-11-24

- **`vois-dialog` and `vois-alert-dialog` rebuilt to the Figma Dialog frames (`8305:27515`).** The visuals change, so check any layout that depends on them:
  - Width does not change: `--width-dialog-sm` stays 344 and `--width-dialog-lg` 560. The rule is that a modal may be 340 to 560 wide, and the Figma frames (360 and 480) are inside it.
  - Header padding is 16 top and left, 12 right, 8 bottom (was 24). The description is `--text-subtle` (was `--text-secondary`). The close button is 36 and sits 16 from the top and 12 from the right (was 40 and 8 from the corner).
  - The footer has 16 padding on every side and wraps (was 24 at the sides).
  - **New part `DialogBody`**: 16/24 text, 16 at the sides, 12 above and below. Figma puts the message in a body, not the header.
  - `AlertDialogDescription` is now the message: 16/24 `--text-primary` with its own 16 and 12 padding. Put it after `AlertDialogHeader`, not inside it. A description inside the header gets extra side padding.
  - `AlertDialog` still has no close button (the Figma "Required" frame). Figma draws the destructive action as a soft negative Button, so the story uses `variant="destructive-soft"`.

## [0.28.0] - 2026-11-24

- **Five new items, built from the Figma sets of the same names:** `vois-pagination`, `vois-calendar`, `vois-menubar`, `vois-navigation-menu` and `vois-toast`. Each is on a harness page with its states in both themes.
- **`vois-toast` is Radix Toast, not Sonner.** There is no imperative `toast()` function: the caller holds the `open` state. Close button and icon are on by default (`closeButton`, `icon`). There is no `--z-toast` token, so the viewport uses `--z-overlay`.
- **`vois-calendar` adds a dependency:** `react-day-picker` 10.0.2, pinned exactly.
- **Known deviations, all in `FIGMA-TODO.md`:** the Pagination active fill is about 3.5:1 in the dark theme (5.4:1 in light). The Calendar is sized up from Figma (44 by 44 cells, 14/20 text, 332 wide) so it passes `DS-A11Y-001`. Figma draws 19 by 24 cells with 10px text. Gaps of 2px and 5px in Figma are 4 here, to stay on the grid.
- `RUNTIME` gains the Radix menu and navigation variables the new items read. No new design tokens.

## [0.27.0] - 2026-11-23

- **`vois-alert-dialog`, a new item: shadcn's AlertDialog (Radix) on the Vois Dialog surface.** Parts: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogPortal`, `AlertDialogOverlay`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel`. The card, scrim and motion match `vois-dialog`. There is no close button. The role is `alertdialog`, outside press does nothing, and Cancel has focus on open. Install `vois-button` with it. No new tokens and no new `RUNTIME` variable. On a harness page (`alert-dialog`, open state).
- No Figma frame was read for this item. The look is the Dialog's. Check it once Om shares an alert frame.

## [0.26.1] - 2026-11-23

- `vois-collapsible`: a comment now points to `vois-accordion` instead of saying it is not in the registry. No behavior change.

## [0.26.0] - 2026-11-23

- **Breaking: `vois-segmented-control` no longer exports `ToggleGroup` and `ToggleGroupItem`.** It exports `SegmentedControl` and `SegmentedControlItem` only. The new `vois-toggle-group` (0.25.0) owns the two old names, so one import name now means one component. To migrate, change `import { ToggleGroup, ToggleGroupItem } from "@/components/ui/segmented-control"` to `SegmentedControl` and `SegmentedControlItem`. The behavior and the look do not change.
- The `data-slot` values follow the names: `segmented-control`, `segmented-control-item` and `segmented-control-indicator` (were `toggle-group`, `toggle-group-item` and `toggle-group-indicator`). A selector or test that used the old values needs the new ones. Nothing in this repo did.
- This corrects the 0.25.0 note about a name overlap.

## [0.25.0] - 2026-11-23

- **`vois-toggle-group`, a new item: shadcn's ToggleGroup (Radix) from the Figma Toggle Group Button set** (`3488:2898` in the Vois Figma file). Joined 40 by 32 outline buttons with one shared line, a fill for hover, on and disabled, and a 2px focus ring. `type` is up to the caller (`single` or `multiple`). Parts: `ToggleGroup`, `ToggleGroupItem`. No new `RUNTIME` variable. On a harness page (`toggle-group`, all states, both themes).
- **Four tokens are pending in Figma** (`source/figma-pending.json`, `FIGMA-TODO.md`): `--toggle-group-unselected`, `-hover`, `-selected` and `-disabled`. The variables exist in the Figma file, but the export does not have them yet. Light values match Figma exactly (`White`, `Black-A1`, `Black-A2`, `Gray-2`). The dark values are a first pass, because Figma shows no dark set.
- **A name overlap to know about:** `vois-segmented-control` already exports `ToggleGroup` and `ToggleGroupItem` (its one-choice version). This item exports the same names from `toggle-group.tsx`. They are different files, so both can be installed, but an import must name the right one.
- **Read, not drawn in Figma:** the set's `Focus-Pressed` state is built here as focused and on. A label inside an item takes the glyph color of its state (Figma only draws glyphs). In the Figma group example the right button's edge is `--system/border/border-opaque` (`#e2e2e2`), while the standalone Selected button uses `--border-default`. The item uses `--border-default` everywhere.

## [0.24.0] - 2026-11-23

- **`vois-accordion`, a new item: shadcn's Accordion (Radix) from the Figma Accordian set** (`4508:6933` in the Vois Figma file). Each item is a card: `--bg-default` at rest, `--bg-subtle` on hover, a 20/28 title, and a plus that becomes a close icon when open. The content opens by height on `--motion-duration-base` and opens at once under reduced motion. `RUNTIME` gains `--radix-accordion-content-height`. On a harness page (`accordion`, closed and open, both themes).
- Two things are not in Figma and were chosen here: the gap between items (`--space-v-between-items`) and the disabled look. Add them to the Figma set, or change the item.
- The Figma Accordian draws a fixed-height Expanded card (220) that cuts its text with an ellipsis. The item does not clip: the content takes the height it needs.

## [0.23.0] - 2026-11-23

- **`vois-popover`, a new item: shadcn's Popover (Radix) on the Figma Popover surface.** The same surface as `vois-hover-card`, opened by a click, with focus moving in and returning to the trigger. Parts: `Popover`, `PopoverTrigger`, `PopoverAnchor`, `PopoverClose`, `PopoverContent` (with `arrow`). `RUNTIME` gains the two Radix Popover variables. On a harness page (`popover`, closed and open, both themes).
- Not built from the library nodes. The Personify Design System library has a newer Popover (`8258:1695`), but that node is not in the Vois Figma file (`Aou007Vh0uQPohJonhdadk`) and could not be opened. This item follows the Popover in the Vois file (`5938:11483`), which the hover card already follows. Check the two against each other when the library source is reachable.

## [0.22.3] - 2026-11-23

- **`vois-button`: the label inset is 4px at sm and 8px at default and lg.** Container padding is now 8px at every size (default and lg were 12px), and the label frame's inset on each side is 4px at sm and 8px at default and lg (was 4px for all). Text-only buttons are the same width as before (text sits 12 / 16 / 16 from the edge). A Button with `leadingIcon` or `trailingIcon` is the same width too: the icon side is 8px from the edge (was 12px at default and lg) and the gap between icon and text is 8px (was 4px). Sizes sm and the icon-only sizes are unchanged. Visible change: icons in default and lg buttons sit closer to the edge and further from the text. Follows `vois-tokens` 1.48.6 (`DS-SURFACE-004`). Figma still has 4px, see `FIGMA-TODO.md`.

## [0.22.2] - 2026-11-23

- `a11y-baseline.json` drops the four `focus-visible|command|open` and `open-dark` entries (20 to 16). They were a false report: Radix focuses the command palette's input when it opens, and the checker used to record the control's resting look after that, so the ring could not read as a change. vois-loop 1.15.2 records it unfocused. `harness/README.md` loses the row, and its note on roving-focus widgets now says what the checker reads (the one item Tab reaches in each group) and what it does not (the other items). No item changed.

## [0.22.1] - 2026-11-20

Four problems the accessibility harness found in 0.21.2 (still there in 0.22.0), fixed. Numbered 0.21.3 until 0.22.0 merged first. Each was in the baseline and is out of it now.

- **`vois-questionnaire`: the NPS question's range input is named.** It had `aria-valuetext` and no name: the question title was the fieldset legend, which names the group, not the input, so a screen reader said "slider, 5 of 10". `Question` now sets `aria-label` to the question title.
- **`vois-command`: `CommandSeparator` is a presentational divider.** cmdk's own separator has `role="separator"`, which a listbox may not own (axe `aria-required-children`), and cmdk sets the role after your props, so it could not be overridden. It is now a plain `div` with `role="presentation"` and `aria-hidden`, in the same place and with the same look. It keeps cmdk's behavior of hiding while the user is filtering (`useCommandState`), and its `alwaysRender` prop. The props type is now `div` props plus `alwaysRender`, so a caller can no longer pass `role`.
- **Token values changed, pending in Figma** (`source/figma-pending.json`, `FIGMA-TODO.md` says what to change in Figma):
  - `--text-state-instruction`, the placeholder color used by Select, Input, Textarea and Input group (Dropdown menu and Command only mention it in comments: they use `--text-hint`): `Gray-6` in both modes became `Gray-8` in light and `Gray-5` in dark. It was 3.46:1 on the light field and 3.70:1 on the dark error fill, under 4.5:1. It is now 6.1:1 and 7.0:1 or better on every fill measured. `Gray-7` was tried first and gives 4.17:1 on the light field, so it still fails.
  - `--solid-negative-resting`, `-focus`, `-hover` and `-pressed`, used by the solid destructive Button: each moved one step darker (`Tomato-8` to `Tomato-9`, `Tomato-9` to `Tomato-10`, `Tomato-10` to `Tomato-11`). White on resting was 4.16:1, and is 5.42:1 now. Hover is 8.15:1 and pressed 11.68:1, so hover still reads as a change.
- Visible change: destructive Buttons are darker, and placeholders are darker in light and lighter in dark. Anyone who copied the old values into their own tokens keeps the old ones until they update.
- `a11y-baseline.json` is down from 28 entries to 20. What is left is not a registry bug: disabled text that WCAG exempts, an open Radix modal, a scroll area Chromium makes focusable, and two focus rings the checker cannot read. `harness/README.md` has the reasons.

## [0.22.0] - 2026-11-19

- **`vois-icon-button`, a new item: an icon-only Button whose name cannot be left out.** `IconButton` takes a required `label` that becomes the accessible name and the tooltip (`vois-tokens` `DS-A11Y-007`, `DS-ICON-005`), and an `icon`, hidden from assistive tech. A caller's `aria-label` or `aria-labelledby` is dropped, because TypeScript does not check hyphenated JSX attributes, so the name is always the label. The tooltip shows on hover and focus and never opens while the button is disabled (`DS-A11Y-029`); `tooltip={false}` turns it off. Ghost by default (`DS-ICON-007`), type `button` by default so an icon action in a form does not submit it, and the Button's icon sizes (28, 36 and 48, each a step up on a coarse pointer, and 56 circular, which stays 56). The tooltip is visual only: the trigger's `aria-describedby` is the caller's or none, never the tooltip's, so a screen reader does not hear the name twice. The element tree is the same whether or not the tooltip can open, so toggling `disabled` (while saving) does not remount the button and lose focus. It imports `vois-button` and `vois-tooltip`. Button's own types are unchanged on purpose: shadcn's Sidebar, Carousel and other components name icon buttons with sr-only text, which TypeScript cannot see, and a stricter Button would stop them compiling. The `vois-tokens` `DS-ICON-005` detector still flags an unnamed `<Button size="icon">`. On a harness page (`icon-button`); the rendered check finds nothing on it.
- **A type check, `npm run typecheck`.** It compiles every component the way an app does (strict, React 19 types, the `@/` imports resolved to the registry files through the harness's alias map) and runs in CI. Until now only syntax was checked. `npm run typecheck:test` checks that misuse does not compile (an `IconButton` without a `label`, children or a text size; a Button size that does not exist; an import of an item the registry does not ship), and `npm run icon-button:test` renders `IconButton` on the server and checks the name, the defaults and the disabled rule. TypeScript 5.9.3 and `@types/react` 19.3.0 are dev dependencies.
- **Fixed, found by the type check: `vois-choice-list`'s `ChoiceRadioGroup` did not compile with `value={null}`,** which Radix allows for "controlled, nothing chosen". `null` is now read as `""` (no item), so the group stays controlled; it is never turned into `undefined`, which would have made it uncontrolled.
- `IconButton` first wrapped the icon in a `display: contents` span, which kept the icon visible under the loading spinner (opacity does nothing on a contents box). The harness screenshot showed it; it is an `inline-flex` span now.
- README: the item count said thirty-four. There were thirty-six; now thirty-seven.

## [0.21.2] - 2026-11-19

- **An accessibility harness, so the rendered check has an app to open.** `registry/harness/` renders every `registry:ui` item and its states on its own page, in both themes, and `vois-render.json` lists the pages. `npm run harness` builds it and serves it on port 3000, which is what `.github/workflows/a11y.yml` already starts. Until now that check was skipped on every pull request, because there was no manifest and no app. It is a dev tool: it is not a registry item and nothing in it ships to a consumer. How it works, what its baseline holds and what it does not check: `harness/README.md`.
- `a11y-baseline.json` lists the 14 known problems (28 entries, mobile and desktop). Four are real findings in the default tokens and components, and none of them is fixed here: the solid destructive Button's text contrast (4.16:1), the Select placeholder's contrast (3.84:1 on the error fill, 4.05:1 on white), the NPS slider with no accessible name, and a `CommandSeparator` inside the command list. The rest are cases axe or the checker cannot judge, each with its reason in the README.
- `scripts/check-harness.mjs` (tests: `scripts/check-harness.test.mjs`, `npm run harness:check` and `npm run harness:test`) fails when a `registry:ui` item is on no harness page, when `vois-render.json` is not what the stories give, or when the baseline lists a page or state that does not exist. CI runs both in the registry-build job.
- New dev dependencies, pinned: `react`, `react-dom`, `tailwindcss` and `@tailwindcss/cli`, plus the packages the components import (`radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `cmdk`, `@dnd-kit/*`). A consumer installs these through each item's own `dependencies`, as before.
- No item changed. `registry/package.json` and `package-lock.json` change, so the public `ommakes/Skills` copy of `registry/` must change with them.

## [0.21.1] - 2026-11-19

- The registry check now also applies `vois-tokens` `DS-TOKEN-001` (vois-tokens 1.47.0): a component that names a Global palette step (`var(--blue-9)`) instead of the token that aliases it fails CI. Every current item passes. A test keeps the detector's hue list equal to the palette families in `source/figma-export.json`, so a new hue in Figma fails until the detector knows it. No item changed.

## [0.21.0] - 2026-11-17

- **`vois-panel-layout`, a new item: the panel rules, built.** `PanelLayout`, `PanelLayoutMain` and `PanelLayoutPanel` place a `vois-panel` by `DS-PANEL-002` to `006`. By window width: from `--breakpoint-md`, a panel **pushes** when the window, minus `--nav-rail`, minus the panel width, still leaves `--main-min`; otherwise it is an **overlay**; below `--breakpoint-md` it is **full screen**. The overlay is not modal: no scrim, no focus trap, the page behind stays usable. It is docked, on the modal layer (`--z-modal`, so a menu opened from inside it stacks above it), with `--shadow-large-right` or `--shadow-large-left` (`DS-ELEVATION-006`) and the raised fill. Its width is the smallest of the tier (`sm`, `md` or `lg`), half the window rounded down to a multiple of 4, never under `--panel-overlay-min`, written in CSS so it follows the window as it changes. An overlay and a full panel take focus when they open, return it when they close, and close on Escape. A full panel makes the main area inert. A push panel leaves focus alone.
- `usePanelLayout` returns `{ mode, navMode, close }`. `navMode` is `bottom`, `rail` or `sidebar`, with the sidebar folding to the rail while a push panel is open and would leave the main area under `--main-min` (`DS-PANEL-004`). The navigation itself is not part of the item.
- The decision is `lib/panel-logic.ts`: the same arithmetic as `vois-tokens` `scripts/grid-logic.mjs`, with every number read from the page's CSS variables. A missing token, or one that is not a plain px length, gives a full-screen panel, never a push panel. `npm run panel:test` (`scripts/panel-logic.test.mjs`) compares it with `grid-logic.mjs` at every window width from 300 to 1600 for all three push widths, and checks the fail-closed cases. It is in CI and in the push list.
- `vois-tokens` `data/elevation-map.json` gets two built rows, `panel-overlay-right` and `panel-overlay-left` (vois-tokens 1.46.2).
- The overlay width uses `round()`, so it needs Chrome 125, Firefox 118 or Safari 15.4 or newer. A browser without it gets no overlay width.
- The item needs React 19 (`PanelLayoutPanel` passes a `ref` to `Panel`, a function component).
- A panel over the page pads its edges by the safe-area insets (`DS-RESPONSIVE-010`): a full panel on both sides, an overlay on its docked edge, and both on the top and bottom. Found by checking with emulated insets: the first version did not.
- Checked in Chromium 153: the mode, the nav mode, the push panel width and side, the overlay width against `grid-logic.mjs` `overlayWidth` (14 window widths per tier, odd ones included so the multiple-of-4 rounding is tested), the docked edge, the shadow token for each side, the fill, `--z-modal`, full screen and inert, for 19 window widths from 320 to 1400 × 3 push widths × 2 sides (822 checks); focus in and back, Escape, push leaving focus alone, no remount or focus loss when a resize moves an open panel from overlay to push, light and dark fill, a bad token failing closed, and the nav mode at the fold points (25 checks); and the safe-area padding with real `env()` values, set through the DevTools `Emulation.setSafeAreaInsetsOverride` (a notch of 47px, a home bar of 21px), for the panel in full and overlay mode and for `PageFrame` in left-to-right and right-to-left (10 checks); and a server render, which draws no panel until the window is measured. Each mutation of the decision, the shadow side, the z-index, the fill, the inert, the focus and the insets fails a check. Not measured: Safari and Firefox, a real nav shell, touch, a physical device.

## [0.20.0] - 2026-11-17

- **`vois-page-grid`, a new item: the page grid, built.** No registry component read `--grid-margin`, `--grid-gutter` or the `--item-min-*` tokens before this. `PageFrame` is the page region: a size container (so the margin and gutter tokens, which are written in `100cqi`, measure the region and not the window, `DS-GRID-006`), the content held at `--grid-content-max` (`DS-GRID-003`), and padding of the larger of `--grid-margin` and the safe-area inset on each side, on the start and end sides so right-to-left pages work (`DS-GRID-004`, `DS-GRID-005`). `fill` opts out of the content max for a dense page. `CollectionGrid` and `CollectionGridItem` are a list of equal items whose column count is the `DS-GRID-007` formula written in CSS: `repeat(auto-fill, minmax(max(min(100%, itemMin), one column of a full cap row), 1fr))`, with `itemMin` one of `icon-tile`, `logo`, `card`, `plan` or `story`, a `cap` per grid class (a class left out takes the one before it, a bad value is read as 1), and the gap from `--grid-gutter`. No JS.
- A container query cannot read a token, so the cap queries repeat `--breakpoint-sm`, `-md` and `-lg` (600, 768, 1024). The grid has to sit inside a `PageFrame` or any `@container`: without one the queries do not match and it keeps its narrow cap.
- Checked in Chromium 153: column count, margin, gutter and grid width against the `grid-logic.mjs` arithmetic for 5 item sizes at 14 region widths from 150 to 1300, content and fill (140 cases); the cap rules; no overflow at a 150 wide region; the safe-area `max()` and the right-to-left swap; the same count for one region width in a 500 and a 1400 wide window. Ten mutations (guard, cap term, safe inset, container, content box, rtl, cap fallback, query, fill, raw gap) all fail the checks.

## [0.19.0] - 2026-11-16

- **`vois-questionnaire`, a new item.** The questionnaire components from the `@vois/questionnaire` React package (1.2.0), as a registry item instead of an npm package: `Question`, `ChoiceGroup`, `LikertScale`, `LikertBattery`, `TapToRank`, `PollResults` and `FieldShell`, plus `types.ts`, `copy.ts`, `poll-rows.ts` and the question engine under `lib/questionnaire/`. It depends on `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` and the `utils` item.
- Changed from the package so the registry detector passes: the 5-point Likert row is a flex row, not `grid-cols-5` (`DS-GRID-007`); the result bars grow from zero on the first frame after mount with `--motion-duration-slow` (400ms) and `--motion-ease-standard` (`DS-MOTION-001`), and appear at full width with reduced motion; the dragged item uses `--shadow-small`, not `shadow-md` (`DS-ELEVATION-007`). Success colors are `--bg-positive`, `--border-positive` and `--text-positive`, so the package's `questionnaire.css` is not needed.
- Fixed in the port, found in review: the rank list's Up and Down buttons at the ends use `aria-disabled` instead of `disabled`, so keyboard focus is not lost when an item reaches the top or bottom; their labels (and the list label) come from `copy`, with new keys `rankUp`, `rankDown`, `rankMoveUp`, `rankMoveDown`, `rankHandle` and `rankListLabel`; the poll result live region mounts empty and is filled after mount so a screen reader announces it; Likert points get `min-w-0` so long labels wrap.
- The engine is `question-engine.js` plus a `.d.ts`, byte for byte `vois-patterns/scripts/question-engine.mjs`. `check-questions.mjs` compares them. (The package copy still named the old `PATH-F-*` ids; this one names `PATH-H-*`.)
- Checked by typechecking the files and running the package's 17 component tests, axe included, against them laid out as a consumer app would (`@/lib/utils`, `@/lib/questionnaire/*`, `@/components/ui/questionnaire/*`).

## [0.18.2] - 2026-11-16

- **The syntax check no longer skips a file by its extension's case or kind.** In 0.18.1 a `Foo.TSX` or a `.mts` file was never found, so it was never parsed. `check-syntax.mjs` now reads `.ts`, `.tsx`, `.mts` and `.cts` in any case. The loader comes from the lower-cased extension (`loaderFor`). Five tests are new (17 in all): the loader lookup, an upper-case and an `.mts` file found and parsed, a leftover merge marker, an angle-bracket cast (valid in `.ts`, an error in `.tsx`), and the CLI's exit code and `FAIL file:line:col` output. Each new guard was removed in a copy and a test failed; the one redundant guard was dropped. These came from #92, a second build of the same check that was closed in favor of #93.

## [0.18.1] - 2026-11-16

- **A syntax check for the components.** `npm run syntax` (`scripts/check-syntax.mjs`, tests in `check-syntax.test.mjs` as `npm run syntax:test`) parses every `.ts` and `.tsx` file under `vois/` with esbuild and fails on a syntax error, naming the file and line. No other check parsed the components: `shadcn build` copies them into JSON without compiling, and the checkers read them with regexes, so a closing bracket dropped while resolving a merge conflict shipped with everything green. It is syntax only and does not type-check, because the components import `@/lib/utils` and `@/components/ui/*`, which resolve only in a consumer app. CI runs it in the `registry-build` job. Replaying the real slip (a dropped `],` in `button.tsx`) fails with `vois/button/button.tsx:106:12: Expected "]" but found ":"`.
- `esbuild` 0.24.0 is a pinned devDependency (the shadcn CLI was the only one). `npm ci --ignore-scripts` still installs its binary, which comes from a platform package, not an install script. `package-lock.json` also records this package's own version, which had stayed at 0.2.0.

## [0.18.0] - 2026-11-15

Opened as 0.16.0. 0.16.0 is the icon-button change (#89) and 0.17.0 the glass change (#91), so this lands after the glass change.

- **Hover and dragging for both sliders.** `Slider`: hover puts a 6px `--bg-hover` halo around the thumb, and dragging (`:active`) turns it `--bg-pressed`. `StepSlider`: hover (anywhere on the track) gives the thumb a 1px `--border-state-hover` edge, as a field's edge does on hover, and dragging a 1px `--border-state-active` edge. Neither shows when disabled, and hover gives way to keyboard focus, so a focused thumb keeps its ring. Chromium: the StepSlider thumb edge reads `--border-default`, then `--border-state-hover`, then `--border-state-active`, and stays 2px `--segment-focus-ring` when focused and hovered; the disabled thumb does not change on hover.
- **`InspectorToggle` fixes, found while drawing every state in Figma.** A disabled toggle that was on still showed the active blue icon on the pressed fill, because `data-[state=on]` beat `disabled:`. The on look is now guarded with `not-disabled` (the Checkbox's rule), and a disabled on toggle keeps a 1px `--border-state-disabled` edge so the setting stays visible (the SegmentedControl's rule). Hover now darkens the icon only: `--input-hover` is white in light, which made a toggle with no edge vanish into the panel.
- **`InspectorSectionTrigger` focus.** The ring drawn inside the row ran over the title, and drawn outside it covered the first control below. The row now reaches 4px past the rows on each side with 4px padding, and the 2px ring sits inside it, so the title stays on the labels' line (checked: both at the same x).
- Figma: every set has a variant for each state the code draws. See `FIGMA-TODO.md`.

## [0.17.0] - 2026-11-15

- **Frosted glass, opt-in.** Figma first: Colors variables `Component/Glass/Tint-*`, `Stroke-*`, `Highlight-*` (aliases of White Alpha, light and dark), Values `Glass/Blur-Subtle`, `-Standard`, `-Strong` (8, 16, 24, scope effect float), and effect styles `Glass/<Tier>` and `Glass/Dark/<Tier>` (background blur bound to the blur variable, a zero-blur top highlight, a drop shadow). Export checksum `bcc06a0a` (903 tokens). `figma-export.js` writes the glass drop shadows as `--glass-shadow-*` in `:root` and `.dark`.
- **New item `vois-glass`** (`lib/glass.ts`): `glass.subtle`, `glass.standard` and `glass.strong`, each one Tailwind class string. Opaque fill and `--border-default` edge first (the layer's elevation fill), the glass edge and tint plus `backdrop-blur` and `backdrop-saturate` inside `supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:`, and the opaque fill with no blur under `[@media(prefers-reduced-transparency:reduce)]:`. Tailwind writes the `-webkit-` twin. Saturate (150 / 160 / 180%) has no Figma equivalent and lives here. It is a lib file, not a CSS file, because registry CSS holds variable mappings only.
- `vois-dropdown-menu`: `material="glass"` on `DropdownMenuContent` and `DropdownMenuSubContent` gives the standard tier; a glass submenu renders in a portal, so the parent's backdrop filter does not clip it and it is not glass on glass. `vois-dialog`: `material="glass"` on `DialogContent` gives the strong tier, over the same scrim. `vois-command`: `CommandDialog` passes `material` to its DialogContent. `vois-button`: `variant="glass"` is the subtle tier for an icon button over media (Figma Icon Button Glass): hover steps to the standard tint, pressed to the strong one, and under reduced transparency it stays opaque on hover too. Solid stays the default everywhere. Each carries its own copy of its tier, so none needs `vois-glass`; `check-registry.test.mjs` keeps the copies equal to `glass.ts`.
- Chromium, the glass Button (subtle): fill white 60% at rest, 70% on hover, 80% pressed, `blur(8px) saturate(1.5)`, a 1px white 20% edge; with reduced transparency, opaque white with the gray edge at rest and on hover.
- Chromium, the glass classes compiled by Tailwind 4.1.11 and 4.0.17, standard tier in light: fill `oklch(1 0 0 / 0.698)`, `backdrop-filter: blur(16px) saturate(1.6)`, the inset highlight and the float shadow; with `prefers-reduced-transparency: reduce` emulated, an opaque white fill and `backdrop-filter: none`.

## [0.16.0] - 2026-11-15

- **Icon buttons step up on touch.** Figma first: new `Semantic/Hit area/hit-area-coarse` (48, `--hit-area-coarse`). Export checksum `93850e82` (896 tokens, with the Soft tokens below). `vois-button`: on `any-pointer: coarse` the icon sizes go one step up (`icon-sm` 28 to 36, `icon` 36 to 48, `icon-lg` 48 to 56) with 20 / 24 / 28 glyphs, and every size's hit area is 48 instead of 44. Text sizes keep their height. The classes use the arbitrary `[@media(any-pointer:coarse)]:` variant, so any Tailwind 4 works (vois-tokens `DS-ICON-003`, `DS-A11Y-001`). A `className` that overrides an icon size needs its coarse twin too, because tailwind-merge keeps the coarse class.
- **Soft icon buttons.** Figma first: `Component/Action Icon Soft/Action-Icon-Soft-Resting`, `-Hover`, `-Pressed`, `-Disabled` (light Black-A2 / A3 / A4 / A1, dark White-A2 / A3 / A4 / A1). `vois-button` has `variant="soft"`: that resting fill, the icon in `--icon-primary`, hover and pressed one step above the ghost's (vois-tokens `DS-ICON-007`).
- `vois-input-group`: `InputGroupButton`'s hit area is 48 on a coarse pointer too.
- `vois-dialog`: the close button drops its 40px override and is the plain `icon` size (36, 48 on touch). The header keeps the title clear of it: 48 on the right, 56 on a coarse pointer. The Figma Dialog's close is the Icon Button Reg, now 36.
- **Figma Icon Button set** (`41:399`) now matches code: Sm 28 / glyph 16, Reg 36 / glyph 20, new Lg 48 / glyph 24, bound to `action-medium`, `action-large`, `action-x-large` and the icon size variables. It was Reg 40 / 24, Sm 28 / 20 and X-Sm 20 / 16. X-Sm had no instances and is deleted. Reg's 38 instances are now 4px smaller.

## [0.15.0] - 2026-11-15

- **Three new items for a properties pane**, reverse-engineered from a published theme editor's inspector and rebuilt on Vois tokens. No new tokens: every value is an existing Control, Segment, Input or Surface token.
  - `vois-slider`: `Slider`, a continuous value (4px `--control-off` track, `--control-on` fill, 20 thumb with a `--switch-knob` ring), and `StepSlider`, a value from a short named scale with the Segments geometry (32 `--segment-inactive` track, a 28 `--segment-active` thumb that shows the step's label, 4px stop dots). Both are a native `<input type="range">`, as `JOB-ANSWER-SCALE-OR-RANK` asks, so the keyboard, touch, form submission and the slider role come from the browser. `aria-valuetext` is the label plus the step's description ("S, 12px"). The drawn StepSlider thumb is the width of the longest label, and the native thumb is set to the same width, so a press lands where the thumb is drawn.
  - `vois-inspector`: `InspectorSection` (a `vois-collapsible`, open by default), `InspectorSectionTrigger`, `InspectorSectionContent`, `InspectorRow` (label one part, control two parts), `InspectorLabel`, `InspectorControlGroup` (controls 4 apart, facing corners `--radii-2`) and `InspectorToggle` (a 32 Radix Toggle, so it matches the fields next to it, `DS-COMPONENT-007`). Inspector controls are the compact 32 size: the pane is a dense row.
  - `vois-swatch-picker`: a compact field trigger and a Popover of swatch groups that is one Radix RadioGroup: one tab stop, the arrows move and choose (the popup stays open, so the choice previews), a pointer click or Enter closes. Each swatch is named by its label.
- Checked in Chromium with Tailwind 4.1 and React 19, light and dark: arrows and a click on the track move the StepSlider ("M, 16px"; a click at the end gives the last step), the drawn thumb sits 2px from either end at the first and last step, Enter in the swatch popup closes it and returns focus to the trigger, and every focus ring shows in full. Strict TypeScript passes.
- Found while testing, and fixed in the parts: Tailwind's `shadow-*` builds `box-shadow` from `--tw-*` variables that do not resolve on `::-webkit-slider-thumb`, so the Slider sets `box-shadow` directly; the Collapsible's `overflow: hidden` cut off focus rings at the row edges, so `InspectorSectionContent` gives its clip box 8px of room; Radix `RadioGroupItem` drops an `onKeyDown` passed to it, so Enter is handled on the group.
- Figma: `Slider`, `Step Slider Stop` and `Step Slider` on the Selectors page, the Inspector parts and the Swatch Picker under the Panel set on the Components page, with a light and dark inspector built from instances (see `FIGMA-TODO.md`).
- Not built: a range (two-thumb) slider, a hover tooltip with the step's value, a free color picker.

## [0.14.0] - 2026-11-15

- **shadcn `popover` follows the popup fill.** `vois-theme.css` maps `--popover` to `--elevation-surface-popup` (it was `--bg-card`), so a stock shadcn popover, dropdown or select list (anything that reads `bg-popover`) is one step above a Dialog in dark, like the Vois menus. `card` stays on `--bg-card`. Light is unchanged: both are white. `MAPPINGS.popover` in `check-registry.mjs`, the `DS-TOKEN-005` table in vois-tokens and the rule text moved with it, and the existing table-equals-MAPPINGS test keeps them together.
- `check-registry.test.mjs` pins the mapping (popover on the popup fill, card on the card fill, the token defined in `:root` and `.dark`). Chromium with a shadcn-style `@theme inline` mapping: `bg-popover` is `#ffffff` in light and `#41413c` in dark.
- Needs `@theme inline { --color-popover: var(--popover); }`, as a shadcn project already has. The registry theme file does not declare it.

## [0.13.0] - 2026-11-15

- **A fourth dark fill step, for popups.** Figma first: new `Component/Elevation/Surface-Popup` (light white, dark Warm Gray-8, `--elevation-surface-popup`). Export checksum `c01e04df` (891 tokens). In dark, a menu, select list or hover card opened from inside a Dialog had the Dialog's fill (menu, select) or a darker one (hover card), so only the shadow told them apart. `vois-dropdown-menu`, `vois-select` and `vois-hover-card` (and its arrow) now fill with the Popup step, which is lighter than the Dialog's Raised step. The Dialog and Card are unchanged. Light is unchanged: the new token is the card white.
- `build-tokens.test.mjs`: the dark fills are checked as a ladder of four (each at least 0.02 OKLCH lightness above the one below, popup over a Dialog included), text 4.5:1 and control edges 3:1 on the popup fill, text on item hover over the raised and popup fills, and the three components read the popup fill while the Dialog keeps the raised one. Chromium (dark): menu, select list and hover card `#41413c`, Dialog `#353431`, and a menu opened inside a Dialog differs from it by fill. Light: all white as before.
- Still open: a stock shadcn Popover maps to `--bg-card` (`DS-TOKEN-005`), so it stays darker than the Vois menus.

## [0.12.0] - 2026-11-15

- **Docked-panel shadows.** Figma first: `Elevation/Large/Right`, `Left`, `Bottom`, `Top` and `Elevation/Dark/Large/<Side>`, the Large layers without the ring, moved along one axis by their depth with the spread pulled in by half the blur, rounded down. Export checksum `2a6b12f8` (890 tokens, 9 shadows, 7 dark shadows). The generator writes `--shadow-large-right`, `-left`, `-bottom`, `-top` in `:root` and `.dark`. Nothing uses them yet: there is no Sheet or Drawer.
- **Choice Card states.** Figma first: the Hover variants of Radio Card and Checkbox Card use `Elevation/Small`. `vois-choice-card`: a resting card goes Base to Small on hover and drops its shadow when pressed (edge only), as the Card already did (`DS-ELEVATION-003`). Checked, negative and disabled cards keep Base. In dark the Small shadow draws nothing, so only the edge changes.
- `build-tokens.test.mjs` checks the sign rule on every layer of every docked shadow, in light and in dark (right x negative, left x positive, bottom y negative, top y positive, the other axis 0, a negative spread), that the layers match Large's depths and blurs, and that a centered shadow has x = 0.

## [0.11.0] - 2026-11-15

- **Dark elevation.** Figma first: `Elevation/Dark/Medium`, `Large` and `XLarge` effect styles (black at 16, 20 and 24% per layer, the same layers as the light tier without the 1px ring), a new `Global/Black Alpha/Black-A0` (transparent), and three Colors variables: `Component/Elevation/Surface-Small`, `Surface-Raised` and `Hairline`. Export checksum `7f179f8c` (890 tokens, 3 dark shadows).
- `figma-export.js` writes `darkShadows`. `build-tokens.mjs` puts them in `.dark` and makes `--shadow-base` and `--shadow-small` draw nothing there. It fails closed on a dark style with no light twin, a dark style for Base or Small, a tier left without one, or a block that is not an object. A file with no `darkShadows` builds as before.
- Light output is unchanged: the new light values are the card white and a transparent hairline, and the light shadows are byte for byte the same.
- `vois-hover-card` and the Card hover fill with `--elevation-surface-small`; `vois-dropdown-menu`, `vois-select` and `vois-dialog` fill with `--elevation-surface-raised`; `CommandDialog` makes its Command transparent so the Dialog fill shows. Tooltip and Switch knob keep their own fills: the Tooltip is a dark fill in both themes, and the knob is a light knob on a dark track (its Small shadow draws nothing in dark, which costs nothing).
- `build-tokens.test.mjs` checks the generator and its failures (a dark style must have the light layers minus the 1px ring, in black), that each dark fill is at least 0.02 OKLCH lightness above the one below, text 4.5:1 and control edges 3:1 on every elevated fill, text on a menu item hover over the raised fill, a transparent hairline in light, and that the components read the new fills. Not tested: the decorative `--border-pretty` edge on the raised fill.
- **Known gaps.** In dark, a Select list or menu opened inside a Dialog has the Dialog's fill, and a Hover Card over a Dialog is darker than it, so only the shadow separates them. A stock shadcn Popover still maps to `--bg-card`. `--elevation-hairline` is not used by a built component yet.

## [0.10.0] - 2026-11-15

- **Dialog widths are tokens.** Figma first: `Semantic/Dialog/width-dialog-sm` (344) and `width-dialog-lg` (560) in the Size collection, with Web syntax `--width-dialog-sm` and `--width-dialog-lg`. The Figma Dialog's width is bound to the small one. Export checksum `cbd49db0` (886 tokens).
- `vois-dialog` takes `size`: `"sm"` (default, `--width-dialog-sm`) or `"lg"` (`--width-dialog-lg`). It was a hard-coded 344. The default looks the same. The large value is proposed: no Figma Dialog is drawn at 560 yet, and it needs a check on real screens.
- `build-tokens.test.mjs` checks both width tokens and that the small one equals the width the Figma Dialog is built at.

## [0.9.0] - 2026-11-14

- **Focus ring.** Figma first: `Border-State-Focus` is Blue-10 in light and Blue-8 in dark (was Blue-11 and Blue-5), `Control-Focus` aliases it (it was Blue-7, 1.6:1 on the page), and two new Values variables, `Focus Ring/Width` and `Focus Ring/Offset` (2px each, `--focus-ring-width`, `--focus-ring-offset`). Export checksum `8810c065` (884 tokens).
- **Fields draw an external ring.** `vois-input`, and so the Textarea and the InputGroup box, and the open Select trigger keep their 1px `--input-border` edge on focus and show a 2px `--border-state-focus` ring 2px outside, using the two new tokens. Before, focus swapped the border to blue and added an inset ring. The size and corners never change, and a focused invalid field keeps its red edge and shows the ring. The Figma Input Field Focus states are redrawn the same way (35 field frames, a "Focus Ring" frame behind each).
- Checkbox and Radio rings now read the shared color and pass 3:1. Buttons, Tabs, Badge and the others already used the token, so only the color changed.
- **The token also colors things that are not rings**, so these change too: the completed-step connector in the Stepper (Blue-11 to Blue-10 in light, Blue-5 to Blue-8 in dark), the Choice Card focus edge, the Scroll Area and Panel rings, and the shadcn `--ring` variable (`DS-TOKEN-005`).
- Left alone on purpose: `--segment-focus-ring` (Blue-10 light, Blue-9 dark) was set separately to keep 3:1 on the Segment track and indicator, and the primary Button keeps `--action-primary-focus` (a brand slot). `--switch-focus` and `--segment-focus-active` are Blue-7 in Figma but no component reads them as a ring.
- **Room for the ring.** The ring is an outline 2px out and 2px wide, so a field needs 4px of clear space on every side. A parent with `overflow` other than visible (an `overflow-hidden` Card, a Dialog body flush to its edge) cuts it off. Give such a parent 4px of padding, or draw the ring inside as menu items do.
- In-list items (menus, Command, Scroll Area, Panel) keep their inside ring.
- `build-tokens.test.mjs`: the ring meets 3:1 on every surface in both modes and is at least 4.5:1 on the page, `--control-focus` is the same token, width and offset are 2.

## [0.8.2] - 2026-11-14

- **Field and control edges are the lightest gray that meets 3:1, light mode.** New Figma tokens `--gray-5-5` (#858585) and `--input-border`. `vois-input` (and so the Select trigger, the Textarea and the InputGroup box, which share its field classes) uses `--input-border` for its resting edge. `--control-border` (Checkbox, Radio) and `--switch-outline` (off Switch) use `--gray-5-5` in light, and are unchanged in dark. The shadcn `--input` variable points at `--input-border`. `--border-default` and `--gray-6` are unchanged: cards, dividers, panels and placeholder text keep them. So do the secondary and outline Button edges and the InputGroup segment dividers, which stay at #7e7e7e next to a #858585 field edge (8 of 255 apart, and both pass 3:1). `source/figma-export.json` is re-exported (checksum `35816e03`, 882 tokens).
- The lightest gray was found with the resting fill blended and rounded to whole pixels, as a browser draws it. #868686 looked like it passed at 3.01:1 on paper and measured 2.999:1 once rounded, so the value is #858585 (3.04:1 at worst).
- `build-tokens.test.mjs` now checks the three edges: each meets 3:1 on every surface and on the resting fill, and `--input-border` is exactly the lightest passing gray. A lighter value, a darker one or a changed surface or fill fails it.

## [0.8.1] - 2026-11-14

- **Z-index order fixed.** Figma now has `--z-modal` 1300, `--z-dropdown` 1400 and `--z-overlay` 1500 (they were 1000, 1200 and 1300), so a DropdownMenu, Select, HoverCard or Tooltip opened from inside a Dialog shows above it. `source/figma-export.json` is re-exported (checksum `7e6728b4`, 880 tokens) and `vois-tokens.css` is rebuilt. No component class changed. A Chromium check opens a menu, a select and a tooltip inside a Dialog and tests that each one is on top.

## [0.8.0] - 2026-11-14

Wave 0: the six primitives the AI components need (see `prds/ai-components-wave-1.md`). Each is checked in Chromium in light, dark and reduced motion.

- `vois-button-group`: joined Buttons that work for any number (1px overlap, square inner corners), an inside focus ring as in the Figma Button Group, a vertical orientation, a text segment and a separator.
- `vois-collapsible`: Radix Collapsible with a height animation on the motion tokens that stops under reduced motion.
- `vois-scroll-area`: Radix ScrollArea with the new Figma Scrollbar set (`8086:3446`): a 16 wide track, an 8 wide capsule thumb in `--border-default` (3:1 or more), darker on hover and drag.
- `vois-dropdown-menu`: Radix DropdownMenu from the Figma Dropdown Menu and Menu Item sets, the same list as the Select, with checked and radio items, destructive items, shortcuts, labels, separators and submenus.
- `vois-dialog`: Radix Dialog from the Figma Dialog: a 344 wide card on `--z-modal`, a `--bg-overlay-dark` scrim, a 40 ghost close button and a motion-token fade.
- `vois-command`: cmdk from the Figma Command Menu: a 56 tall search row, 40 tall items with a keyboard ring, and a `CommandDialog`.
- `RUNTIME` in `check-registry` gains the Radix Collapsible (`--radix-collapsible-content-height`) and DropdownMenu (`--radix-dropdown-menu-content-transform-origin` and `-content-available-height`) variables, only the ones the code reads.
- Known gap (fixed in 0.8.1): a DropdownMenu, Select, HoverCard or Tooltip opened from inside a Dialog renders behind it, because the z-index ladder puts the modal (1300) above the dropdown (1000) and overlay (1200) layers. See `registry/FIGMA-TODO.md`.
- Two Radix and cmdk traps are documented in the files: a custom `id` on `CollapsibleContent`, `DialogTitle` or `DialogDescription` breaks the `aria-*` link, and cmdk ignores custom ids.
- No token or export change.

## [0.7.0] - 2026-11-14

Thirteen new items, each checked in Chromium in light and dark.

- `vois-textarea` and `vois-field`: the Vois Input's box with field-sizing growth (3 to 12 lines), and Field with `FieldControl`, which wires the id, `aria-describedby`, `aria-invalid` and `aria-required`.
- `vois-input-group`: shadcn's InputGroup on the Vois Input. Search (pill, clear button), Email and URL (icon or "https://"), Password with show and hide (the name changes, no `aria-pressed`), an input with an inline button, at 36, 48 and 32. The box mirrors the inner input's states with `:has()`.
- `vois-avatar` (five sizes, initials, generic and invite fallbacks), `vois-badge` (Figma Labels and Status Labels: solid, soft and outline across 16 hues and 7 statuses, shadcn names kept) and `vois-tooltip` (Figma Tooltip on `--z-overlay`, kept in the viewport, motion-token fade). `RUNTIME` in `check-registry` gains two Radix Tooltip variables.
- `vois-segmented-control` (Figma Segments on Radix ToggleGroup, always one choice) and `vois-stepper` (a step indicator, horizontal or vertical, with clickable complete steps).
- `vois-choice-list` and `vois-choice-card`: radio and checkbox rows, and cards, from the Figma Select and Card sets.
- `vois-card`, `vois-hover-card` and `vois-panel`, which completes Phase 1. The Card and Panel sets were built in Figma first, from existing tokens only (no export change). `vois-card` has an `interactive` card whose whole surface is one `CardLink` (a stretched `::after` layer, so there is one link named by the title). `vois-hover-card` follows the Figma Popover surface, with a tail, and `RUNTIME` gains two Radix HoverCard variables. `vois-panel` uses the push-panel width tokens (280, 320, 400). The Figma sets use slots (Card and Panel: Action, Content, Footer; Popover: Content) and text properties, so designers can swap content, and each slot's description names its code part. A new Field set (Control slot, Message text) and a Body slot on Radio Card and Checkbox Card follow the same pattern. A new Tabs set has a panel `Content` slot, Labels gets a swappable leading icon (off by default), Status Labels a swappable trailing icon, and the Avatar Generic and Invited variants a `Content` slot.
- **Invited avatar, made in Figma first.** New `--avatar-invite-edge` (Goldie-10, 3.55:1 on the light page and 4.56:1 on the dark page). `--avatar-invite` was the accent background; it is now Goldie-3 in light and Goldie-A3 in dark, so the fill and the edge are one hue. The six Invited avatars bind both. The edge no longer uses `--border-accent`.
- **`--text-subtle` reaches 4.5:1, made in Figma first.** It was gray-7 in light and gray-6 in dark. That passed on the light page (4.53:1) and cards (5.02:1) but not on the input fill (4.15), segment track (4.41), hover fills, soft labels or chips (3.9 to 4.5), and not on the dark page (4.42) or dark cards (4.05). It is now gray-8 in light (6.7:1 or more on those fills) and gray-5 in dark (6.9:1 or more), the same values as `--text-state-resting`. This reaches every text that used it: the underline Tab label, Stepper upcoming labels and descriptions, sidebar and menu text, table rows, chips and the rest of the product. `--text-hint` gets the same fix in dark only: gray-7 (3.57:1 on the dark page) to gray-5 (7:1 or more on every field fill). Light was already gray-8. Re-export checksum `7b3f214f` (880 tokens).
- **Field text, made in Figma first.** The Field description (240 texts) and the "https://" prefix (21) move from `--text-subtle` to `--text-state-resting`. Re-export checksum `ff5f1fc1` (880 tokens).
- The new components use the contrast-fixed tokens from 0.6.1: info and accent solid badges, `--text-secondary` initials, `--icon-subtle` glyphs, `--segment-focus-ring` and `--text-state-resting` on segments, and `--text-state-resting` or `--text-auxiliary` descriptions on choice rows and cards.
- `vois-tokens` 1.31.2 detector: the `LOOKALIKE-*` rules now skip `registry/vois/` sources too, because they install as `components/ui/`. Before, the Stepper's raw step button had to hide its classes in a constant.

## [0.6.1] - 2026-11-14

- **State borders and focus rings meet 3:1** (WCAG 1.4.11), made in Figma first. Each token moves to the nearest step of its own hue that reaches 3:1 on every surface it sits on (backgrounds, cards, input and select fills, the segment track), in both modes:
  - `--border-default`: gray-5 to gray-6 in light, gray-8 to gray-5 in dark (was 1.77:1 and 1.31:1 on the worst surface).
  - `--border-state-hover`: gray-7 in light, gray-4 in dark, one step stronger than default.
  - `--border-state-active`: blue-9 to blue-10 in light.
  - `--border-state-focus`: blue-7 to blue-11 in light (was 1.46:1), one step darker than active so a focused active card still reads as focused. Dark is unchanged.
  - `--border-accent` (a brand slot, so the default brand file changes) and `--border-info`: blue-8 to blue-10 in light.
  - `--border-negative`: tomato-7 to tomato-8 in light.
  - `--control-border`: gray-6 to gray-5 in dark.
  - Disabled edges and `--border-pretty` separators are decorative and unchanged.
- **Also made in Figma:** darker light-mode solid label steps and accent slot (so white badge text meets 4.5:1), the Segments inactive label and a new `--segment-focus-ring`, and the Avatar initials, circles and glyph on the avatar tokens. Re-export checksum `6e99566d` (879 tokens).

## [0.6.0] - 2026-11-13

- **Shape roles** (vois-tokens `DS-SHAPE-001`): the `vois-tokens` item ships a third generated file, `shape-tokens.css`, built from `source/shape.json`. Each role is a behavior:
  - fixed: `--shape-sharp` (0), `--shape-subtle`, `--shape-rounded` and `--shape-soft`, which alias the Figma `--radius-*` roles
  - capsule: `--shape-pill`
  - circle: `--shape-circle`
  - proportional: `--shape-responsive-soft`, `clamp(--radii-16, 4cqi, --radii-40)`. Round corners grow with the container's width.
  - elliptical: `--shape-responsive-elliptical`, `4% / 6%`
- `build-tokens.mjs` checks each role strictly and fails on an unknown type, a missing or extra key, an alias that isn't a radius token, a scale outside 0 to 20cqi, a min not below max, or a percentage outside 0 to 50. `check-registry` fails when `shape-tokens.css` differs from what the generator writes, and counts the roles as known tokens.
- Install: import `shape-tokens.css` after `motion-tokens.css`.
- `vois-tabs` pills use `--shape-pill` and `vois-radio-group` uses `--shape-circle` (`DS-SHAPE-002`), so both need `shape-tokens.css`. Figma's Tab set binds `--radii-24`, which is a capsule at its 28 and 40 heights. The registry uses the role, so a taller tab stays a capsule.
- Shape aliases resolve against the same tokens `vois-tokens.css` is built from, including pending tokens.

## [0.5.0] - 2026-11-13

- **New item `vois-radio-group`** (`vois/radio-group/radio-group.tsx`), shadcn's RadioGroup (Radix) with the same parts, plus `variant` on the item. From the Figma Radio set:
  - A 22 circle. Unselected: a 3px `--control-border` ring. Selected: the ring grows to 8px in `--control-on`, which leaves Figma's 6px hole, in `--motion-duration-fast` (still under reduced motion).
  - Disabled: `--control-disabled`, and disabled wins over selected. `variant="aux"`: `--control-aux`.
  - Focus: a 2px `--border-state-focus` ring 3px out. A 44 hit area. Arrow keys and one tab stop come from Radix.
- **New item `vois-tabs`** (`vois/tabs/tabs.tsx`), shadcn's Tabs (Radix) with the same parts, plus `variant` and `size` on `TabsList`:
  - `pill` (the default), the Figma Tab set: `size="default"` 28 tall with a 1px border, `size="lg"` 40 tall with a 2px border. Resting `--tab-resting`, hover `--tab-hover`, active `--tab-selected` with `--text-auxiliary`, disabled `--tab-disabled`.
  - `underline`, the Figma Tab Nav set: 48 tall with a 32 tall label box. Active: `--text-primary` and a 2px `--border-accent` edge. Hover: a 1px `--border-state-hover` edge.
  - Disabled wins over active. Focus is a 2px `--border-state-focus` ring, on the pill or on the underline label box.
- **New tokens** `--tab-resting`, `--tab-hover`, `--tab-selected` and `--tab-disabled`: the Figma Tab variables, which had no Web code syntax. Re-export checksum `c53f1c05` (767 tokens).
- Both were checked in Chromium (39 checks), in light, dark and under reduced motion.

## [0.4.0] - 2026-11-13

- **New item `vois-checkbox`** (`vois/checkbox/checkbox.tsx`), shadcn's Checkbox (Radix) with the same API plus `variant`. From the Figma Checkbox set:
  - A 24 box with a 2px `--border-default` inside border and `--radii-4`.
  - Checked and indeterminate: `--control-on` with the mark in `--icon-on-dark`.
  - Disabled: `--control-disabled`, mark `--icon-state-disabled`. Disabled wins over checked.
  - Focus: a 2px `--control-focus` ring 2px outside the box.
  - `variant="aux"`: the Figma Aux set, for a checkbox on a strong color.
  - The hit area is at least `--hit-area-min`.
- **New item `vois-switch`** (`vois/switch/switch.tsx`), shadcn's Switch (Radix) with the same API plus `size`. From the Figma Web Switch and iOS Switch sets:
  - `default` (web) 32 x 20 with a 14 knob; `native` 52 x 32 with a 28 knob (the iOS Switch).
  - Off `--switch-off`, on `--switch-on`, knob `--switch-knob`. Disabled: `--switch-disabled` and an `--icon-state-disabled` knob. Disabled wins over on.
  - Focus: a 2px `--border-state-focus` ring 2px outside the track.
  - The knob slides in `--motion-duration-fast` and stays still under reduced motion.
  - The hit area is at least `--hit-area-min`.
- **Contrast for the control edges** (WCAG 1.4.11, 3:1). Two new Figma tokens, both gray-6:
  - `--control-border`: the unchecked Checkbox and Radio outline. Inputs and Selects keep `--border-default`.
  - `--switch-outline`: a 1px edge on the off Switch track, whose fill is about 1.1:1 on white.
- **Z-index layers** from Figma: `--z-dropdown` 1000, `--z-overlay` 1200, `--z-modal` 1300. `build-tokens.mjs` writes `--z-*` as a whole number with no unit (it wrote px before). The Select list moves from shadcn's `z-50` to `--z-dropdown`.
- **The Figma brand slots show the generic blue default**, the same as `brand-default.json`, not a product's colors. The export writes brand slots as null, so the checksum doesn't change for this.
- **Type audit, second round in Figma:** 198 more text layers bound to exact type tokens, and no mixed-style layers left in component sets. The rest are listed in `FIGMA-TODO.md` as design decisions.
- Re-export checksum `954d63b5` (763 tokens).
- Both components were checked in Chromium, in light, dark and under reduced motion.

## [0.3.1] - 2026-11-13

- **The blues are calmer.** Every Global blue step (`--blue-1` to `--blue-12`) has about 15% less chroma, with the same OKLCH lightness and hue, so contrast barely moves. The blue alpha steps (`--blue-a1` to `--blue-a12`) use the new `blue-8` with their old alpha. The change was made in Figma first. Re-export checksum `48eab083` (758 tokens).
  - Everything that aliases a blue follows: the default primary and accent, info text, icons and borders, the focus border, links and the blue labels.
  - White on the default primary (`blue-10`) goes from 5.57:1 to 5.43:1, so it still meets 4.5:1.

## [0.3.0] - 2026-11-13

- **New item `vois-button`** (`vois/button/button.tsx`). It replaces shadcn's `components/ui/button.tsx` and keeps its variant and size names, so `buttonVariants({ variant: "outline" })` in other shadcn components still works.
  - Heights: 28, 36 (the default, for web) and 48 (for native), plus 56 for `circular`.
  - Built in: the `--border-state-focus` ring, a `--hit-area-min` hit area, and disabled tokens.
  - Press: scales to 0.96 on a pointer press only, never on a keyboard press or under reduced motion, timed by the motion tokens. `static` turns it off.
  - Layout as in the Figma Primary Button. Container padding is 8 / 12 / 12. A label frame holds centered text with 4px on each side, so text sits 12 / 16 / 16 from the edge. Type is `font-semibold` at 14 / 16 / 18. Icons are 16 / 20 / 20.
  - `leadingIcon` and `trailingIcon` props. The Button sizes them and marks them `aria-hidden`, and they work with `asChild`. An icon passed as a child, shadcn style, still sits beside the text.
  - `loading`: the Vois spinner over the content. The width stays the same, the accessible name is kept, `aria-busy` and `aria-disabled` are set, and clicks, Enter and form submits are cancelled without bubbling, including an `asChild` child's own `onClick`. A caller's `aria-disabled` is handled the same way.
  - Checked in Chromium in light, dark and a dark section.
- **New items `vois-input` and `vois-select`** (Radix Select). Sizes `default` 36 (web), `native` 48 and `compact` 32 (inline in tables). The states (hover, 2px focus, error, disabled, read-only, prefill) and the Select list come from the Figma Input Field, Dropdown Field, Dropdown Menu and Menu Item.
- **Primary text is a brand slot**, `--action-primary-text`, 17 slots in all. It is white on the blue default and black on Goldie in Figma. `vois-theme` maps `--primary-foreground` to it, and the Button reads it.
  - **Breaking for brand files.** A brand file with the earlier 16 slots now fails `build-tokens.mjs --brand` with "brand slot --action-primary-text has no value". Add `"--action-primary-text"` with the color your primary labels and icons use on `--action-primary-resting`, and check it meets 4.5:1 on every primary fill.
- **The default primary is one step darker:** resting and focus `blue-10`, hover `blue-11`, pressed `blue-12`. White on `blue-9` is about 3.5:1, which fails AA for the 14 and 16px labels. White on `blue-10` was about 5.6:1 (about 5.4:1 after 0.3.1).
- **The checker** allows the five Radix Select runtime properties (`--radix-select-trigger-width` and the others Radix documents) in component files, by exact name, so a misspelled one still fails.
- **New item `vois-spinner`** (`vois/spinner/spinner.tsx`): the loading.dev arc (MIT, credit kept).
  - Timing: one turn per `--motion-duration-spin`.
  - Under reduced motion it stays still.
  - It uses `currentColor` at 16 / 20 / 24.
  - On its own it is wrapped in a `role="status"` span with screen-reader text.
  - It uses Tailwind's built-in `spin` keyframes.
- **Synced with Figma** (2026-11-13).
  - **New variables.** The size, field, hit-area, motion and typography tokens are now Figma variables, and the re-export matched its checksum. `figma-pending.json` is empty.
  - **Typography.** `--font-size-*` and `--line-height-*` are px, `--font-weight-*` are unitless, and the role aliases `--font-heading`, `--font-body` and `--font-mono` are added.
  - **Brand slots.** The four font families are now brand slots, 16 in all. The export writes them as `null`, and the default uses generic system stacks. The written font inherits.
  - **Generator.** It writes weights unitless and accepts font-family lists as `{ css }`, validated.
- **Button follows the Figma button sets.**
  - Focus is a 2px ring in each variant's focus color, with no focus fill.
  - Disabled text is `--text-state-disabled`.
  - Secondary's border goes transparent when pressed.
  - Ghost reads `--text-state-*`, `--bg-hover` and `--action-ghost-pressed`.
  - New variants `auxiliary` and `destructive-soft`. `destructive-soft` has its own disabled tokens: `--soft-negative-disabled` and `--soft-negative-disabled-text`, Global red alpha, new in Figma.
  - The label uses `--font-weight-semi-bold` and `--font-size-*` / `--line-height-*` (14/20, 16/24, 18/26) through `text-[length:…]` and `leading-[…]`, so a caller's `text-sm` still overrides. The font family is inherited from the page.
  - Each variant sets its own focus ring color. The base sets only the width and offset.
- **Tokens not yet in Figma** (the mechanism stays for the next time Figma is unreachable).
  - `source/figma-pending.json` adds `--size-36`, `--size-field-web`, `--size-field-native`, `--hit-area-min` and the motion tokens (with `--motion-duration-spin`), and moves `--size-action-large` from 40 to 36.
  - The build fails once Figma exports an entry, so the file empties as Figma catches up.
  - `FIGMA-TODO.md` lists each one, plus the Button questions to check against the Figma component. The checker fails if a pending token is missing from it.
- **`vois-tokens` ships `motion-tokens.css`.** The vois-tokens detector allows literal durations and curves only in a file with that name, so the generator writes the `--motion-*` tokens there. The checker requires its values to equal the starter block in `vois-tokens/references/animation.md`.
  - Durations are written in ms.
  - An easing curve comes from a Figma string variable as `{ "css": "cubic-bezier(...)" }`, accepted only on a `--motion-ease-*` token.
  - `scripts/figma-export.js` exports string variables that way.
- **The checker** fails a component file that reads a custom property that is neither a generated token nor defined in the file. That covers `var(--x)` and Tailwind's `(--x)`, exact names only, fallbacks and comments included.

## [0.2.0] - 2026-11-13

- **The theme points at the Figma token names.** `--destructive` reads `--base-negative` and `--ring` reads `--border-state-focus`, following `vois-tokens` 1.29.0. If your workspace defined `--color-negative` and `--color-focus-ring`, define the Figma names instead.
- **New item `vois-tokens`:** default values for every Vois token, generated from the Vois Figma variables (`source/figma-export.json`) with a generic blue brand (`source/brand-default.json`). Colors in OKLCH, light in `:root` and dark in `.dark`, aliases kept as `var()`, the grid margin and gutter as `clamp()` lines, five elevation shadows. The export never holds brand values: the twelve brand slots are `null` and the brand file fills them. `scripts/figma-export.js` re-exports from Figma; `scripts/build-tokens.mjs` builds, checks (`--check`), verifies an export's checksum (`--verify-export`) and builds a product's own brand (`--brand`).
- **A dark section re-resolves every alias.** `.dark` declares every alias again, not only tokens whose values differ, because a `var()` resolves where it is declared: `--select-focus` would otherwise keep its light value inside a `.dark` section of a light page.
- **`vois-theme` maps every shadcn variable in `DS-TOKEN-005`** (19), up from two. `--radius` is `--radii-8`, so shadcn's md, lg and xl land on 6, 8 and 12.
- **The checker** compares `vois-tokens.css` with the generator's output, checks that `MAPPINGS` equals the `DS-TOKEN-005` table in both directions and that every target is a generated token, and reports token-build errors instead of skipping.
- **The checker pins the mappings to `DS-TOKEN-005`,** the full shadcn table in `vois-tokens`. A variable not mapped yet is reported as "not in MAPPINGS yet", pointing at the token `DS-TOKEN-005` names for it.
- **README.** The table of shadcn names "Vois does not name" is gone: Vois names them all, in Figma. The full mapping is `DS-TOKEN-005`.

## [0.1.0] - 2026-11-13

- **Scaffold.** `registry.json` with one item, `vois-theme`: a CSS file that points shadcn's `--destructive` at `--color-negative` (`DS-COLOR-009`) and `--ring` at `--color-focus-ring` (`DS-A11Y-002`) in a `:root:root, .dark.dark` block, so it holds on the whole page and in a dark section, wherever it is imported. It ships no color values.
- **Checks.** `scripts/check-registry.mjs` checks item types, names, paths, install targets, symlinks, unlisted files, file types, detector findings, and that each CSS mapping points at the one token its rule names, with no install. `npm run build` runs `shadcn build` for the schema check.
- **Pin.** shadcn 4.23.0, installed with `--ignore-scripts`.
