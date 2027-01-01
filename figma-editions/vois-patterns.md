---
name: vois-patterns
description: Structural decision trees for container types, form states, table layouts, page-level patterns, and marketing feature media. Use before vois-tokens. Routes to righter for microcopy (labels, errors, buttons, helpers). Use when building pages, forms, features, workflows.
version: 1.26.2
---

# Vois Patterns

> Figma edition of vois-patterns 1.26.2. Full version and updates: https://github.com/ommakes/Skills/blob/main/vois-patterns/SKILL.md. This file stands alone. The full version adds what a code agent needs: page templates as data, the questionnaire schema and scripts, reference screens and code notes.

This skill decides the *structure* of pages and containers, before components, tokens and styling. Read it first, then use `vois-components` to pick components, and `vois-tokens` for spacing, type, color, motion values and accessibility. Names such as `--width-form-max` are design tokens: use the Figma variable with that name, or the value in `vois-tokens`. Ids in brackets name a rule, so you can cite it in a review.

## Microcopy: route to Righter, with a fallback

Every piece of UI text (labels, helper text, errors, buttons, badges, headers, toasts, tooltips, breadcrumbs) goes through the **Righter skill** if it's available. If it isn't, use these conventions and say so in your output: active voice, sentence case, no jargon, the shortest wording that's still clear, and specific actions ("Delete invoice" not "Confirm", "Save changes" not "OK").

## Before You Design Anything

1. **What is the user trying to accomplish?** (Scan a dashboard? Edit a record? Confirm an action?)
2. **Pick the container type** from the tree below, and read its section. For a whole page, start at Page Templates.
3. **Write all copy with Righter**, or the fallback above.
4. Apply `vois-components`, then `vois-tokens`.

## Decision Tree: What Container Type Should I Build?

```
START: What is the user trying to accomplish?

├─ PATH A: Manage settings or account preferences         [PATH-A]
│  ├─ 2-3 sections only             → [PATH-A-DEPTH-SHALLOW]
│  └─ 4+ sections                   → [PATH-A-DEPTH-DEEP]
├─ PATH B: View, filter, and act on a list of items       [PATH-B]
│  ├─ 6 columns or fewer, mostly read → [PATH-B-SIMPLE]
│  └─ more columns, bulk, inline edit → [PATH-B-COMPLEX]
├─ PATH C: Create a new item OR edit an existing item     [PATH-C]
│  ├─ 1-6 fields                    → [PATH-C-SIMPLE]
│  ├─ 7-15 fields                   → [PATH-C-MEDIUM]
│  └─ 15+ fields or complex         → [PATH-C-COMPLEX]
├─ PATH D: Pick the container for a task: confirm, form
│          dialog, large dialog, side peek or page        [PATH-D]
├─ PATH E: View details of a single item (read-only)      [PATH-E]
├─ PATH F: Show what it costs and help choose a plan      [PATH-F]
│  ├─ flat, one plan                → [PATH-F-FLAT-1]
│  ├─ per seat, 1 / 2-3 / 4 plans   → [PATH-F-SEAT-1] / [PATH-F-SEAT-3] / [PATH-F-SEAT-4]
│  ├─ usage: 1 plan / tiers / PAYG  → [PATH-F-USAGE-1] / [PATH-F-USAGE-TIERED] / [PATH-F-USAGE-PAYG]
│  ├─ seat fee + included usage     → [PATH-F-HYBRID]
│  └─ consumer subscription         → [PATH-F-CONSUMER-WEB] / [PATH-F-CONSUMER-PAYWALL]
├─ PATH G: Show an offer to people not yet using it       [PATH-G]
│  └─ a feature block needs a screenshot, photo, device
│     mockup or video               → [PATH-M]
└─ PATH H: Someone answers questions another person wrote
           (survey, intake form, quiz, poll)              [PATH-H]

PAGE:   a whole page or screen, not one container → Page Templates [PATH-PAGE].
        Use it with the path the template routes to. The routed path wins on content.
MOTION: a state change should move → Motion
```

## Container Type Details

### PATH A: Settings Page

**Use for:** profile, workspace, team, billing, notifications, members. Related sections that don't need editing at the same time.

**Depth.** 2 to 3 sections: tabs pinned to the top of one page. 4 or more sections: each section is its own page at the same address on every device. On a phone, open on the list of sections; a link opens one section, with a Settings link back to the list (not a hamburger menu). On a tablet, use local tabs, or a section picker when the labels don't fit. On desktop, pin the section list on the left at `--region-subnav` when it fits, otherwise keep the picker. Cap the content at `--measure-settings`.

**Usual sections.** Profile (name, email, phone, address, role, picture, delete account). Workspace (company name, EIN, logo, brand color, phone, address, delete workspace). Billing (payment methods, invoices, subscription). Notifications. Members.

**Forms in settings.** Each section is a small form with its own view and edit state. View: label and value, a full-width border per item. Edit starts on an explicit action and brings Save and Cancel. Hide sections the role can't access; show fields it can't edit as view-only. Saving confirms with a toast.

- **What saves when.** A Switch, Select or Radio that stands alone saves on change and confirms with a toast; if the save fails, it goes back and the failure shows `[PATH-SET-SAVE-INSTANT]`. A block with text inputs or related fields has its own Save and Cancel: Save is disabled until something changed and every required value is valid, Cancel restores the saved values `[PATH-SET-SAVE-EXPLICIT]`. Use the view state for blocks that are read often and changed rarely (legal name, address, billing); preference blocks are always editable `[PATH-SET-VIEW-EDIT-BLOCK]`.
- **Preference rows** `[PATH-SET-ROW-LAYOUT]`: label and helper on the left, control on the right, centered vertically. A group header above, dividers between rows, no card or shadow around the group. Cap at `--width-form-max`, 40px between groups. In a container under 600px the control sits under its label.
- **Notifications.** Two or more channels and three or more events: a matrix, events as rows and channels as columns, grouped by category. Cells are Switches when changes save at once, Checkboxes only with an explicit Save. One channel: a list of Switches. Narrow: channels stack under each event `[PATH-SET-NOTIF-MATRIX]`. A channel that isn't connected stays visible and disabled, with a link to connect it `[PATH-SET-NOTIF-CHANNEL-OFF]`. A digest email is its own Switch row above the matrix `[PATH-SET-NOTIF-DIGEST]`.
- **Members.** Columns: member (name and email), role, status. Row actions in a menu, primary Invite button top right `[PATH-SET-MEMBERS-LIST]`. Invite opens a Dialog with email and role; the toast names the invited address `[PATH-SET-MEMBERS-INVITE]`. Pending rows show a Pending badge with Resend invite and Remove; active rows have Edit role and Remove; a short role list can be an inline Select that saves at once `[PATH-SET-MEMBERS-STATES]`. The current user's row says "You" and offers Leave. The owner row has no Remove. Removing someone uses an AlertDialog, and they are told afterward `[PATH-SET-MEMBERS-SELF]`.
- **Integrations.** Connected above Available, each with a count. A list by default, a card grid with search and categories only for a large catalog `[PATH-SET-INTEG-GROUPS]`. Not connected: Connect, with an external-link icon if it leaves the app. Connected: Configure when there are settings, plus a quiet Disconnect that confirms with an AlertDialog and is red only if it deletes data `[PATH-SET-INTEG-ACTIONS]`. Gated by plan: shown disabled with the plan it needs. Denied by role: hidden `[PATH-SET-INTEG-LOCKED]`.
- **Removing things.** Deleting a workspace, team or account needs typed confirmation: the user types its name before the red button works, and the body lists what will be lost, with counts and any recovery window. Always a full modal at the small dialog width `[PATH-SET-REMOVE-TYPED]`. These actions sit at the bottom under "Danger zone", one row each, label and helper left, destructive button right. Leave and delete are separate rows `[PATH-SET-DANGER-ZONE]`.
- **Changing an email.** Show it read-only with a Verified badge and an Edit control, never an input with Save `[PATH-SET-IDENTITY-FIELD]`. Edit opens its own page with a two-step Stepper: the new address (plus the password when the session is old), then the code. Buttons are Cancel and Next, then Back (keeps the address) and Verify. No retype field `[PATH-SET-EMAIL-CHANGE]`. The code goes to the new address, which the page names with its length and expiry; the old address stays active until then and is told afterward `[PATH-SET-OTP-DELIVERY]`. Verify is disabled until every cell is filled, shows a spinner while it works, and never submits by itself `[PATH-SET-OTP-SUBMIT]`. Resend is a text link under the field that shows the remaining wait; it clears the cells and confirms with a toast `[PATH-SET-OTP-RESEND]`. A wrong or expired code shows an inline error with every cell in the error state and the digits kept, never a toast `[PATH-SET-OTP-ERROR]`. Success returns to settings with the new address, its badge and a toast `[PATH-SET-EMAIL-CHANGE-DONE]`.

### PATH B: Table/List with Details

**Use for:** browsing, searching, filtering and acting on many items, sometimes opening one.

**Simple or complex.** A simple table has 6 columns or fewer, is mostly read, and has no bulk actions or inline edit. It scrolls with the page and its header sticks. A complex table scrolls on both axes inside a bounded height, pins the header and first column, and offers Dense, Regular and Comfortable rows.

**Opening a row** `[PATH-B-ROW-OPEN]`: 8 fields or fewer and no related records → a right-side drawer, view first with an Edit action, or edit directly. From 768px the drawer pushes the table aside when both still fit (the table stays usable), otherwise it overlays. Below 768px it is full screen. Tabs, a timeline, related records or a long form → a full page, reached from Open in the drawer. A Dialog is only for confirming. The open row stays highlighted.

**Where editing happens** `[PATH-B-EDIT]`: one low-risk value → in the cell. Several fields → the drawer. The same change on many rows → a bulk action bar. Irreversible → the drawer plus a confirmation.

**Display.**
- First column bold and pinned on sideways scroll. Text left, numbers right, headers aligned with their data. 25 rows per page (complex tables also 50 or 100), with the range and total in the footer ("1-25 of 240").
- **Row actions:** two visible, three at most; the rest, with anything secondary or destructive, goes in a More menu `[PATH-B-ROW-ACTIONS]`. They are always visible, in a column pinned to the trailing edge, never revealed on hover. In a table under 480px show only More, with the quick actions repeated inside `[PATH-B-ROW-ACTIONS-REVEAL]`.
- **Dates:** one format per column. An editable date is a typed field with a picker button.
- **Text that doesn't fit:** columns shrink to a minimum first, then the table scrolls sideways. Cut the middle and keep the start and the end, so similar names, emails and file names stay apart. Never truncate numbers, dates or status. The full value is in the record `[PATH-TABLE-TRUNCATE]`.
- **Stripes:** only on a wide or dense table where people lose their line. Shade every other row with a subtle surface and keep the borders. Hover, open and selected must still differ from both stripes `[PATH-TABLE-STRIPE]`.
- **Cell preview:** when a little more detail helps someone decide whether to open a row, put a hover card on those cells only, marked with a dotted underline or a link. It opens on hover and keyboard focus, is short, read-only and without actions. Everything in it is also in the record, since touch users never see it. A click still opens the row `[PATH-TABLE-CELL-PREVIEW]`.
- A deleted or archived row is dimmed with its actions disabled.

**Selection and bulk actions.** Only tables with bulk actions get a leading checkbox column: a header box with none, some and all states, and selected rows with a tint and a checked box, never tint alone `[PATH-TABLE-SELECT-CHECKBOX]`. When a full page is selected and more match, offer "Select all N" `[PATH-TABLE-SELECT-ALL-PAGES]`. The bulk bar shows the count, 2 to 3 actions with the rest in a menu, and Clear; destructive is last and distinct. A floating bar stays within the table's edges and wraps on narrow screens `[PATH-TABLE-BULK-BAR]`. A destructive bulk action confirms in an AlertDialog that states the count; if it can be undone, skip the dialog and offer Undo in the toast `[PATH-TABLE-BULK-DESTRUCTIVE]`.

**Toolbar and view.** A sortable header cycles ascending, descending, none, and shows its direction; one sort at a time `[PATH-TABLE-SORT]`. Simple tables: search on the left, one Filter control top right that opens a Popover, applied filters as chips under the toolbar `[PATH-TABLE-FILTER-SIMPLE]`. Complex tables: a filter builder with field, operator and value rows, Add filter, Apply and Clear `[PATH-TABLE-FILTER-BUILDER]`. They can also show, hide, reorder and pin columns, except hide the first, with Reset to default `[PATH-TABLE-COLUMNS]`, set density `[PATH-TABLE-DENSITY]`, and save views as tabs that hold filters, sort, columns and density, with an unsaved-changes state `[PATH-TABLE-SAVED-VIEWS]`. Search, filters, sort, page and the open row are kept in the address, so a view can be shared `[PATH-TABLE-URL-STATE]`. Up and Down move between rows, Enter opens, Space selects, Esc closes the drawer `[PATH-TABLE-KEYBOARD]`. The drawer has previous and next controls `[PATH-TABLE-DRAWER-STEP]`.

**Editing in the table.** One value saves on Enter or when focus leaves, with an Undo toast; on failure the cell goes back, the row is marked and the typed value is kept for retry `[PATH-TABLE-COMMIT-INSTANT]`. Several cells wait behind an unsaved-changes bar with Save and Discard: edited cells are marked, Save is blocked while any is invalid, and leaving asks first `[PATH-TABLE-COMMIT-BATCH]`. The editing cell has a visible border; Esc restores it `[PATH-TABLE-INLINE-EDIT]`.

**States to draw.**

| State | What shows |
|---|---|
| First load `[PATH-TABLE-STATE-LOADING]` | Real headers over skeleton rows, never a full-area spinner |
| Refetch `[PATH-TABLE-STATE-REFETCH]` | The old rows stay, with a small busy sign |
| Empty, first use `[PATH-TABLE-STATE-EMPTY-FIRST]` | An EmptyState with the create action, under the headers |
| Empty, filtered `[PATH-TABLE-STATE-EMPTY-FILTERED]` | A short inline message with Clear filters |
| Empty by nature `[PATH-TABLE-STATE-EMPTY-NATURE]` | Say so plainly ("No open issues"), no call to action |
| Empty by permission `[PATH-TABLE-STATE-EMPTY-PERMISSION]` | Access is the reason, and who can grant it. No create action |
| Limited by plan `[PATH-TABLE-STATE-TRUNCATED]` | A notice above the table with the upgrade action |
| Load failed `[PATH-TABLE-STATE-LOAD-ERROR]` | An inline panel with the cause and Retry; toolbar and headers stay |
| Row states `[PATH-TABLE-ROW-STATES]` | Default, hover, focus, selected, open, editing, saving, error, just added, disabled. None by color alone |
| Row action failed `[PATH-TABLE-ERROR-ROW-ACTION]` | The change rolls back, the row is marked and offers Retry |
| Invalid cell `[PATH-TABLE-ERROR-CELL]` | Tint, icon and a message beside the field; the typed value stays |
| Bulk or import partly failed `[PATH-TABLE-ERROR-BULK-PARTIAL]` | An Inline Alert above the table with counts, failed rows marked, "Show only rows with errors", and a way to continue with the rest or export the failures |

On any failure, focus goes to the first error and no data is cleared `[PATH-TABLE-ERROR-FOCUS]`.

**Narrow** (container under 600px) `[PATH-B-NARROW]`. Four columns or fewer, not counting actions: rows stack, the first column as the title, up to three values under or beside it, status as a Badge, the whole row a tap target `[PATH-TABLE-NARROW-ROW]`. More columns: the table scrolls sideways with the header and first column pinned. A row opens a full-screen drawer with a back control `[PATH-TABLE-NARROW-OPEN]`. Selecting is a mode: Select shows the checkboxes, the header shows "N selected" with Select all and Cancel, and the bulk bar sits at the bottom with 2 to 4 actions `[PATH-TABLE-NARROW-SELECT]`.

**Structure for handoff.** It's a real table with real header cells `[PATH-TABLE-SEMANTICS]`. The first-column value is the link, and clicks on a checkbox, menu or link in the row don't open it `[PATH-TABLE-ROW-CLICK]`. Expandable rows use a leading chevron; a full record belongs in the drawer `[PATH-TABLE-EXPAND-ROWS]`.

### PATH C: Form (Create/Edit)

**Size.** 1 to 6 fields: one column, no groups, 24px between fields. 7 to 15: one or two columns, grouped under section headers (H4, with an optional line under it), 24px in a section and 40px between sections. More than 15, or complex: tabs, or sections in two columns. A long form with independent sections is edited one section at a time.

**States.** View: label and value, a border per item, a status label where useful ("Needs review"). Edit: inputs open, and the primary button works only when every required field is valid.

**Labels and errors.** Labels use H5, helper text uses Description and sits under the input. Reserve its space, so an error doesn't shift the form. An error sits on its field, says what went wrong and what to do ("Password must be at least 8 characters"). Inline Alerts are for page sections, not fields. Two options only: radio buttons, not a dropdown.

**Cancel and delete.** Nothing entered: do it at once. Data entered or prefilled: a confirmation that says what will be lost ("Discard changes?", then Discard and Keep editing), a centered AlertDialog on desktop and a bottom sheet on a phone (`PATH-D-1`). If the form is already in an overlay, the question replaces its content.

**Saving.** Create: a toast or banner confirms, then stay or go to the record. Edit: the record updates, with a toast. Several steps: each step validates before Next, Back keeps what was typed, a step indicator shows ("Step 2 of 5"), and "Save for later" is optional.

**Widths and columns.** Cap the form at `--width-form-max`; it must hold at `--width-viewport-min` with no sideways scroll `[PATH-FIELD-CONTAINER]`. Inputs fill their column up to `--width-field-max`. Short fixed values (postal code, state, expiry, security code) cap at `--width-field-narrow`. Textareas may fill the form `[PATH-FIELD-WIDTH]`. Two columns at most, pairing only related fields of similar length (first and last name, state and postal code). Address line 1, email, phone and textareas sit alone. Dialogs are one column. Reading order equals tab order `[PATH-FIELD-COLUMNS]`. Two columns become one when the form's own container is under 600px `[PATH-FIELD-WRAP]`. The column gap is 24px, or 40px when the DENSITY dial is 3 or lower `[PATH-FIELD-COLUMN-GAP]`. When most fields are required, mark the optional ones "(optional)" `[PATH-FIELD-LABEL]`.

**Common fields.**
- First and last name as a pair, or one full-name field when the product treats it as one value `[PATH-FIELD-NAME]`.
- Address: country, line 1, line 2, city, then state paired with postal code. Country is first because it decides the rest; changing it relabels without clearing. Line 2 can collapse behind "Add apartment, suite" in a short flow `[PATH-FIELD-ADDRESS-ORDER]`. Never three fields in a row `[PATH-FIELD-ADDRESS-PAIRS]`.
- Phone: one joined control under one label, a 96px country picker and the number `[PATH-FIELD-PHONE-CONTROL]`, formatted as the user types, with a phone keypad `[PATH-FIELD-PHONE-INPUT]`. Email: default width, email keypad `[PATH-FIELD-EMAIL]`.
- Text area: starts at `--textarea-min-lines`, grows with its content to `--textarea-max-lines`, then scrolls inside `[PATH-FIELD-TEXTAREA-AUTOSIZE]`. A chat input does the same with the chat line tokens, fills its container and grows upward from the bottom of the thread `[PATH-FIELD-CHAT-INPUT]`.
- One-time code: one cell per character that acts as one field (paste fills it, a number keypad for digits), with a visible label, 8px between cells, cells up to 48px `[PATH-FIELD-OTP-INPUT]`.

**Phone:** the active field stays visible above the keyboard, and dropdowns become bottom sheets.

### PATH D: Dialog / Bottom Sheet

**By width.** Desktop: a centered modal over a dimmed page. Phone: a bottom sheet, at most 90% of the screen height, with stacked buttons, primary on top, and a visible way to close. A short list of choices ending in a separate Cancel is an action sheet: the same sheet, one row per choice.

**Never put typing in a bottom sheet.** Text input is a full-screen form on a phone. Sheets are for picks, sliders, quantity steppers and confirmations.

**The container ladder.** Take the first that fits.
1. **Confirm** `[PATH-D-1]`: one yes or no, or one pick, with nothing else needed from the page → AlertDialog if it's destructive or has consequences, otherwise a small Dialog. One or two sentences. Phone: bottom sheet.
2. **Form dialog** `[PATH-D-2]`: one task, one to four stacked fields → small Dialog. Phone: full-screen form.
3. **Large dialog** `[PATH-D-3]`: one task whose content needs the width (a textarea, a short list), still one column → large Dialog. Phone: full-screen form.
4. **Side peek** `[PATH-D-4]`: five to eight fields, or the user needs the page behind it → right Sheet with no scrim, so the page stays usable. Phone: full screen.
5. **Page** `[PATH-D-5]`: more than eight fields, tabs, a timeline, related records, or more than one step → a full page, opened from an Open action in the overlay.

A short sequence of single-job steps over the current screen (review, then confirm, then done) is a **tray**, not a stack of dialogs. See Motion here and Tray in `vois-components`. Never stack dialogs: a second step replaces the content of the same one, with Back, or becomes a page. Never use a dialog for navigation.

**Structure.** Header (H2 title, optional description, close button top right) → body → footer, sticky, right-aligned on desktop with the primary rightmost and 20px between buttons, stacked on phone. A third button is a ghost or link on the far left, only when the dialog is wider than 400px.

**Width** `[PATH-D-SIZE]` (desktop, both are maximums, always one column): small, `--width-dialog-sm`, for confirmations, typed confirmation and a few stacked fields. Large, `--width-dialog-lg`, for a textarea or a short list. Pick by what the content needs.

**Example.** "Delete invoice?" / "This can't be undone. All associated records will be removed." / Cancel / Delete invoice (destructive).

### PATH E: Detail Page (Read-Only)

Breadcrumb → H1 → grouped label and value pairs, stacked, with status badges → actions. There is no primary action: Edit goes to the form page, and archive or delete are secondary or destructive buttons. In a modal, a close button sits top right. Phone: one column.

### PATH F: Pricing Page

First answer: what is the billing unit, how many plans are real, who is buying, and is there a sales-led plan? If there is, it gets "Custom" in the price slot. If there isn't, don't fake one.

**By billing model.** *Flat:* one centered card with price, unit, period, 4 to 8 features with numbers, one button, and a small path for big buyers. *Seat:* price per seat with included seats and caps, a quantity control when count changes the price, and a comparison table with four plans. *Usage:* never only a per-unit rate; add an estimator in the buyer's unit. *Hybrid:* cards show the base price and allowance, a calculator shows the real bill. *Consumer:* plan cards you select, with one Continue button and a trial timeline.

**Every pricing page.**
- Price, unit and period are one lockup `[PATH-PRICE-U1]`. The annual toggle states its saving beside it `[PATH-PRICE-U2]`, and switching it changes every number and shows the annual total ("$36/mo, billed $432/year") `[PATH-PRICE-U3]`.
- One highlighted plan `[PATH-PRICE-U4]`, and only it gets the primary button `[PATH-PRICE-U5]`. The button says what happens ("Start free", "Talk to sales"), not "Get started" everywhere `[PATH-PRICE-U6]`. "No credit card required" sits by the trial button, only when true `[PATH-PRICE-U9]`.
- "Everything in X, plus:" above the first plan `[PATH-PRICE-U7]`. Limits are numbers `[PATH-PRICE-U8]`. Enterprise says "Custom", lists what sales unlocks, and invents no starting price `[PATH-PRICE-U10]`. Define terms that change the bill `[PATH-PRICE-U11]`. State tax and currency across regions `[PATH-PRICE-U12]`.
- Below the cards: comparison table (3+ plans), FAQ, reassurance line `[PATH-PRICE-U13]`. Phone: cards stack, recommended first `[PATH-PRICE-U14]`.

**Plan count.** One: a centered card `[PATH-PRICE-T1]`. Two: free against paid, paid highlighted `[PATH-PRICE-T2]`. Three is the default: middle highlighted, named by audience or stage, not Good/Better/Best `[PATH-PRICE-T3]`. Four: only if the fourth is really sales-led `[PATH-PRICE-T4]`. Five or more: consumer only, in tabs or a carousel `[PATH-PRICE-T5]`.

**Seats.** Price per seat per month `[PATH-PRICE-S1]`, included seats `[PATH-PRICE-S2]`, a quantity control when count changes the price `[PATH-PRICE-S3]`, free viewers and cheaper light seats stated as a feature `[PATH-PRICE-S4]`, caps disclosed `[PATH-PRICE-S5]`, volume discounts on the Enterprise card `[PATH-PRICE-S6]`, and unlimited free seats said loudly `[PATH-PRICE-S7]`.

**Usage.** Never only a per-unit rate `[PATH-PRICE-X1]`. Ask in the customer's unit `[PATH-PRICE-X2]`, with a slider paired with a number input `[PATH-PRICE-X3]` beside the rate table `[PATH-PRICE-X4]`. Show a big estimated total and its breakdown `[PATH-PRICE-X5]`, starting at a realistic value, not zero `[PATH-PRICE-X6]`. Keep allowance and overage apart, and say what happens when the allowance runs out `[PATH-PRICE-X7]`. Recommend a plan from the input and disable those that can't cover it `[PATH-PRICE-X8]`. Say what one unit buys `[PATH-PRICE-X9]`. Offer a reset `[PATH-PRICE-X10]`. Show unmetered things as $0, and any cap or pause `[PATH-PRICE-X11]`. Outcome pricing defines an outcome on the same screen `[PATH-PRICE-X12]`.

**Hybrid.** Usage shown per seat, multiplied in the calculator `[PATH-PRICE-H1]`, which runs plan, seats, usage, add-ons, total `[PATH-PRICE-H2]`, with monthly and annual totals `[PATH-PRICE-H3]`. The cards stay simple `[PATH-PRICE-H4]`.

**Consumer.** Radio cards with one Continue `[PATH-PRICE-C1]`. The monthly equivalent sits next to the real charge `[PATH-PRICE-C2]`. The trial is a timeline: today, reminder, trial ends, billing starts `[PATH-PRICE-C3]`. Button and small print agree `[PATH-PRICE-C4]`. On iOS always show Restore Purchases, Terms and Privacy `[PATH-PRICE-C5]`. Family plans are named by who is in them `[PATH-PRICE-C6]`. A Free vs Pro checklist when free is real `[PATH-PRICE-C7]`. A sticky button never covers a plan on the smallest phone `[PATH-PRICE-C8]`. Strike through only real past prices `[PATH-PRICE-C9]`. A small team can add one line on why it costs money `[PATH-PRICE-C10]`. Paywall timing and trial strategy are out of scope: they belong to the `conversion-patterns` skill `[PATH-PRICE-C11]`.

### PATH G: Marketing Page (landing page, homepage)

Taste rules for short, focused marketing pages, in the Spacious tier. A pricing page, docs or an app screen can break them for good reasons. Every feature block is the same stack: image tile, short title, one or two sentences, one underlined link. Sections sit far apart, text inside them close together. Less content per section makes a page breathe, not spacing alone.

- **One idea per section** `[PATH-G-SECTION]`: one heading, one block, one link. Two headings means two sections.
- **Three blocks max** in any row or stack `[PATH-G-BLOCKS]`. Group extras or move them behind a link. Blocks still differ in size or emphasis.
- **Detail goes behind a link** `[PATH-G-DETAIL]`: about 5 schedule rows, one bio sentence, 3 questions, each linking to the rest.
- **Image tile first** `[PATH-G-TILE]`: large and rounded, at least 300px tall on a phone.
- **No dividers** `[PATH-G-DIVIDERS]`: if sections blur together, increase the gap to at least 4 times the heading-to-content gap.
- **Left-align** `[PATH-G-ALIGN]`; center only the closing call to action.
- **One primary button per view** `[PATH-G-CTA]`: at most twice on the page (hero and close), with one label. A secondary button only in the hero. Everything else is a plain link.
- **Footer** `[PATH-G-FOOTER]`: the nav again as large links plus the wordmark; small print stays small.

### PATH M: Marketing Feature Media

Use inside PATH G when a feature block needs more than a flat tile: a screenshot, photo, illustration, device mockup, or several related states. The section rules of PATH G still hold, and the media is part of the section's one block `[PATH-M-BUILDS-G]`.

**Pick one treatment.** More than three claims means more sections.

| The claim | Treatment | Not when |
|---|---|---|
| One claim, one focal state, better at large scale | Centered media `[PATH-M-TREATMENT-CENTERED]` | Three equal claims, or tall media that needs copy beside it |
| One feature, with tall, narrow or device-shaped media | Split row, media beside copy `[PATH-M-TREATMENT-SPLIT]` | Several independent claims, or media too wide to survive the crop |
| Exactly three equal claims, each with its own media | Triptych, three equal columns `[PATH-M-TREATMENT-TRIPTYCH]` | Three images that decorate one claim or repeat one state |
| One idea shown in two or three states of unequal weight | Bento, two or three unequal tiles `[PATH-M-TREATMENT-BENTO]` | Identical or decorative tiles, or a separate claim in each |

**Treat the media.**
- **Prove the claim** `[PATH-M-EVIDENCE]`: go from claim, to the evidence a reader expects, to the state that shows it, to the crop, to an optional callout. If the media doesn't prove it, replace the media. Use realistic made-up data.
- **Frame** `[PATH-M-FRAME]`: put UI in a recognizable browser, app or phone frame, cropped tight enough to read, with a 12 or 16px radius. **Chrome** `[PATH-M-CHROME]`: keep enough top bar or sidebar that it reads as software, unless the feature is one control that the copy names.
- **Background** `[PATH-M-BLEND]`: a tint or gradient sits behind the media only, not the copy.
- **One focal point** `[PATH-M-FOCAL]`: the control, chart or message the heading names. Quiet the rest. One callout per frame at most.
- **Still or moving** `[PATH-M-STATE-VS-FLOW]`: still media for states and outcomes. Video or animation only when the sequence itself is the claim `[PATH-M-MOTION]`. A video needs a poster that works alone, is muted, has captions when there is speech, and starts only in view `[PATH-M-VIDEO]`. With reduced motion, show the clearest still `[PATH-M-REDUCED-MOTION]`.
- **Phone** `[PATH-M-RESPONSIVE]`: stack, never shrink until unreadable. Media before copy, a triptych in claim order, a bento with the most important state first, no sticky or parallax.

### PATH H: Questionnaire (survey, intake form, quiz, poll)

For questions another person wrote. If people edit their own record, use PATH C. Components are the `vois-components` jobs `JOB-ANSWER-CHOICE-QUESTION`, `JOB-ANSWER-SCALE-OR-RANK` and `JOB-SHOW-POLL-RESULTS`.

- **Layout** `[PATH-H-1]`: one question per screen, or 2 to 3 simple ones when the survey has 10 or fewer. Next is a full-width button in a sticky bar at the bottom. From 768px, center the content at 640px max. Option rows are 56px.
- **Pick the component** `[PATH-H-2]`, first match wins: a long answer (over 120 characters) → LongTextbox. A short answer → OpenText. Several statements on one scale → Accordion, one open at a time, 5 per group. A 0 to 10 scale → Slider with word labels. Five points → horizontal Likert, seven → vertical. Order matters → Rank (up to 6 rank all, 7 to 12 top 3, more: don't rank). Several answers → CheckboxCard. One answer → RadioCard up to 7, RadioListRow for 8 to 12, a searchable list over 12.
  - *Choices:* one column on a phone, the whole row is the target. "Other" is last and opens a short field. For several answers, state the rule first ("Select up to 3", "2 of 3 selected"); at the limit disable the rest and say why. "None of the above" clears the others. Never advance by itself.
  - *Likert:* 5 points by default, label every point, never flip direction, never a grid under 1024px.
  - *Rank:* drag, plus Up and Down buttons that are always visible. No answer until the person moves something or taps "Keep this order". For a top 3, show a cutoff under row 3.
  - *Open text:* the placeholder is an example, not the instruction. Starts at 3 rows, stops at 8 on phone and 12 on desktop. The counter shows from the first character.
- **Flow** `[PATH-H-3]`: a 4px bar plus "Question 3 of 12", never a bare percentage. Back keeps the answer. Changing a branch answer clears only what it makes invalid, and says so. Saves quietly ("Saved"). A Review screen lists every answer with an Edit link. After Submit, say what was received and what happens next.
- **Required and errors** `[PATH-H-4]`: mark each question "Required" or "Optional" in words. After a failed Next: a top banner ("2 things to check") with links, a specific error under each question, and a 2px error border.
- **Prefill** `[PATH-H-5]`: verified profile data is filled in with a badge and its source. An earlier answer shows "Last time you said: X" with Keep and Change. An AI guess is a chip under an empty field, never a filled one. AI follow-ups are labeled, optional, and 1 to 2 at most.
- **Results** `[PATH-H-6]`: only after the answer, for single and multi select. Keep the option order. Each row is the option row with a bar behind it and the percent on the right. Mark the right answer with a check and "Correct answer", and the person's pick with "Your answer". Single-choice percents add to 100; for multi-select say that they don't. Under 10 votes show no numbers. Never show who chose what.
- **Check:** one thumb on a real phone, 320px wide with no sideways scroll, and the keyboard never covers a field.

## Native Phone Behavior

Six rules from iOS screens. Android hasn't been checked. They add to PATH D.

- **Kind of sheet** `[PATH-NATIVE-SHEET-KIND]`: if people still need the page behind it, a sheet that rests at set heights with no scrim. If not (a form, a confirmation, a pick), a modal sheet or alert with a scrim. A long task is a full screen. From tablet up, the first becomes a side panel and the second a dialog or popover.
- **Form sheet** `[PATH-NATIVE-FORM-SHEET]`: a tall modal sheet with a centered title, Close or Cancel on the left, and a named action (Add, Create, Save) on the right, disabled until the form can be saved. Never an action sheet.
- **Dismiss** `[PATH-NATIVE-DISMISS]`: every sheet shows a close or Cancel, at every height. Swiping down is extra. With unsaved edits the swipe is ignored and the sheet asks to discard.
- **Swipe on a row** `[PATH-NATIVE-SWIPE-ROW]`: one trailing action at most, red with a text label if it deletes. The same action is also on a visible menu or the detail screen.
- **Back** `[PATH-NATIVE-BACK]`: going deeper adds a back control at the top left, and the system gesture keeps working. A full-screen modal shows a close there instead. The bottom tab bar may stay on a detail screen.
- **Refresh** `[PATH-NATIVE-REFRESH]`: pull to refresh only at the top of a list sorted by newest, never on a map or canvas. Pointers get a visible refresh control. Show the result briefly.

## Permissions, Visibility, and Conditional Logic

These apply to every container above.

- **Hide by role** `[PATH-PERM-HIDE-BY-ROLE]`: remove what a role can't see, such as Billing for anyone but the owner. Draw one version of the screen per role.
- **Disable by condition** `[PATH-PERM-DISABLE-BY-CONDITION]`: what the user can see but not change now stays visible, disabled, with the reason ("Edit your billing plan to change payment method").
- **Parent and child inputs** `[PATH-COND-PARENT-CHILD]`: a child input stays visible and disabled until its parent has a valid value, with a helper such as "Select a payment method first".
- **Primary button** `[PATH-COND-PRIMARY-BUTTON]`: disabled until every required field is valid, with a tooltip that says why.
- **Personal data.** Mask email, phone, address, birth date, government ID and payment numbers by default where the task doesn't need them (`j***@acme.com`, `•••• 4821`). A name stays visible on a screen about that person. Blur is not masking `[PATH-PERM-PII-MASK]`. Reveal one field at a time with a labeled icon button, only for roles that may see it, and mask again on leaving `[PATH-PERM-PII-REVEAL]`. Keep it out of addresses, page titles, breadcrumbs, file names and analytics `[PATH-PERM-PII-KEEP-OUT]`. Use made-up people in mockups.
- **Expandable forms** `[PATH-COND-ACCORDION-EXCLUSIVE]`: one open at a time. Collapsed, edit and remove are icon buttons with tooltips at the right of the header. Expanded, the same buttons show icon plus text.
- **Small calculation tables** `[PATH-COND-CALC-TABLE-ROWS]`: inputs in rows that update a total (quantity, product, line total). The header row is the label. Never more than 4 rows.

## Composing Existing Primitives

For a brief that names its own feature ("approval queue", "bulk edit") instead of a container above:

1. **Look for a direct fit** `[PATH-COMPOSITION-CHECK-FIRST]`. Say the job in plain words and check the tree again. An approval queue is PATH B: browse and act on a list.
2. **Combine two patterns** `[PATH-COMPOSITION-COMBINE]`. Approval queue: PATH B plus a PATH D dialog from a row. A form with a review step: PATH C plus PATH E. Bulk edit: PATH B selection, a short PATH C form, a PATH D dialog.
3. **Invent only as a last resort, and say so** `[PATH-COMPOSITION-INVENT-LAST]`. Name what you considered and why it didn't fit. It's a one-off for this brief, not a new pattern.

## Content Density

Pick a tier on purpose.

- **Dense** `[PATH-DENSITY-DENSE]`: people who do this all day and compare many rows: data grids, analytics, logs. The tight end of the spacing scale, more in view.
- **Standard** `[PATH-DENSITY-STANDARD]`: the default. Forms, settings, everyday lists and details. 24px between fields, 40px between sections.
- **Spacious** `[PATH-DENSITY-SPACIOUS]`: rare or high-stakes moments: onboarding, empty states, a destructive confirmation, marketing. Fewer things, more room around the one that matters.
- **Product setting** `[PATH-DENSITY-PRODUCT]`: a product can set `workbench` (Standard pages become Dense) or `relaxed` (Dense become Standard). Spacious never moves. The touch rule below applies after it.

Density is spacing and amount per screen. It doesn't mean putting every section in a bordered card.

## Page Templates `[PATH-PAGE]`

Whole-page skeletons for web products. A template decides regions, order and what happens at each width, not content, words or token values. Where it disagrees with the path it routes to, the path wins. Find the template below, follow its paths, and draw it at phone, tablet and desktop.

**Levels** `[PATH-PAGE-LEVELS]`: 0 Entry, 1 Hub (where people land, or a page that sells one thing), 2 Index (a list), 3 Detail (one thing in full), 4 Utility (visited rarely). Back goes up exactly one level. Desktop shows the trail (Dashboard, Section, Item). Phone shows a back control to the parent and the title.

### Rules for every page

- **Widths** `[PATH-PAGE-BREAKPOINTS]`: phone is under 768px, tablet 768 to 1023px, desktop from 1024px. Grids also change at 600px, so draw a phone at 360px and check 600px.
- **App navigation** `[PATH-PAGE-NAV]`: phone, a bottom bar with up to four frequent links plus More. Tablet, an icon rail whose icons keep their names for screen readers and in tooltips. Desktop, a labeled sidebar, and a person's choice to collapse it is kept. Search and account sit in the header, or in More when space runs out. Actions stay beside their view. Settle side panels first, then lay out the main area in what's left. A full-screen panel blocks the page behind it, Escape closes the top layer, and focus returns to a visible control. A marketing top bar shows its links from 1024px and folds them into one menu below that; the signup button is visible at every width.
- **Density by page** `[PATH-PAGE-DENSITY-MAP]`: marketing is Spacious. Pricing, contact, consumer screens, forms, settings and everyday lists are Standard. Dashboards, data grids and inboxes are Dense.
- **Dense is for a mouse only** `[PATH-PAGE-DENSITY-TOUCH]`: with touch, at any width, rows go back to regular height, targets reach `--hit-area-min` (44px), and gaps between blocks go up one step. If you don't know the input, draw it for touch.
- **Which overlay** `[PATH-PAGE-OVERLAY]`: a yes or no, or a pick: modal on desktop, bottom sheet on phone. Anything with a text field: modal on desktop, full screen on phone, never a bottom sheet. Editing or previewing a row: a right Sheet from tablet up, full screen on phone. Filters: a right panel from tablet up, a full-screen Drawer on phone. Notifications: a right panel. Always show a way back.
- **Button order** `[PATH-PAGE-BUTTON-ORDER]`: primary rightmost, then secondary, then ghost, 20px apart, right-aligned, never spread across the bar. Stacked on a phone, primary is on top. One primary per group. In a step flow, Back sits alone at the far left.
- **View to edit** `[PATH-PAGE-VIEW-EDIT]`: open in view. Edit swaps the same fields to inputs in place, and Save and Cancel replace Edit. Leaving with changes asks first. On phone Save sits in a sticky bar.
- **Tables** `[PATH-PAGE-TABLE-WIDTH]`: never hide columns. Follow PATH-B-NARROW. The page itself never scrolls sideways.
- **Filter and Sort** `[PATH-PAGE-SORT-FILTER]`: top right of the table, list or grid, on the search row, at every width. Search is on the left, Sort is rightmost, Filter is left of it, other tools left of that. On phone they are two compact buttons in the same row, not a bottom bar. With a filter sidebar, Filter shows or hides it. Applied filters are chips under the toolbar. Sort always exists, since stacked rows have no headers. A short summary table has neither.

### App templates

App shell: bottom bar, then rail, then sidebar. Regions stack below the width named.

**`[PATH-PAGE-FEED]` Feed home** (1 Hub, consumer, Standard). An endless mix of posts and suggestions. *Phone:* top bar and a bottom bar with five items, the feed fills the width, trending moves into Search, Create floats. *Tablet:* rail, feed centered at `--measure-feed` (about 600px). *Desktop:* labeled nav, feed, and a right rail (`--region-right-rail`).

**`[PATH-PAGE-DASHBOARD]` Dashboard** (1 Hub, SaaS, Dense). What changed and what needs attention. *Phone:* metrics two across, chart and activity stack, table rows stack with nothing dropped. *Tablet:* metrics two across, chart full width, activity under it. *Desktop:* four metrics in a row, chart two thirds with activity beside it, full table. The bell opens a side panel, Create opens a modal. A row goes straight to its record, whose breadcrumb shows where it lives.

**`[PATH-PAGE-COLLECTION]` Collection table** (2 Index, SaaS, Standard; `PATH-B`). Records people scan, filter and act on. *Phone:* stacked rows with name, status and one line; New record floats and opens full screen. *Tablet:* full table, rows open the detail page. *Desktop:* checkboxes and a preview panel on the right (`--panel-push-default`). Three ways in: a few fields is a modal, an edit that needs the list is a right panel, anything long or linkable is a page. The apply button in Filters shows the result count.

**`[PATH-PAGE-RECORD]` Record detail** (3 Detail, SaaS, Standard; `PATH-E`). One customer, job or service, with status and actions. *Phone:* back link, primary action under the title, the rest in More, tabs scroll sideways, properties fold into one row. *Tablet:* properties above the content, facts two across. *Desktop:* up to three actions in the header, a properties panel on the right (`--panel-push-default`), facts three across. Edit one small, safe field in place; use edit mode when several change together. Cancel with changes asks first.

**`[PATH-PAGE-SETTINGS]` Settings** (4 Utility, Standard; `PATH-A`). *Phone:* the section list first, then one section with a Settings link back, one column, Cancel and Save in a sticky bar at the right. *Tablet:* tabs, or a section picker; two fields per row only when the form's own container fits. *Desktop:* a pinned list (`--region-subnav`) when there's room, otherwise the picker, content capped at `--measure-settings` (about 640px), Save at the end of the form.

**`[PATH-PAGE-TEAM]` Members** (4 Utility, SaaS, Standard; `PATH-B-SIMPLE`, `PATH-D`). Inside settings, with the same section navigation. *Phone:* each person is a stacked row that opens the edit screen, Invite on top. *Tablet:* role is a dropdown in the row. *Desktop:* Role, Joined and Status columns, grouped Active and Invited. Invite is a modal. Editing is a right panel (`--panel-overlay-md`), and Remove confirms from there; Cancel returns to the panel.

**`[PATH-PAGE-INVOICES]` Invoices** (4 Utility, SaaS, Standard; `PATH-B-SIMPLE`). Find one, download it, or see what's owed. Summary cards above the table (two across on phone and tablet, four on desktop), payment method below. *Phone:* rows stack, Download moves into the row menu. *Desktop:* a PDF button per row and Download all. A row opens a read-only preview in a modal.

**`[PATH-PAGE-DATAGRID]` Data grid** (2 Index, SaaS, Dense; `PATH-B-COMPLEX`). For people who live in it all day. Every column stays at every width and the grid scrolls sideways with the checkbox and name pinned. View tabs above the toolbar. *Phone:* selecting shows a bar with one Actions button. *Desktop:* Columns, row height, Export, and a bulk bar above the header. Rows open a page, not a panel. Delete names the count.

**`[PATH-PAGE-SPLIT]` List with detail** (3 Detail, SaaS, Dense). Inbox, tickets, tasks. *Phone, and up to 800px:* the list only; a row opens its own screen with a back arrow, and the list keeps its place. Compose floats. *From 800px:* list and detail about half each, checkboxes and extra text go away. *Desktop:* one third list, two thirds detail, with tabs. The selected row stays highlighted and the pane updates in place.

**`[PATH-PAGE-REPORT]` Report** (3 Detail, SaaS, Dense). A date range, a chart and rows with totals. Range and grouping on the left above the chart. *Phone:* controls become a date chip and an Options button; the table scrolls inside its card with the first column pinned. *Desktop:* a bold totals row and Export in the header. Numbers align right.

**`[PATH-PAGE-ONBOARDING]` Onboarding** (4 Utility, Spacious; `PATH-C-SIMPLE`). Two to five steps with a stepper, one question group each, only the logo and "Save and exit" in the header. *Phone:* markers without labels plus "Step 2 of 3: Goals", Back and Next in a sticky bar, Skip as a link above. *Tablet and desktop:* labeled markers, a centered column (`--measure-onboarding`, about 560px), Back far left, Skip then Next far right, choice cards two across on desktop. Back keeps what was typed. It ends on a short done screen, then the product.

### Site templates

Site shell: a top bar, no side navigation. All route to `PATH-G` and are Spacious unless noted. Grid counts read phone/tablet/desktop.

**`[PATH-PAGE-MARKETING-HOME]` Marketing home** (0 Entry). Explain the product and get a signup. *Phone:* one column, full-width buttons, logos three across, recommended plan first, footer in two columns. *Tablet:* the product shot under the hero text, features two across, three plans side by side. *Desktop:* a two-column hero, features three across, split sections with image beside text, a five-column footer. The hero heading is the largest type anywhere.

**`[PATH-PAGE-PRICING]` Pricing** (1 Hub, Standard; `PATH-F`). Plans 1/2/4 across, recommended first on a phone and outlined heavier on desktop. The comparison table shows one plan at a time on a phone, picked with buttons above it, and every plan from tablet up. A closing band repeats the actions.

**`[PATH-PAGE-FEATURE]` Feature page** (1 Hub). One part of the product, each section ending in a quiet link. Everything stacks on phone, screenshot first; rows alternate image and text on desktop. Integration logos 4/6/8 across. Use PATH M for the media.

**`[PATH-PAGE-BROWSE]` Browse grid** (2 Index, consumer, Standard; no `PATH-G`). Products to narrow and pick. Cards 2/3/4 across. Filters are a full-screen Drawer on phone, a right drawer on tablet, and a sidebar (`--region-filters`) on desktop. The apply button shows the result count. Search has its own row on a phone.

**`[PATH-PAGE-PRODUCT]` Product detail** (3 Detail, consumer, Standard; no `PATH-G`). *Phone:* gallery swipes with dots, details in accordions, price and Add to bag in a sticky bar. *Tablet:* gallery beside the buy box, details in tabs. *Desktop:* thumbnails down the left, a buy box of about 380px (`--region-buy-box`).

**`[PATH-PAGE-CUSTOMERS]` Customer stories** (2 Index). Industry chips on the left, Filter and Sort right. Stories 1/2/3 across, quotes 1/2/2. Hero numbers sit under the heading, beside it on desktop.

**`[PATH-PAGE-CASE-STUDY]` Case study** (3 Detail). Problem, fix, result, numbers first. Stats 1/3/3 across. Company facts are a two by two block on a phone and a left column on desktop, with the story at `--measure-article` (about 680px).

**`[PATH-PAGE-BLOG-INDEX]` Blog index** (2 Index). A featured post, a New list (beside it on desktop), then posts 1/2/3 across and a newsletter signup.

**`[PATH-PAGE-ARTICLE]` Blog post** (3 Detail). The widest margins and most line space, at `--measure-article`. The contents list is one row at the top on a phone and a right column on desktop, with share icons on the left. Ends with related posts.

**`[PATH-PAGE-CONTACT]` Contact sales** (4 Utility, Standard; also `PATH-C-SIMPLE`). A short form and no competing links. Phone: heading, form, then reasons to trust you. From tablet: text on the left, form on the right.

## Motion: When State Changes Should Move

This section decides *whether and what* moves. `vois-components` (Motion) says how each move works, how to draw it, and how to prototype it in Figma. Values: fast 150ms, base 250ms, slow 400ms, easing `cubic-bezier(.165, .84, .44, 1)`.

**The one rule: never change something statically if the user needs to understand what changed.** An element that exists before and after **travels**; it doesn't vanish and reappear. An element that changes meaning **morphs**; the parts that stay the same stay. If neither applies, use a short crossfade or nothing. If you can't say what the user learns from a move, leave it out.

**Decision test.** Stop at the first yes.

1. The whole page changes: only the content area moves, the direction comes from where the destination sits, and a slow page fades (`DS-MOTION-008` to `DS-MOTION-012`). If an element is on both pages, go on to step 2 for it.
2. The same element is in the next state, even with a new position, size or state: **shared element**.
3. A button runs an action and shows its result: **status button**. If its screen closes as it commits: **collapse to a spinner**.
4. A label or title changes in a way that raises the stakes or changes the step: **label morph**.
5. An icon changes its action in place (menu to close, close to back): **icon morph**.
6. A number changes: live data **rolls its digits**, a typed amount uses **typed input**.
7. The user moves sideways between peers (tabs, segments, steps): **directional slide**.
8. A short sequence of steps rises from the bottom over the current screen: **tray**. It grows out of the button or floating action button that opened it when that button is on screen, and expands to a full page when a step needs the room.
9. One small panel opens from a control: **grow from the trigger**.
10. The user sorts, groups, filters or drags a list: **reorder**.
11. The user changes a chart's range, filter or series: **chart range change**.
12. A control becomes available, a placeholder gets its value, a progress step advances: **small state change**.
13. None of these: a fast crossfade, or nothing.

**When not to.**

| Move | Leave it out when |
|---|---|
| Shared element | It's different content with the same shape |
| Status button | The action has no visible result |
| Collapse to a spinner | The surface stays, or the spinner has nowhere to go |
| Label morph | Few letters match ("Continue" to "Pay $42" crossfades), it changes more than once a second, or it's in a dense table |
| Icon morph | The two icons are unrelated shapes |
| Rolling digits | It updates more than twice a second: show the final value |
| Directional slide | The move came from a keyboard |
| Tray | The content is long, needs its own address, or people will stay |
| Grow from the trigger | The content is long or has several steps |
| Reorder | The change came from live data, not the user |
| Chart range change | A refetch or live update, which doesn't move at all |

**Examples.** "Save" to "Saved": only the "d" arrives. "Review order" to "Submit order": " order" stays, the first word changes. An avatar in a row travels into the profile header. A wallet card travels to the top while the others dim. Approving a payment: a tray explains why, then the same sheet grows to show the amount and fee.

**How much.** Delight shrinks as frequency grows. Daily detail: under 300ms, nothing that annoys on the tenth use. Weekly moment: the entrance may use slow. Rare occasion, such as a finished setup: may run longer, plays once, can be skipped. Polish has to be even, so use the lightest move that fits, not none. No delight holds up the task, and none appears in an error (`DS-MOTION-007`).

**The MOTION dial** (1 to 10) caps this. Use the level the brief or the workspace sets. Otherwise go by the product: 7 for a consumer app, 4 for a marketplace or B2B software, 2 for an internal tool or an API platform. If you can't tell which it is, use 4. At 1 to 3 only crossfades and instant swaps are allowed, so the weekly and rare moments above don't play.

**Always.**
- **Reduced motion:** what would have moved crossfades in place over 150ms. It never cuts, and never loses information. A tray changes height at once and crossfades its content. Only what follows a finger or a key swaps at once.
- The final state reads correctly from a still frame. Screen readers hear it once.
- Input is never blocked. An interruption goes to the newest state from where the motion was.
- A morphing button keeps focus. A tray moves focus to the new step, and back to the button that opened it on close.
- Nothing that makes people wait is longer than slow. Nothing flashes. A keyboard action doesn't slide.

**Avoid.** A copy that fades in while the original fades out. A header or card that jumps. Motion that delays a payment, delete or submit (a check may hold for 500ms at most). Out, then in. Letters animating on every label. Bounce on destructive or money actions. Different timing for similar moves. New words only so a morph looks better: Righter approves label pairs. A new sheet for each step. Blur on the thing that travels.

**Test.** Remove the motion. If people still know what changed, where it went and what comes next, it was decoration: cut it or make it lighter. If not, name its job: orientation, continuity, confirmation or cause.

## Checklist

- [ ] Container type picked from the tree, or composed from two, and the reason stated
- [ ] Whole page: template picked and drawn at phone, tablet and desktop
- [ ] Density tier picked on purpose
- [ ] What each role sees, what's disabled and why, personal data masked
- [ ] Empty, loading, error and long-content states drawn
- [ ] Phone behavior set: bottom sheet or full screen, tabs, where buttons go
- [ ] For each state change: the decision test run, a reduced-motion version, and the remove-the-motion test
- [ ] Copy written with Righter or the fallback

## Relationship to Other Skills

- **`vois-components`** is next: which component, and how it moves (Dialog or Drawer, Toast or Banner, Select or Combobox).
- **`vois-tokens`** after that: spacing, type, color, motion values, accessibility. Inside a container: 24px from heading to body, 40px from body to the main action, 20px between buttons.
- **`righter`** writes every word.
- **`vois-dataviz`**, in the full repo, picks chart forms, colors and data states. Decide the page here first.
