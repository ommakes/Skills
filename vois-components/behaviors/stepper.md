<!-- GENERATED from behaviors/stepper.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Stepper behavior

Show where someone is in a required flow of 2 to 5 steps, above the step's form. Back and Next move between steps; the indicator does not.

**Use something else when:**

- Progress: The flow has no named steps, or more than 5.
- Tabs: The sections can be done in any order.
- Pagination: The pages are results, not steps of one task.

**Basis:** Vois, checked 2026-12-21. Stepper is outside the Notion UI SDK inventory. Behaviors come from the stepper reference and the DS rules, checked against the Vois source on the checked date. Not run in a browser or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Stepper | yes | A nav holding an ordered list. aria-label is required and names the flow. |
| StepperItem | yes | One step: step (its number from 1), status (upcoming, current, complete or error), label and an optional description. |
| Marker | yes | Built in. The number, a check or an alert mark in a 32 circle. |
| Connector | yes | Built in. The line to the next step. |
| Summary line | no | Built in. Below the sm breakpoint, one line reads "Step 2 of 3: Team". |

## Interaction

- **BHV-STEPPER-001** `native` The indicator is not in the tab order. Back and Next buttons in the form move between steps.
- **BHV-STEPPER-002** `native` A complete step can be a button that goes back to it, when going back loses nothing typed.
- **BHV-STEPPER-003** `supply` Each step checks its fields before Next opens the next step. The stepper only shows the status you pass. Run the check on Next and pass status="error" to a step the user left with errors.
- **BHV-STEPPER-004** `supply` Back keeps what the user typed. Keep each step's values in state above the steps.

## Focus

- **BHV-STEPPER-005** `supply` On a step change, focus moves to the new step's heading. Give the heading tabIndex={-1} and focus it after the step changes.
- **BHV-STEPPER-006** `native` A clickable step shows a 2px focus ring. (DS-A11Y-002)

## State

- **BHV-STEPPER-007** `native` Every status shows more than color: a number, a check, or an alert mark. (DS-COLOR-003, DS-A11Y-017)
- **BHV-STEPPER-008** `native` The line after a complete step is filled.
- **BHV-STEPPER-009** `native` Below the sm breakpoint the labels hide and one line shows the current step's number and label. (DS-RESPONSIVE-007)
- **BHV-STEPPER-010** `native` A description shows only under the current step.
- **BHV-STEPPER-011** `native` Status color changes fade over --motion-duration-fast, also under reduced motion. Nothing moves. (DS-ANIMATION-004)

## Accessibility

- **BHV-STEPPER-012** `native` The stepper is a nav named for the flow, holding an ordered list, so the count is read. (DS-A11Y-011)
- **BHV-STEPPER-013** `native` The current step is announced as current.
- **BHV-STEPPER-014** `native` Each step reads its number, label and status, such as "Step 2, Team, Completed".
- **BHV-STEPPER-015** `native` On small screens the labels are still read.

## Common mistakes

- **BHV-STEPPER-016** `supply` Do not number steps from 0 or skip numbers. The last step is found by its number, so the last connector would be wrong. step must run 1, 2, 3 in order, and every StepperItem must be a direct child of Stepper.
- **BHV-STEPPER-017** `supply` Do not make upcoming steps clickable. People would skip checks.
- **BHV-STEPPER-018** `supply` Do not use a stepper for more than 5 steps.
