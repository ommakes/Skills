# Dates and date ranges

Read this before you build a field that takes a date or a range of dates. It covers which row to use, what the field accepts, how it reads what was typed, and how a range picker behaves. How a date looks once it is chosen (month as a word, the year, time zones, relative labels) is in `vois-tokens/references/dates.md`, rules `DS-DATE-001` to `DS-DATE-013`. The Calendar grid itself has a behavior card in `vois-components` (`BHV-CALENDAR-001` to `-022`): this file says what to build on top of it. Every hint, error and preset label goes through `righter`.

Every rule has a tag such as `[FIELD-DATE-KIND]`, the same as its `id` in `data/fields-rules.json`.

## Which row `[FIELD-DATE-KIND]`

Pick the row by how the person knows the date, not by what the box looks like.

| The person knows it as | Examples | Row |
|---|---|---|
| A fixed date they read off something | Birth date, license expiry, date of loss, policy start on a document | `date` |
| A day counted from today | Due date, follow-up, delivery day, a meeting day | `date-relative` |
| Two days, a start and an end | A report period, a trip, a filter on a table | `date-range` |

The `date` row keeps the number keyboard and a format example, because the person types digits they can see. The other two take words ("next fri"), so they use the text keyboard. A field can offer a calendar as well, from a button next to it, but typing always works: never make the calendar the only way in.

## Typed input

### Words and shorthand `[FIELD-DATE-PHRASES]`

A `date-relative` or `date-range` field accepts what people say:

- Day words: `today`, `tomorrow`, `yesterday`.
- Weekdays, short or long, alone or with `this`, `next` or `last`: `fri`, `next friday`.
- Offsets: `in 3 days`, `2 weeks ago`, `+10d`.
- Month and day in either order, with or without a year: `mar 4`, `4 march`, `march 4 2027`.
- Ends of periods: `end of month`, `end of quarter`, `next month`.
- Ranges (in a range field): `last 7 days`, `this month`, `mar 4 to mar 9`, `q2`.
- Numeric and ISO dates, read as `[FIELD-DATE-AMBIGUOUS]` says.

No input mask, no forced separators, no letters blocked. Never answer something a person would understand with "Invalid date". If the field cannot read it, say what it can read, with one example, through `righter`.

### Which way a bare word points `[FIELD-DATE-LEAN]`

Each field leans forward or back, set by what it is for:

- **Forward** (the default): due dates, scheduling, reminders, delivery.
- **Back**: filters on past data, activity logs, a date of loss, a birth date.

The lean decides a word that could point either way. Forward: `fri` is the next Friday after today. Back: it is the most recent Friday. `this fri` is the Friday of this week, or the next one if this week's has passed (forward) or not yet come (back). `next fri` is the Friday of next week, and `last fri` the Friday of last week, whatever the lean. Weeks start on the locale's first day. Today is the user's today (`DS-DATE-005`).

A two-digit year follows the lean too: the nearest year with those last two digits in the field's direction. In a birth date field, `85` is 1985; in a renewal field, `28` is 2028.

### Numeric dates that read two ways `[FIELD-DATE-AMBIGUOUS]`

Read a numeric date in the locale's order first. If only one reading is a real day (`03/25` can only be March 25), use it. If both are real (`03/04`), use the locale's reading and say so in the parsed value next to the field, naming the other one: "Wed, Mar 4, 2026 (not Apr 3)". The person sees the choice and can fix it before it matters. This is the check `date` already warns about: a real day may still be the wrong day.

### Say the date back `[FIELD-DATE-ECHO]`

Next to the field, show what it read, in words, with the weekday: "Fri, Mar 6". Tie that text to the field with `aria-describedby`, so a screen reader hears it with the field. Update it as the person types, as help, never as an error. When the value is committed (Enter or leaving the field), announce it once through a polite live region, not on every keystroke.

Where the box shows what the person typed ("next fri"), keep it as typed while the field has focus, and show the resolved date in the box on blur, so they can see the date that was saved.

The format example sits in hint text under the label too, never only in the placeholder (`DS-DATE-013`, which a detector checks).

### When to show help and when to show an error `[FIELD-DATE-TIMING]`

This is `[FIELD-TIMING-TYPING]` and `[FIELD-TIMING-BLUR]` applied to dates:

- While typing, finish half-typed words in the parsed value ("next fr" is already Friday). If what is typed so far cannot be read yet, keep showing the last date it could read, dimmed, so the line does not flicker.
- Show a hint only once typing pauses, never one per keystroke.
- Show an error only on blur or submit, and only for text that still cannot be read, or a date outside the allowed range. Say the range in the error ("Pick a date from Mar 1 to Jun 30"), through `righter`.
- A weekday that does not match the date ("Fri Mar 4" when Mar 4 is a Wednesday) keeps the date and flags the weekday in the parsed value. The number is more likely right than the word.

### Keys in the text field `[FIELD-DATE-KEYS]`

The field is a real labeled `<input type="text">`. Enter commits. Escape puts back the last committed value. Arrow Up and Down step the date by a day, and by a week with Shift, but only while the field holds a date it can read, so the keys keep their normal job in an empty or unreadable field.

### What is stored

A `date` and a `date-relative` value store `YYYY-MM-DD`, whatever was typed (`DS-DATE-007`). A `date-range` stores two of them, start and end, both included. Store the words the person typed only if the product needs them again; the date is the value.

## Range picker

### A steady size `[FIELD-RANGE-STEADY]`

The calendar never changes height. Every month shows six week rows, even when it needs five (the Calendar card's `BHV-CALENDAR-014` supports this). On a wide screen show two months side by side; on a narrow one, one month, or a drawer. When two months show, days from the month before or after are left blank, so no day appears twice.

### Preview while picking `[FIELD-RANGE-PREVIEW]`

The first pick sets one end. Until the second pick, a lighter band runs from that end to the day under the pointer or the keyboard focus, so the person sees the range before choosing it (the Calendar card's `BHV-CALENDAR-006`: you build this). The second pick commits the range. If the second day is before the first, swap them. Escape drops the half-picked range and puts back the range that was there before (`BHV-CALENDAR-004`). Dragging across days previews the same way, and the band stays put while the pointer crosses the gap between two days.

### Say what was picked `[FIELD-RANGE-SUMMARY]`

Under or beside the calendar, a summary says the range in words and its length, counting both ends: "Mar 4–10, 2026 · 7 days" (`DS-DATE-003`). Add the zone when the range is made of times, not days (`DS-DATE-006`). The summary is the announcement: say it once through a polite live region when a range is committed, never as the band moves.

### Presets that fit the job `[FIELD-RANGE-PRESETS]`

Presets are a shortcut, not the only way. Which ones depends on the job:

- **Looking at data** (a report, a filter on past activity): Today, Yesterday, Last 7 days, Last 30 days, This month, Last month, This quarter, This year. Each one ends today or earlier, and none reaches into the future.
- **Planning** (scheduling, booking): Tomorrow, Next week, In 2 weeks, Next month. Each one starts today or later.

Presets are toggle buttons in a labeled group. The preset that matches the current range shows as pressed (`aria-pressed="true"`), also when the person typed or picked that range by hand. Choosing a preset moves the calendar only if the range's end is out of view. Labels go through `righter`.

### Limits stay visible `[FIELD-RANGE-LIMITS]`

Days before the earliest allowed date or after the latest stay in the grid, disabled. Never remove them or skip their weeks: the grid would no longer line up with a wall calendar. A disabled day cannot be focused (`BHV-CALENDAR-012`), so say the limit in text near the calendar, not only through the disabled days (`BHV-CALENDAR-021`). The text field takes the same limits and says them in its error.

### Keyboard and screen readers `[FIELD-RANGE-GRID]`

The Calendar card covers the grid: one tab stop, arrows by day and week, Page Up and Down by month, Home and End by week, each day named by its full date (`BHV-CALENDAR-001` to `-003`, `-016`). On top of it:

- When the month changes from the keyboard, focus stays on the same day number, or the last day of a shorter month.
- The band preview follows keyboard focus as it follows the pointer.
- The presets come before the grid in tab order, the text field before both.
- Only the committed range is announced (`[FIELD-RANGE-SUMMARY]`).

### Motion `[FIELD-RANGE-MOTION]`

Pressing the previous or next month button slides the grid along its axis; a jump of more than one month, or to a preset far away, fades instead, because a slide would claim the months are next to each other. A month change from the keyboard (Page Up, Page Down, or an arrow that crosses the edge of the month) swaps the grid at once, because a keyboard move never slides (`DS-ANIMATION-003`). Use the motion tokens (`DS-MOTION-001`). Under reduced motion, every month change is the crossfade in `DS-ANIMATION-004`, and the values, the summary and the announcement still update.

## Never

- Block letters in a `date-relative` or `date-range` field, or use a mask.
- Say "Invalid date" for something a person would understand.
- Show an error while the person is still typing.
- Put the format example only in the placeholder.
- Let the calendar change height from month to month.
- Remove the days outside the allowed range.
- Announce every day the band passes over.
- Offer a data preset that ends in the future.

## Confidence

All rules here are `proposed`, as in the rest of this skill. Test them on real screens, with a screen reader, in a locale that puts the day first, and on the days the clocks change.
