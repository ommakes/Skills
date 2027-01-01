# Motion: When State Changes Should Move

> Opened this file on its own? Read `vois-patterns/SKILL.md` first. It has the build route: this file covers structure only, and `vois-components` comes next.

Every new screen, form, dialog or flow opens this file. A small change gets a short check from the lookup (`vois-components/scripts/query.mjs`), which sends you here when something changes on screen. Look for any of these:

- A button, label, or icon changes meaning after the user acts
- An element appears on two consecutive screens or states
- A number changes value, or the user types one
- A panel, sheet, or tray opens from something the user just tapped
- A list reorders, groups, or filters
- A chart changes range or filter
- A request says "smooth", "animation", "transition", "delight", or "polish"

Skip motion that does no job. If you cannot say what the user learns from it, leave it out.

This file decides what moves and why. `vois-tokens/references/animation.md` has the motion tokens for timing and easing, and the rules that check them. `vois-components/references/motion-morphs.md`, `motion-tray.md` and `motion-context.md` have the specs.

## Contents

- The one rule: travel, morph, or a short crossfade
- Decision test: 13 questions, stop at the first yes
- Morph types: when not to use each, and what differs under reduced motion
- Worked examples
- Frequency and emphasis: delight tiers and the MOTION level
- Accessibility: eight requirements for every morph
- Anti-patterns
- Remove the motion: a test for a flow you are reviewing
- Quick check

## The one rule

**Never change something statically if the user needs to understand what changed.**

| Situation | Behavior |
|---|---|
| The element exists before and after | It **travels**. It does not vanish and reappear. |
| The element changes meaning | It **morphs**. The parts that stay the same stay, and move to their new places. |
| Neither applies | A short crossfade, or nothing. Fast and static is allowed. |

## Decision test

Run these in order. Stop at the first yes.

1. Does the whole page or route change (a link, a route tab, a step to a new URL)? Follow the page transition rules in `vois-tokens/references/page-transitions.md` (`DS-MOTION-008` to `DS-MOTION-012`): only the content area moves, the direction comes from the destination, and a slow page fades. If an element also appears on both pages, go on to step 2 for it.
2. Does the same element, such as a card, an amount or an avatar, appear in the next state? Use a **shared element transfer**, with its context treatment.
3. Does a button run an action and show its result (idle, working, done)? Use a **status button**. If the committing action replaces its surface and the result lives elsewhere, use **collapse to indicator**.
4. Does a label or short title change in a way that raises the stakes or changes the step, and keep some of its letters (Save to Saved, Craft to Creative)? Use a **label morph**.
5. Does an icon change to show a new action in place (menu to close, close to back, play to pause)? Use an **icon morph**.
6. Does a number change? Live data uses the **number ticker**. A number the user types uses **typed input**.
7. Does the user move sideways between peers (tabs, segments, steppers)? Use a **directional transition**, at a speed that matches how often it happens.
8. Does a transient surface show a sequence of steps from the bottom of the screen, one job per step, over the screen the user came from? Use a **tray**.
9. Does a single, short, transient panel open from the control that triggered it? Use **grow-from-trigger**.
10. Does a list reorder, regroup, filter, or accept a drag because of the user, who needs to see where things went? Use **reorder and regroup**.
11. Does the user change a chart's range, filter or series? Use a **chart range change**. A refetch or live update is not one.
12. Does a control change availability, a placeholder resolve to a value, or a progress step advance? Use a **small state change**.
13. None of the above: a crossfade at the fast duration, or nothing.

## Morph types

| Type | Do not use when |
|---|---|
| Status button | The action has no visible result, or the library owns the loading state and you cannot render the states |
| Collapse to indicator | The surface stays, or the indicator has nowhere to go |
| Label morph | Few letters match, it changes more than once a second, or it sits in a dense table |
| Shared element | The element is different content with the same shape |
| Icon morph | The two icons are unrelated shapes |
| Number ticker | It updates more than about twice a second. Show the final value. |
| Typed input | The value is not typed (use the ticker) |
| Directional | The move came from a keyboard |
| Tray | The content is long, needs its own URL, or the user will stay |
| Grow-from-trigger | The content is long, has several steps, or needs its own URL |
| Reorder and regroup | The list is static |
| Chart range change | A refetch, a poll or a live append |
| Small state change | The change is not visible to the user |

**Under reduced motion every type does the same thing:** nothing travels, scales, rolls, slides or narrows, and the change crossfades in place (`DS-ANIMATION-004`). Three add to that. A tray resizes at once and crossfades its content. A status button still blends its fill and holds its done state. Small state changes keep the fades they already have. Each spec has the details.

## Worked examples

**Label morph: "Save" becomes "Saved".** The strings share the prefix "Save". Keep "Save" in place, animate only the added "d".

**Label morph: "Review order" becomes "Submit order".** The strings share the suffix " order". Keep " order" and animate "Review" out and "Submit" in, all in one move. The step changed, so the label shows it.

**Label morph, shared letters inside: "Craft" becomes "Creative".** C, r, a and t stay and slide to their new places while "e", "i", "v", "e" arrive and "f" leaves.

**Label morph with an icon: "Continue" becomes "Confirm".** "Con" stays and slides to make room for a scan icon that scales in. The step went from reading to committing, and the label shows it.

**Label morph with no overlap: "Continue" becomes "Pay $42".** Nothing is shared, so the label crossfades. Splitting the letters would look like noise.

**Status button: "Book now", a spinner, then a check.** The states crossfade in one spot and the button keeps its size. The check holds half a second at most, then the confirmation screen replaces the form.

**Collapse to indicator: confirming a transaction.** Confirm is the last tap and the screen is about to go. The button narrows to a circle holding a spinner, and the spinner travels to the activity tab where the pending transaction will appear.

**Number ticker: "$1,240.00" becomes "$1,310.00".** Only the digits that changed move. The "$", the comma, the point and ".00" stay put.

**Typed input: an amount field.** Each keypress adds one digit that rises in from below, and a comma glides right as more arrive. Deleting reverses it.

**Shared element: an avatar in a row opens into the profile header.** One element, one identity, travels from the row to the header. Never leave a copy fading in the header while the row copy fades out.

**Shared element with context: a wallet card opens into its detail.** The card travels to the header while the other cards dim and blur slightly. The detail rows fade in beneath it. Back carries the card home.

**Directional: Overview to Billing.** Billing is to the right, so the content slides left, and back slides right. A keyboard arrow does not slide.

**Tray: approving a swap.** Continue on the swap screen opens a tray over it that says why approval is needed. Continue again moves to a taller step with the amount and fee, and the same sheet grows to fit. One job per step. The corner icon closes on the first step and goes back on the second.

**Grow-from-trigger: a "Remove seat?" confirmation.** The panel grows out of the Remove button. It is transient, has one job, and has a clear Cancel. A settings section would be a page, not a panel.

**Regroup: grouping wallets.** The user turns groups on. Each card travels to its group, the headers fade in, and nothing teleports.

**Chart range change: 1D to 1W.** The line morphs to the new series, the selected pill slides to 1W, and the price and change figures roll, in about a tenth of a second. A refetch of the same range does none of this.

## Frequency and emphasis

Delight scales inversely with how often something happens.

- Daily actions: small, quick, quiet. The tenth use should not feel slower than the first.
- Rare, important moments, such as first setup: room for more, up to what the tier below allows.

Polish has to be even. A rarely used screen that is static beside a smooth one looks neglected. Use the lightest morph that fits, not zero.

### Delight tiers

Use the tier to decide how far to go. Every tier follows `DS-MOTION-007` (the full list is in `vois-tokens/references/animation.md`, Delight): it never gates the task or carries meaning alone, its text goes through `righter`, and humor never appears in an error. Under reduced motion, or while the page is hidden, a loop pauses. Under reduced motion a one-off effect does not play at all.

| Tier | How often the user meets it | Examples | Rules |
|---|---|---|---|
| T1 detail | Daily | Commas gliding as a number is typed, an arrow flipping as a chart is scrubbed | Duration tokens only, under 300ms. Nothing that repeats on the tenth use |
| T2 moment | Weekly or less | A selection stack dropping into a bin, a shimmer on a hidden balance, a ripple on a QR code | The entrance may use the slow token. A loop is allowed only as an ambient sign of a mode, such as a hidden balance, never as decoration |
| T3 occasion | Rare and important | Confetti on finishing a backup, a long first-run sequence | May run longer than the slow token. Plays once. Can be skipped |

The MOTION dial (1 to 10) caps all of this. `VOIS.md` or `vois-router` sets it when the project has one. Otherwise go by the product: 7 for a consumer app, 4 for a marketplace, 3 for B2B software, 2 for an internal tool or an API platform. If you can't tell which it is, use 4. At 1 to 3 only crossfades and instant swaps are allowed, so T2 and T3 do not play.

## Accessibility (required for every morph)

1. **Reduced motion.** Respect `prefers-reduced-motion`. It removes movement, never information, and never cuts: what would have moved crossfades in place over `--motion-duration-fast`. Only changes that follow a finger or a key, or update faster than the fade, swap at once. The full rule, with code, is `DS-ANIMATION-004` in `vois-tokens/references/animation.md`.
2. **No meaning in motion alone.** The final state must read correctly from a still frame.
3. **Screen readers.** Expose the final state once. Never announce intermediate frames or single letters. Hide the animated layer from assistive tech.
4. **Input is never blocked.** A user can act during any transition. An interruption resolves to the newest state and continues from where the motion was.
5. **Focus stays put.** A morphing button keeps focus. A morph never moves focus or breaks keyboard order. A tray moves focus to the new step after the swap ends, and back to the trigger when it closes.
6. **Duration ceiling.** Nothing user-blocking runs longer than the slow duration token. The slow token is for large elements only (see `DS-MOTION-002`).
7. **No flashing.** Nothing flashes more than three times a second.
8. **Keyboard moves do not slide** (`DS-ANIMATION-003`). People repeat them, and repeated animation feels slow.

## Anti-patterns

- **Duplicate during transition.** The same card fades out in one place while a copy fades in elsewhere. Users see two things.
- **Teleporting persistent elements.** A header or card that jumps to a new position with no travel loses its identity.
- **Slow confirmation.** A morph that adds delay to a payment, a delete, or a submit. The confirmation must feel immediate. The one exception is the status button's done hold, capped at 500ms.
- **Out, then in.** A label or icon that animates the old value away and only then the new one in. It doubles the time (`DS-MOTION-003`).
- **Per-letter animation on every label.** Reserve label morphs for moments that matter. Used everywhere, they become noise.
- **Bounce on serious actions.** Use no overshoot on destructive or financial confirmations.
- **Inconsistent timing.** Two similar transitions with different durations. Use the tokens.
- **Rewriting copy to fit a morph.** If the copy needs to change, route it through righter first. Never change the words only so the animation looks better.
- **A tray that remounts.** Each step opens a new sheet instead of one sheet changing `DS-MOTION-004`.
- **Blur on the traveller.** The element that moves is the one thing that stays sharp `DS-MOTION-005`.
- **Replaying a chart on refetch.** A background refresh does not move at all.

## Remove the motion

Take the animation out of a flow and look at what is lost. This is the quickest way to tell a job from decoration.

1. For each transition, remove the motion. Does the user still know what changed, where it went, and what they are about to do?
2. If yes, the motion is decoration. Cut it, or move it down a tier.
3. If no, the motion has a job. Name it: orientation, continuity, confirmation or causality.
4. On a payment, a delete or a send, a missing motion that hides what happened is a finding.

## Quick check

- [ ] The motion answers "what changed?" or "where did it go?"
- [ ] Persistent elements travel. Changing elements morph.
- [ ] Timing and easing come from tokens only
- [ ] A morph runs in one token, not two in a row
- [ ] Reduced-motion fallback defined: a crossfade in place, never a cut
- [ ] The final label is exposed once, to assistive tech
- [ ] Focus preserved, input not blocked
- [ ] Label pairs approved by righter
- [ ] Intensity matches how often the feature is used, and the tier is named
- [ ] Remove-the-motion test run on the flow
