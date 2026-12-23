---
name: vois-components
description: Picks the right UI component for a job, and gives the motion specs for how components change state. Use after vois-patterns sets the structure and before vois-tokens applies values. Use when choosing between similar components (Dialog or Drawer, Toast or Banner, Select or Combobox, a chart or a table), or when a button, sheet, tray, card or label should move between two states.
version: 1.74.0
---

# Vois Component Selection Skill

> Figma edition of vois-components 1.74.0. Full version: https://github.com/ommakes/Skills/blob/main/vois-components/SKILL.md. The full version adds keyboard and state behavior cards for each component, and code helpers for the motion.

This skill answers **"which component for this job"**, and how it moves between states. It does not decide the page structure (that is `vois-patterns`) or the values (that is `vois-tokens`). If those skills aren't installed, a rule id such as `DS-A11Y-020` or `PATH-D-4` tells you only where the full rule lives.

## Before You Pick a Component

1. Name the **job** as a verb and an object: "confirm a destructive action", "show transient feedback".
2. **Look at what exists first.** Search the file and its libraries for the component, under its own name and any local name (`Banner` for Alert, `DataTable` for Table). Use it as it is, then wrap or combine it, then propose adding a missing feature to it. Don't draw or detach a copy. Build a new one only when none fits, and say which you checked and why each did not fit (`DS-COMPONENT-008`).
3. Find the job in Quick Reference. If it is unclear, read the job below.
4. If no job matches, say so and use the closest one.

The names are standard shadcn/ui names. Vois builds most of them for code at `https://registry.voisdesign.com`. Pick a component by its job, not by how the request says it looks ("a red × in the corner", "a pill with a circle"), then style it.

## Quick Reference

| Job | Use | Not |
|---|---|---|
| Confirm a destructive action | AlertDialog | Dialog, Toast |
| Transient feedback, no action needed | Toast | Alert |
| Message the person must act on | Alert (stays) | Toast |
| Edit exactly one field on a row or item | Popover | Sheet, Dialog |
| Short self-contained task, 1 to 4 fields | Dialog | Drawer, Sheet |
| Several fields, tied to a list item | Sheet | Dialog, Popover |
| A short sequence of steps over the current screen | Tray | A new Drawer per step |
| Floating action button that opens quick actions | Tray that grows out of the button | A menu beside it, a full page |
| One element in two states (row to header, button to panel) | SharedElement | Two copies that crossfade |
| A pile of cards, such as a wallet | CardStack | A list, when people don't compare |
| Group interactive content | Card | A plain box around everything |
| Equal cards, tiles or logos | PageGrid with a column cap | A fixed 3 columns, Table |
| Switch between major content areas | Tabs | Segmented control |
| Filter a list, 2 to 4 options | Segmented control | Tabs |
| Short list of choices | Select | Combobox |
| Long list or search | Combobox | Select |
| Pick any of a few short labels | ToggleChip | Checkbox list |
| Options that each need a line of explanation | ChoiceList (rows), ChoiceCard (tiles) | RadioGroup, Select |
| Search and run actions | Command | Select, Combobox |
| One color from a fixed set | SwatchPicker | Select with dots, a hex input |
| A minimum and a maximum | RangeSlider | Two inputs |
| Any color, for something the person makes | ColorField, ColorPicker | A picker for the product's own surfaces |
| Tune one number in a pane | SliderField | A Slider with a label row and an input |
| Type or step a number | NumberField, VectorField for two to four axes | A plain input |
| One-time code | InputOTP | Input |
| A money amount that is the screen's job | AmountField | An Input with big type |
| A calendar date | DateInput (typed, with a calendar) | Calendar only |
| Icon, prefix, unit or button inside a field | InputGroup | An icon placed over an Input |
| Setting applied at once | Switch | Checkbox |
| Choice or consent in a form | Checkbox | Switch |
| Short label for a control | Tooltip | Popover |
| Rich content on click | Popover | Tooltip |
| Page or content loading | Skeleton in the real layout | Spinner |
| Action in progress | Spinner in the trigger | Skeleton |
| Long, measurable work | Progress | Spinner |
| Nothing created yet | EmptyState with an action | Blank space |
| Filters found nothing | Inline message and Clear filters | EmptyState |
| Actions on a row | DropdownMenu | ContextMenu, Command |
| Icon-only action | IconButton with a name | A bare icon |
| A few actions as one control | ButtonGroup | Loose Buttons, Segmented control |
| 2 to 5 ordered steps in a page container | Stepper | Tabs, Progress |
| 6 or more steps, or full-page steps | Wizard | Stepper |
| 3 or more levels deep, counting Home | Breadcrumb | Back link |
| 2 levels deep | Back link | Breadcrumb |
| Simple collection | List | Table |
| Comparable attributes, under 100 rows | Table | DataTable |
| 100 or more rows, sorting, bulk actions | DataTable | Table |
| Open a record from a table row | Sheet, or a full page if it is big | Dialog |
| One headline number | Stat tile in a Card | A one-bar chart |
| One live number people watch | NumberRoll | Animating the whole number |
| Trend, comparison, share | Chart (`vois-dataviz`) | A table of raw rows |
| Status or category label | Badge | Button, colored text |
| A person's picture | Avatar | A round image |
| Set your own picture or a logo | AvatarUpload | A round box and a + badge |
| Persistent app navigation | Sidebar | Drawer |
| Tools for the selected item | Sheet, or Panel if always visible | Sidebar |
| Properties applied as you edit | Inspector in a Panel | A form with Save |
| Two panes with a draggable divider | Resizable | Panel, Tabs |
| A site's top links and panels of links | NavigationMenu | Menubar, Tabs |
| File, Edit, View menus | Menubar | NavigationMenu |
| One block of detail most people skip | Collapsible | Accordion |
| Slides one at a time | Carousel | Tabs, Stepper |
| Content taller than a fixed region | ScrollArea | A hidden browser scrollbar |

## Job Details

### Feedback & Confirmation

**Confirm a destructive or consequential action** `JOB-CONFIRM-DESTRUCTIVE`
- Can be undone and affects only this person (archive, move) → Toast with Undo, open for at least 5 seconds
- Cannot be undone, affects only this person (delete, disconnect) → AlertDialog
- Affects other people (revoke access, cancel something shared) → AlertDialog, then notify them
- Has effects outside the product (publish, send, charge) → AlertDialog that states the consequence

AlertDialog, not Dialog, because screen readers announce it with more urgency. Focus starts on Cancel, never on the destructive button (`DS-A11Y-020`), so a reflex Enter can't delete anything.

**Give feedback after an action, or show a message that stays** `JOB-TRANSIENT-FEEDBACK`
- Saved, copied, sent → Toast
- The person must act before going on → Alert, inline, until dismissed
- An error on one field → helper text under it, with the field in its error state
- Several errors in one section, or an error about the section → Alert at the top of the section, plus helper text under each field
- An outage or maintenance → a slim banner above the header, pinned, with one short sentence and an action if there is a next step. It cannot be dismissed until it is resolved
- News or a promotion for every visitor → the same banner with a dismiss control and one action

A toast can vanish before it is read, and it is far from the field it talks about. Never use it for anything that needs an action.

**Show that something is loading** `JOB-LOADING-STATE`
- Content that fills a known layout → Skeleton with the exact size of the real content, so nothing jumps when it arrives. Skeleton only what waits, and keep real headers
- A short action → Spinner in the trigger. The button locks at once and keeps its width. The spinner shows only after 400ms and then stays at least 500ms, so a quick action never flashes. Hide the label and icon while it shows
- Long work you can measure → Progress with a percentage or a step count. With no real percentage, use a Spinner
- A table → first load: skeleton rows under the real headers. Filter, sort or page change: keep the old rows with a small Spinner

**Handle empty content** `JOB-EMPTY-CONTENT`
- Nothing created yet, and they can create it here → EmptyState with the primary action. If they can't create it here → EmptyState with an explanation only
- Filters or search removed everything → inline message with Clear filters
- Not set up or unlocked yet → EmptyState that says what this section will do
- Zero is normal and good (no open issues) → say so plainly, no action
- Their role can't see the rows → EmptyState that says access is the reason and who can grant it
- A plan limit hides rows → Alert above the table with the upgrade action

### Overlays & Containers

**Contain a focused interaction** `JOB-OVERLAY-INTERACTION`
- Exactly one field or value, tied to the row or item that opened it → Popover at the trigger
- Short and self-contained, 1 to 4 fields or one decision → Dialog. Destructive → AlertDialog
- Several fields, or tied to a list item, with the page still useful behind it → Sheet from the right. If people must keep working in the page (compare, copy, pick rows), use it as a peek with no scrim (`PATH-D-4`)
- Needs full attention → Drawer (full height; from the bottom on a phone)
- A record opened from a table row: 8 or fewer fields and no related records → Sheet. Tabs, a timeline, related records or a long form → full page, reached from Open in the Sheet
- A quick pick, number or confirmation on a phone → Drawer as a bottom sheet
- Filters or sort on a phone → a full-screen Drawer, because filters take text. A Sheet would cover the list anyway
- A short sequence of steps over the current screen, one job per step → **Tray**: one sheet that stays open while its steps swap. Let it grow out of the button that opens it. If that button's action is also the step's main action with the same label, carry the button into the tray's footer. Let a step that needs the whole screen expand the tray to fill it. See Tray below
- A floating action button that opens a few actions or a quick task → a Tray that grows out of the button, not a menu beside it and not a full page
- The same element in two states or views (a row into a detail header, a button into a panel) → **SharedElement**. If the two only share a shape, crossfade
- A pile of cards where a press brings one to the front → **CardStack**. A list, when people compare or scan many

*At a glance:* Popover = one field. Dialog = self-contained. Sheet = several fields, in context. Drawer = a task on a phone. Tray = a short sequence of steps. Sheet and Drawer are overlay panels, full screen below 768px (`DS-PANEL-002`).

**Contain a unit of content** `JOB-CONTAIN-CONTENT`
- An item people act on → Card. If the whole card is the target, one link or button covers it
- A named section of a page → a heading and spacing, not a Card. Cards around everything flatten the page
- A tool pane or persistent side section → Panel
- Taller or wider than a fixed region inside the page → ScrollArea with a scrollbar that meets 3:1, always visible where it is the only sign of more. Not for the page itself, and never nested in the same direction
- One block of detail most people skip → Collapsible. Several blocks → Accordion. Detail that floats → Popover
- Slides one at a time → Carousel with Previous and Next, arrow keys and swipe
- Groups that must read as separate → Separator, sparingly. Often spacing is enough

**Host secondary content or navigation** `JOB-SECONDARY-CONTENT`
- App navigation → Sidebar on desktop, a rail on tablet, bottom links on a phone (`PATH-PAGE-NAV`). Every rail icon keeps an accessible name and a tooltip
- Tools for a selected item, opened on purpose → Sheet. Always visible when something is selected → Panel, which pushes the page aside when it fits and floats when it doesn't (`DS-PANEL-003`). For properties, fill it with an Inspector: collapsible sections of label and control rows, each edit applied at once
- A temporary task (phone menu, filters) → Drawer
- Two parts whose sizes people drag → Resizable (`DS-SPLIT` rules). If nobody drags, use a Panel
- A site's top navigation → NavigationMenu. Its items change the page; commands belong in a Menubar

### Navigation & Switching

**Switch views or filter to a subset** `JOB-SWITCH-VIEWS`
- Distinct content areas → Tabs. A settings page with 4 or more sections uses a section list instead
- Filter to one of 2 to 4 categories → Segmented control, or pill Tabs
- 5 or more options, or options that change → Select or Combobox. Never tabs that scroll
- Several labels at once → Checkbox group or Badge filters

A Segmented control narrows a view and always has one choice. A ButtonGroup holds actions and keeps nothing chosen.

**Show position and the way back** `JOB-NAVIGATION-POSITION`
- 3 or more levels, counting Home (Home > Invoices > Invoice) → Breadcrumb, every item a link
- 2 levels (Home > Settings) → a Back link with the parent's name, or just "Back" when the parent is Home
- Top level → the navigation itself

A back link always goes to the parent, whatever the browser history says.

### Selection & Input

**Choose from a known list** `JOB-CHOOSE-FROM-LIST`
- Under 8 options, one choice → Select
- 8 or more, or the exact name may be unknown → Combobox
- Search across types, or run actions → Command
- 2 options → radio buttons or a Segmented control. Options that need explaining → ChoiceList (rows) or ChoiceCard (tiles, such as a plan or a delivery speed)
- Any number of short one or two word labels (topics, interests) → ToggleChip: pills in a wrapping row, with a check as well as a fill when selected. Over 6, add Select all and Clear. State any limit first
- A color from a fixed set → SwatchPicker: every swatch at once, an optional None, and the color's name in the trigger
- A minimum and maximum (price, age) → RangeSlider: one track, two thumbs, the chosen values beside it. A single value → Slider

**Tune a value by hand** `JOB-TUNE-VALUE`
- One number with two clear ends → SliderField in a pane: label, scale and a typed value in one row. In a form or a settings page → Slider, with its label above. Named steps → StepSlider
- One number people type or nudge, or with no useful ends → NumberField, with minus and plus buttons. In a dense pane, no buttons and a short mark to drag
- A minimum and a maximum → RangeSliderField in a pane, RangeSlider in a form or a filter
- Two to four numbers for one property (a scale, a padding) → VectorField, with a link that keeps the proportion
- Two values felt together → XYPad. Show both values as text when the numbers matter
- An angle that goes round → AngleField: degrees and a dial. A tilt with two ends → SliderField
- One of nine points on a box → AnchorPicker
- Any color, for something the person makes → ColorField or ColorPicker. From a set → SwatchPicker. The product's own surfaces take a token
- A gradient the person makes → GradientEditor
- Several of these for one selected object → an Inspector in a Panel, all rows compact, with Undo and a way back to the defaults

Every one of these needs a name, a focus ring, a disabled state, a value people can read and a way to set it from the keyboard. A handle has 3:1 contrast against its track in light and dark. Motion comes from tokens, so there is no curve or spring editor.

**Accept text** `JOB-ACCEPT-TEXT`
- One line → Input. 36px on web, 48 on native, 32 only inline in a table. With an icon, prefix, clear or show-password button → InputGroup. For an email, phone, web address, ZIP code or name, set the matching keyboard and autofill
- A one-time code → InputOTP, one cell per character, one field. Paste fills every cell. A wrong code shakes once and the error stays
- Several lines → Textarea that starts at the expected number of lines and grows. 4 or more lines → grow with a maximum, then scroll
- Formatting matters → a rich text editor, only then
- A date → DateInput: a field that takes a typed date, plus a calendar button. A date far in the past, such as a birth date, is typed only, and stays out of URLs and analytics
- A money amount as the main job (send, pay, top up) → AmountField: a large centered figure, with the limit in a helper line under it. In a longer form, an Input with a currency prefix

**Capture yes or no** `JOB-BINARY-PREFERENCE`
- Applies at once → Switch
- Part of a form → Checkbox, for one of a group or for a single consent
- Two options that exclude each other → radio buttons, or ChoiceList and ChoiceCard with descriptions

A Switch inside a form with a Save button sends a mixed signal.

### Display & Identity

**Label something** `JOB-LABEL-CONTENT`
- Status or category, read only → Badge
- A tag or a filter people can remove → Badge with a dismiss control, not a Button

**Show a person or group** `JOB-REPRESENT-USER`
- One person → Avatar with a photo, or initials
- They set or change their own picture, or a logo → AvatarUpload. The picture is the button: 48px by default, 64 or 88. A circle for a person, a rounded square for a logo. Empty shows a plus at the bottom right, filled shows an edit mark that opens Upload and Remove. Removing offers Undo
- Several people where the count matters → AvatarGroup with "+4"
- Online or away → Avatar with a presence mark

**Show structured data** `JOB-DISPLAY-DATA`
- Simple items → List
- Comparable attributes, under 100 rows → Table. 100 or more, sorting, bulk actions → DataTable with pages of 25, 50 or 100. Virtualize only for thousands of rows
- Editing in a table: one low-risk value in the cell, several fields in a Sheet, the same change on many rows in a bulk action bar
- Cards in a grid → PageGrid, whose column count comes from the item width and a cap
- One number that updates while people watch → NumberRoll. Other numbers → plain text

Pages, not infinite scroll: people keep their place, and the total and links to a row stay stable.

**Visualize data** `JOB-VISUALIZE-DATA`
- One value → a stat tile in a Card: value, change against a named period, optional sparkline
- Trend, comparison, share, distribution, flow → a chart. `vois-dataviz` picks the form
- Exact lookup → Table, with inline sparklines for trend
- A dashboard → one Card per widget with a title, scope and footer link. One filter row above the cards. Tabs for secondary views. Skeleton, empty and error states inside each card

### Contextual Info & Actions

**Explain without clutter** `JOB-CONTEXTUAL-INFO`
- A short label, 25 words or fewer → Tooltip, on hover and focus. Nothing interactive inside
- Rich content on click → Popover
- A preview of a linked thing on hover → HoverCard. Touch never shows it, so everything in it is also on the page it leads to

**Trigger an action** `JOB-TRIGGER-ACTION`
- Has a label → Button. 36px on web, 48 on native. Opens related choices → Button with a DropdownMenu
- A few related actions as one control (formatting, a split button) → ButtonGroup with joined edges
- Icon only → IconButton, named for the action ("Add to favorites", not "Heart"). No background by default, Soft when it must read as a button at rest. Sizes 28, 36 and 48, one step up on touch, and a circular 56. On and off → Toggle
- A filter or tag the person can remove → Badge with dismiss
- **Does a labeled button need an icon?** Default: no. Take the first that fits. It opens a menu or leaves the page → a trailing icon (chevron, external arrow). Its symbol is on this list → a leading icon: plus, download, upload, share, trash, copy, edit, search, filter. Otherwise none. One icon per button. In a group, every button has an icon or none does
- The action needs more input first → end the label with an ellipsis ("Rename…"). A Delete that goes to a confirmation doesn't need one
- The label changes in place and keeps part of its text (Save to Saved) → TextMorph in the Button
- The icon's action changes in place (close to back) → IconMorph, and change the button's name with it
- The button commits and its surface closes next (Confirm in a payment) → collapse the button to a spinner that travels to where the result appears. If the surface stays, use the status button

**Offer several actions** `JOB-EXPOSE-ACTIONS`
- On one item → DropdownMenu. Right-click → ContextMenu, only as an extra
- On the page → DropdownMenu from a trigger button
- Found by typing → Command
- A desktop-style tool with File, Edit, View → Menubar

Two visible actions is the target and three is the most. The rest go in the menu.

### Forms & Process

**Guide through steps** `JOB-MULTISTEP-GUIDE`
- 2 to 5 required steps, each fitting a page container → Stepper
- 6 or more, or a step that needs its own full page → Wizard
- Phases people check back on → Progress, read only
- Any order → a checklist

**Stepper spec.** Marker (32px circle with the number, a check when complete), a one or two word label, and a 2px connector that fills when the step before it is complete. An optional line of description on the current step only. States: upcoming (neutral border, muted label), current (filled with `--base-positive`), complete (filled, check), error (alert icon, negative color). Each carries more than color. Back and Next move between steps; the indicator does not. A completed step is clickable only if nothing typed is lost. Each step validates before the next opens, and Back keeps what was typed. Focus moves to the new step's heading. The last button finishes the flow (Create, Verify). A closing "Done" step is optional and counts toward the 5. On a phone keep the markers and show "Step 2 of 3: Team". It is not a quantity control.

**Collect data** `JOB-DATA-ENTRY`
- One submit → Form. Grouped sections → fieldsets inside one Form. One field alone → a Field with its own state

### Surveys & Questionnaires

One question per screen, answered on a phone. The structure is `PATH-H` in `vois-patterns`.

**Choose from options** `JOB-ANSWER-CHOICE-QUESTION`
- One answer: up to 7 → whole-row radio cards. 8 to 12 → rows in a scrolling list. More → a searchable list that announces its result count
- Several: up to 12 → whole-row checkbox cards, with the limits stated first. At the maximum, disable the rest and say why. More → a searchable checkbox list
- A free answer → "Other" last, opening a short field in place

Never a Select, never auto-advance, and never drop an earlier pick.

**Rate or rank** `JOB-ANSWER-SCALE-OR-RANK`
- One statement: 5 points → a row of 48px points, all labeled, vertical if a point would fall under 44px. 7 points → full-width rows. 0 to 10 → a slider with words at both ends
- Several statements → an accordion, one at a time, at most 5 per group. No grid below 1024px
- Order: up to 6 → drag to rank all. 7 to 12 → rank the top 3. More → ask for a top 3 pick. Always include up and down buttons

**Show how others answered** `JOB-SHOW-POLL-RESULTS`
- A right answer exists → a check icon with "Correct answer", and "Your answer" on their pick
- No right answer → mark their pick and stress the most chosen
- Under 10 votes → no percents or counts, because they can point at one person. Several answers allowed → each row is its own share, and one line says rows add up to more than 100%
- Scales and rankings → a distribution chart

Show results only after the answer, and keep the option order.

---

## Motion: How Components Move

`vois-patterns` has the test for whether something should move. This section says how. The values are the `vois-tokens` motion tokens: **fast** 150ms, **base** 250ms, **slow** 400ms, easing `cubic-bezier(.165, .84, .44, 1)`, short distance 12px.

### Pick the move

| What happens | Move | Time | Under reduced motion |
|---|---|---|---|
| A label changes and keeps some letters | Label morph | base | Crossfade the whole label |
| The next step in a sheet | Tray step swap | base | Height changes at once, content crossfades |
| Next tab, segment or step | Directional slide, 12px | fast for tabs, base for a stepper | Crossfade |
| A sheet opens from a button | Tray grows out of the button | base | Fade in place, the button stays |
| A sheet opens from a floating action button | The same: the circle becomes the sheet | base | Fade in place, the button stays |
| The step's main button is the button they pressed | The button travels into the tray's footer | base | The button stays, the tray fades in |
| A sheet needs the whole screen | Tray expands to a full page | slow | Resizes at once, content crossfades |
| The same element in the next state | Shared element | slow if large, base if small | Crossfade in place |
| A card opens from a pile | Card stack | slow | Crossfade in place |
| A button shows its own result | Status button | base | States crossfade |
| A button commits and its screen closes | Collapse to a spinner, then travel | fast, then base | Crossfade in place, fade in at the destination |
| An icon's action changes | Icon morph | fast | Crossfade |
| A live number changes | Rolling digits | fast | Crossfade the changed digits |
| A number is typed | The new digit rises in | fast | Crossfade the digit |
| A single small panel opens from a control | Grow from the trigger | base | Fade in place |
| A list is sorted, grouped or filtered | Items travel | base | Crossfade to the new order |
| A chart changes range | The line morphs | fast | Crossfade the plot |

### Rules for every move

- One duration token per move. Old and new overlap, never out and then in (`DS-MOTION-003`).
- Something that exists before and after is **one element**. Never show two copies of it in one frame.
- The newest state wins. A tap during a move is honored at once, and the move continues from where it is (`DS-MOTION-006`). People can always type, tap and leave.
- Move position, scale and opacity. Never grow from zero: start at 0.9 or more. No bounce.
- The final frame says everything without the motion.
- Reduced motion never cuts. What would have moved crossfades in place over 150ms (`DS-ANIMATION-004`). Only what follows a finger or a key swaps at once.
- A change made with the keyboard swaps at once, with no slide or resize (`DS-ANIMATION-003`).

### Persistent elements: position, size and state

**Shared element** (a row's avatar into a profile header, a card into a detail, a button into a panel).
- One element with one identity in both states. It travels from its old box to its new one, and position, size and corner radius change together. Text and icons inside keep their shape. Content that differs crossfades inside the moving box.
- Slow for cards, sheets and headers. Base for small things such as an avatar or a spinner.
- **What surrounds it:** everything it leaves behind dims, and may blur up to 4px. The traveller is never blurred (`DS-MOTION-005`). The new page's content fades in under it as it settles.
- **Going deeper:** the element that persists can scale back to 0.9 or more and fade behind the new step. Never scale a whole page.
- **Back carries it home** along the same path. If its old place is gone, crossfade.
- One traveller at a time, or two that are a pair, such as an amount and its unit.
- If the target isn't there, or the two only share a shape, crossfade. Move focus to the new state's heading.

**Card stack** (a wallet). Each card behind shows a strip at least 44px tall, so it can be pressed. Pressing one brings it to the front while the cards between step back one place, over base. Pressing the front card opens it into the detail header as one element, and the others dim and drop back 4%. Back, Escape or a press on the header closes it. Removing a card asks in an AlertDialog, then folds the card away where it is, and focus goes to the new front card. Buttons in the detail, such as Send, open a tray that grows out of them.

**Status button** (Book now, a spinner, a check). Three states crossfade in the same spot and the button keeps its size. On success the fill blends to the success color as the check fades in, scaling from 0.9. The check holds at most 500ms, then the next screen comes. A failure returns to the label at once, with no success color. The button is never disabled while it works, because that loses focus: it ignores presses. Its accessible name follows the state (Book now, Booking…, Booked).

**Collapse to a spinner** (Confirm in a payment, when the surface is about to close). In one fast move the button eases to its disabled look and narrows to a circle holding a spinner. When the surface closes, the spinner travels to where the result will show, such as the Activity tab, over base. The person never waits for that second move. A failure returns the button at once. If the surface stays, or the spinner has nowhere to go, use the status button.

### Step-to-step changes

**Label morph** (Review order to Submit order, Save to Saved). Letters in both texts stay and slide to their new places. Letters that leave fade out and rise 12px. New ones fade in from 12px below. It is all one base move. An icon that joins scales in from 0.9 and the text makes room.
- **Crossfade the whole label instead** when fewer than half of the shorter text's letters stay, when no two stay side by side, when either text is over 48 characters, or for a title over about six words. "Continue" to "Pay $42" crossfades.
- A number in the label rolls only the digit that changed ("Add 1 wallet" to "Add 2 wallets").
- Righter approves the pair of labels. Never change words only so the morph looks better.

**Directional slide.** A later peer enters from the end side, an earlier one from the start, 12px and a fade, never the full width. Busy tab bars take fast or less. A stepper takes base. Right-to-left flips it. A segmented control's pill slides to its new segment over fast.

**Icon morph.** Only for a declared pair, such as menu to close or close to back: one icon turns from 90 degrees to rest. Any other pair crossfades.

**Numbers.** Live data rolls only the digits that changed. If it updates more than twice a second, show the value with no roll. In a typed amount, each new digit rises in from below and a deleted one drops out. Separators glide, the figure stays centered and shrinks to fit the field. Screen readers hear the final value once. A drag on a chart moves the digits with the finger.

**Chart range.** The line morphs between real points, the range pill slides, the header digits roll and the axis labels fade. A background refresh does none of this.

**Small changes.** A control that becomes available eases its tint over fast. A progress segment slides its fill. A placeholder crossfades to its value, with the space kept first. A toast drops in and leaves by itself.

### Tray

One sheet at the bottom of the screen that walks through a few steps, one job at a time, over the screen people came from. That screen stays visible, which is its reason to exist. One step is a Drawer. Long content, its own URL, or a place people stay needs a full page.

**Anatomy.** A header with one icon button and the title. The button is Close on the first step and Back on later ones, and it turns between the two. Then the step's content. Then a footer with stacked actions, the primary on top.

**Step to step**
1. The sheet stays; only the step inside it changes (`DS-MOTION-004`).
2. The bottom edge stays put. The top edge moves to fit the new step.
3. The old step fades out as the new one fades in, in the same base move. The title morphs.
4. Two steps in a row differ visibly in height, so the change reads. If they don't, change the content, not the motion.
5. One piece of content, or one primary action, per step. Never open a second sheet or dialog from a step: add a step.
6. A tray opened inside a dark flow is dark.

**A sheet that grows out of its button.** When a button on screen opens the tray, start the sheet as that button: its box, its corners, its fill. It grows to the tray's own box in one base move, and its top corners settle at the rounded role. The button's own label or icon is gone as the move starts, and the step's content fades in over the second half, so there is one surface in every frame. The button is hidden while the tray is open. Closing any way shrinks the tray back into the button, which then shows again and takes focus.

**A tray out of a floating action button** is the same move, and the usual case: the circle becomes the sheet. Use either only when the button is on screen, inside the area the tray will cover, and stays where it is. Otherwise the backdrop dims and the tray rises from the bottom edge over base.

**The button that carries over.** If the step's main action is the one the person just pressed, with the same label, that button travels from the screen into the tray's footer and takes its size there. The tray's top edge rises from the button's row, and the header, content and second action fade in around it over the second half. Closing carries it back. If the tray's button does something else, don't carry it: label it for what it does.

**Sheet to full page.** When a step needs the whole screen, the same tray expands: its top edge rises to the top of the screen, the top corners flatten, the drag handle goes and the step content crossfades, over slow. Art that persists, such as a header illustration, stays one element. Back reverses it.

**Closing.** A close control, a tap on the backdrop, and Escape. A swipe is only an extra. Focus moves to the new step's title after each swap ends, and back to the trigger at the end.

### Other moves

- **Grow from the trigger** (one small panel, such as "Remove seat?"): it scales from 0.9 with a fade, from the point where the control sits, and has a clear way out.
- **Reorder and regroup:** items travel to their new places, new group headers fade in, and items that leave fade out. No stagger. Several selected rows gather into one stack under the pointer when dragged and fan out on drop. Live data that changes the order by itself does not animate.

### Showing these in a Figma prototype

- Make one frame, or one component variant, per state, and connect them with **Smart animate**. It matches layers by name and by place in the layer tree. Give the persistent element the same name and the same parent in both frames, and keep one layer with that name in each. Duplicating the frame is the easiest way. A layer that doesn't match dissolves, which is the crossfade you want for everything else.
- Set the duration (150, 250 or 400ms) and a **Custom bezier** of 0.165, 0.84, 0.44, 1.
- A button that grows into a tray: name the button's background and the sheet's background the same. In the first frame that layer has the button's box, corners and fill, and in the second the tray's.
- Opening an overlay can't Smart animate from the screen. Draw the tray inside the screen's own frames. Swapping one overlay for another with matching layers does work.
- Smart animate doesn't support shadows, so check a moving card's shadow by eye.
- Add a reduced-motion version of the flow with Dissolve at 150ms.

## Lookalikes: Don't Hand-Build These

A screen can follow every rule and still hold a drawing of a component. Use the real one.

| If you are about to make | Use |
|---|---|
| A plain box or raw button with its own focus ring, as a text link, an icon in a field or a tooltip trigger `[LOOKALIKE-001]` | Button (link style for text), IconButton, or a button in an InputGroup |
| A spinning loader icon `[LOOKALIKE-002]` | Spinner, or the Button's loading state |
| Buttons acting as radio options `[LOOKALIKE-003]` | RadioGroup, or a Segmented control |
| Numbered circles joined by lines `[LOOKALIKE-004]` | Stepper |
| A clickable box or text `[LOOKALIKE-005]` | Button for an action, a link for navigation |
| A dimmed backdrop with a centered box `[LOOKALIKE-006]` | Dialog, AlertDialog or Sheet |
| A message on a timer `[LOOKALIKE-007]` | Toast |
| "x" or "×" typed as a close control `[LOOKALIKE-008]` | The close that comes with the Dialog or Sheet, or an IconButton |
| A browser confirm or alert `[LOOKALIKE-009]` | AlertDialog or Toast |
| A box with a thick colored left border, an icon and text `[LOOKALIKE-010]` | Alert with `info`, `positive`, `negative` or `notice` |
| A browser title as a tooltip `[LOOKALIKE-011]` | Tooltip |
| A circle with a photo or initials `[LOOKALIKE-012]` | Avatar |
| Raw green or red for a status `[LOOKALIKE-013]` | The status tokens: a dot reads the token, a label is a Badge, a message is an Alert |
| A rounded pill with small text as a tag or label `[LOOKALIKE-014]` | Badge |

## What You Must Supply

The component gives the role and the keys. You give the rest. Note these in the handoff.

| Component | You supply |
|---|---|
| Tooltip | A trigger that takes focus. Nothing essential only in the tooltip. Not on a disabled control (`DS-A11Y-029`) |
| Select, Combobox, Command | A name from the visible label, not the chosen value (`DS-A11Y-030`) |
| Input, Textarea | Helper and error text tied to the field (`DS-A11Y-031`) |
| Tabs | A text name per tab, and per tab list if there are several (`DS-A11Y-032`) |
| Table | A name, and real header cells (`DS-A11Y-033`) |
| Toast | A polite announcement. Never the only copy of a result (`DS-A11Y-034`) |
| Switch, Checkbox, Radio | A visible label. A switch label names the setting, not the state (`DS-A11Y-035`) |
| Menu, Popover | Escape closes it and focus returns (`DS-A11Y-036`) |
| Spinner, Skeleton | A text name such as "Loading orders" (`DS-A11Y-037`) |
| IconButton, Dialog, Tray | A name for the action, and a title for the dialog (`DS-A11Y-007`, `DS-A11Y-019`) |

## Relationship to Other Skills

- **`vois-patterns` first**, for the structure, and for whether something should move.
- **`vois-tokens` after**, for spacing, color, motion values and accessibility.
- **`vois-dataviz`** picks chart forms and **`vois-fields`** has rules per field type, both in the full repo.
- **`righter`** writes every label, message and button.
