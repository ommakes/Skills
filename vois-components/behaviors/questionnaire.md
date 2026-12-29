<!-- GENERATED from behaviors/questionnaire.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Questionnaire behavior

Ask survey, poll or quiz questions one question type at a time (choice, Likert scale, ranking, NPS, short and long text), and show poll results after the answer.

**Use something else when:**

- A form built from Field, RadioGroup and Checkbox: The questions collect account or order data, not opinions or answers to a survey.
- A research tool: The task is a card sort or grouping (the engine sends it there).

**Basis:** Vois, checked 2026-12-21. Questionnaire is outside the Notion UI SDK inventory. Behaviors come from the vois-patterns questionnaire path (PATH-H), its question schema and copy guidance, and the DS questionnaire rules, checked against the Vois source on the checked date. The parts are styled with shadcn theme classes, not Vois tokens. Not run in a browser or with a screen reader.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Question | yes | Takes one question object (vois-patterns question.schema.json) and renders the right part. |
| ChoiceGroup | no | Single or multiple choice, as 56 tall rows. |
| LikertScale and LikertBattery | no | A 5 or 7 point scale with every point labeled; a battery is several statements on one scale, one at a time. |
| TapToRank | no | Ranking by press-and-hold drag, with Up and Down buttons. |
| PollResults | no | The results after an answer: percents, the respondent's answer and the correct one. |
| FieldShell | no | The fieldset and legend with the Required or Optional word and the helper text. |
| copy | no | Every string the parts show. Pass your own to translate or reword. |

## Interaction

- **BHV-QUESTIONNAIRE-001** `native` Question renders the part that fits the question's type.
- **BHV-QUESTIONNAIRE-002** `native` In a choice question, a press anywhere on a row checks it.
- **BHV-QUESTIONNAIRE-003** `native` When the most choices are made, the other rows are blocked but stay focusable and say why.
- **BHV-QUESTIONNAIRE-004** `native` Choosing an exclusive option, such as "None of these", clears the others, and choosing another option clears it.
- **BHV-QUESTIONNAIRE-005** `native` A 5 point scale sits in a row from sm up and a 7 point scale is always a column, with every point labeled. (DS-RESPONSIVE-012)
- **BHV-QUESTIONNAIRE-006** `native` A battery opens one statement at a time. A click, Enter or Space finishes a statement, opens the next unanswered one and says so. Arrow keys change the answer and stay on the statement.
- **BHV-QUESTIONNAIRE-007** `native` A ranking item moves by press and hold, or with its Up and Down buttons. (DS-A11Y-023)
- **BHV-QUESTIONNAIRE-008** `native` A ranking counts only once the person moves an item or keeps the order.
- **BHV-QUESTIONNAIRE-009** `native` An NPS question shows no answer until the person picks one. The range rests at 5 while unanswered. A press at that spot answers 5, because a press on the current value fires no change event, so the answer comes from the pointer-up instead.
- **BHV-QUESTIONNAIRE-010** `native` A long text answer grows from its starting rows to its maximum, then scrolls inside. Browsers without field-sizing keep rows_start and let the person drag the box taller. (DS-LAYOUT-FIELD-001)
- **BHV-QUESTIONNAIRE-011** `native` A long text answer shows a character count when there is a limit.

## Keyboard

- **BHV-QUESTIONNAIRE-012** `native` In a ranking, Space picks an item up, the arrow keys move it, Space drops it and Escape puts it back, each said aloud.
- **BHV-QUESTIONNAIRE-013** `native` Choice rows and Likert points are native radios and checkboxes, with the browser's keys.

## Focus

- **BHV-QUESTIONNAIRE-014** `native` When results appear, focus moves to the results heading. (DS-A11Y-028)
- **BHV-QUESTIONNAIRE-015** `native` The focused row shows the Vois focus ring. Only the focus ring moved to Vois tokens. The rows, fields and text still use shadcn theme classes. (DS-A11Y-018)

## State

- **BHV-QUESTIONNAIRE-016** `native` Under reduced motion, ranking rows step into place instead of gliding. (DS-ANIMATION-004)
- **BHV-QUESTIONNAIRE-017** `native` Results show only after the answer is submitted, in the option order.
- **BHV-QUESTIONNAIRE-018** `native` Under the minimum number of votes, results show no percents.
- **BHV-QUESTIONNAIRE-019** `native` Result bars grow in under 300ms, and crossfade instead of growing under reduced motion. (DS-A11Y-028, DS-ANIMATION-001, DS-ANIMATION-004)

## Accessibility

- **BHV-QUESTIONNAIRE-020** `native` Each question is a fieldset whose legend is the question, so it is read with each option. (DS-A11Y-016)
- **BHV-QUESTIONNAIRE-021** `native` Each question says Required or Optional in words. (DS-A11Y-024)
- **BHV-QUESTIONNAIRE-022** `native` A required question is marked required for screen readers. ARIA gives a checkbox group, a slider and a ranked list no way to say required, so for those the word Required in the legend, which is part of the group's name, says it. (DS-A11Y-024)
- **BHV-QUESTIONNAIRE-023** `native` Helper text is read with the field. (DS-A11Y-031)
- **BHV-QUESTIONNAIRE-024** `supply` After a failed check the question shows a specific error, is marked invalid, and focus moves to the first error. The parts take no error prop. Render the error under the question, set aria-invalid and aria-describedby, and focus the first one. (DS-A11Y-024, DS-A11Y-031)
- **BHV-QUESTIONNAIRE-025** `native` The results are announced once, in a short summary. (DS-A11Y-028)
- **BHV-QUESTIONNAIRE-026** `native` The correct answer is marked with a check and the word "Correct", never color alone. (DS-A11Y-027)
- **BHV-QUESTIONNAIRE-027** `native` Option rows and result rows are at least 56 tall. (DS-RESPONSIVE-013)
- **BHV-QUESTIONNAIRE-028** `supply` Moving to the next question fades it in, moves focus to its title, and a Reduce motion control is offered. The parts render one question. The page that steps through them does this. (DS-A11Y-025, DS-A11Y-026)

## Common mistakes

- **BHV-QUESTIONNAIRE-029** `supply` Do not turn off the ranking's Up and Down buttons. They are the one-tap way to rank. (DS-A11Y-023)
- **BHV-QUESTIONNAIRE-030** `supply` Do not show results before the answer is submitted.
- **BHV-QUESTIONNAIRE-031** `supply` Do not lay a battery out as a grid of statements and points.
