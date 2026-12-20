# Dates and Times `[DS-DATE-001]` to `[DS-DATE-013]`

How a date or time reads on screen, which day "today" is, how dates are stored and added up, and how relative labels like "3h ago" behave. How a person types or picks a date is in `vois-fields/references/dates.md`. Any words around a date (a hint, an error, a preset label, "Updated") go through `righter`.

Format with `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat` in the user's locale. Do not build a date string by hand from `getMonth()` and `getDate()`: the order, the month names and the separators all change by locale.

## Display

### Month as a word `[DS-DATE-001]`

On screen, write the month as a word: `Mar 4, 2026`, or `4 Mar 2026` where the locale puts the day first. A numeric date such as `03/04/2026` reads as March 4 in one country and April 3 in the next, and the reader cannot tell which you meant.

Numeric dates in the ISO form (`2026-03-04`) are for data: a stored value, an API, a file name (`customers-2026-10-06.csv`), a `datetime` attribute. The text people read is a word date, and the machine value goes in `<time datetime>` `[DS-A11Y-014]`.

```tsx
const fmt = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", year: "numeric" });
<time dateTime="2026-03-04">{fmt.format(new Date(2026, 2, 4))}</time>
```

Use the short month (`Mar`) in dense UI and tables, the long one (`March`) in sentences and headings. Add the weekday when the reader plans around it (`Wed, Mar 4`).

### The year only when it is not this year `[DS-DATE-002]`

Leave the year out when the date is in the current year, counted in the user's zone `[DS-DATE-005]`. Show it for any other year, past or future. `Mar 4` this year, `Mar 4, 2025` last year.

Two cases keep the year anyway:

- **A column or list of dates.** If any date in it needs the year, every date in it shows the year, so the column keeps one format `[DS-DATE-012]`.
- **A record people come back to much later**, such as a signed contract, an invoice or a policy term. The page will outlive the year it was written in.

### Ranges `[DS-DATE-003]`

Say each shared part once and join the two ends with an en dash (`–`):

| Range | Shown |
|---|---|
| Same month | `Mar 4–9` |
| Two months, same year | `Mar 28 – Apr 3` |
| Two years | `Dec 28, 2026 – Jan 3, 2027` |
| Times on one day | `Mar 4, 9:00 – 10:30 AM` |

`Intl.DateTimeFormat.prototype.formatRange` does this for every locale, so use it rather than joining two formatted dates. The year rule above applies to the range as a whole: a range inside this year shows no year, and a range that crosses into another year names both years.

Say how long a range is where the reader needs it ("7 days"). Count both ends: Mar 4–10 is 7 days.

### All-day values never show a time `[DS-DATE-004]`

A plain calendar day (a due date, a birthday, a holiday, an all-day event) has no time. Never show `12:00 AM` or `00:00` for it, and never show it shifted to another day because a time zone was applied to it. If a value can be either, store which it is and format each kind its own way.

## Time zones

### Today is the user's today `[DS-DATE-005]`

"Today", "tomorrow", "yesterday", the today marker on a calendar, "this week" and the edges of a range like "Last 7 days" are all counted in the user's time zone: their setting in the product if they have one, else the device's zone.

Never take today from `toISOString()`. It returns the date in UTC, which for much of the world is already tomorrow in the evening or still yesterday in the morning. The same goes for `toJSON()`. Ask for the parts in the user's zone instead:

```ts
// Today as YYYY-MM-DD in the user's zone. en-CA formats as YYYY-MM-DD.
const today = new Intl.DateTimeFormat("en-CA", { timeZone: userZone }).format(new Date());
```

### Show the zone on times other people read `[DS-DATE-006]`

A time that someone in another place may read (a meeting, a deadline, a shared schedule, a log line, a recurring event) shows its zone. Use a name people know where the locale has one (`ET`, `London`) and add the offset where the reader may not know it (`UTC−5`, with a real minus sign). A time only the user sees, in their own zone, needs no zone.

If the reader can switch zones, keep the same instant and change how it reads. When the switch moves a time onto another calendar day, mark it (`+1 day`, `−1 day`) next to the time so the change is not missed.

## Storage

### Plain dates stay plain `[DS-DATE-007]`

Store a calendar day as the text `YYYY-MM-DD` and keep it as text until it is shown. Do not turn it into a midnight instant, and never hand a date-only string to `new Date()` or `Date.parse()`. The spec reads `"2026-03-04"` as midnight UTC, so anyone west of UTC sees March 3. The same holds for `"2026-03"`.

When a component needs a `Date`, such as the Calendar (its behavior card, `BHV-CALENDAR-015`), build it from the parts in local time and turn it back into text at the edge of the form:

```ts
const [y, m, d] = "2026-03-04".split("-").map(Number);
const day = new Date(y, m - 1, d); // March 4, local midnight
const text = [day.getFullYear(), String(day.getMonth() + 1).padStart(2, "0"), String(day.getDate()).padStart(2, "0")].join("-");
```

An all-day range is stored with both ends included. If an API wants the day after the end (an exclusive end), add the day only in the code that talks to that API.

### Instants are stored in UTC `[DS-DATE-008]`

A moment in time (a meeting start, a payment, a log line) is stored as UTC, as an ISO string with `Z` or an epoch number, and shown in a zone chosen on purpose: the user's, the event's or the viewer's. Store the event's zone next to it when the event belongs to a place, such as a meeting in an office or an appointment at a clinic, because a recurring event keeps its wall time when the clocks change and its UTC time moves.

## Date math by the calendar `[DS-DATE-009]`

- **Days:** add days to the calendar date, not 86,400,000 milliseconds. On the day the clocks change, a day is 23 or 25 hours long, so adding a fixed number of milliseconds lands an hour off and can change the date. `date.setDate(date.getDate() + 7)` is right; `new Date(date.getTime() + 7 * 86400000)` is not.
- **Months:** adding a month keeps the day where it can and stops at the end of a shorter month. Jan 31 plus one month is Feb 28, or Feb 29 in a leap year. `date.setMonth(date.getMonth() + 1)` gives March 3 instead. Clamp it:

```ts
function addMonths(date: Date, n: number) {
  const out = new Date(date.getFullYear(), date.getMonth() + n, 1, date.getHours(), date.getMinutes());
  const last = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(date.getDate(), last));
  return out;
}
```

- **A wall time that does not exist**, such as 2:30 AM on the night the clocks go forward, moves forward to the first time that does.
- **A timed range whose end is before its start** (10 PM to 2 AM) ends on the next day.

A date library with time zone support (Temporal where it is available, or the project's existing library) handles all four. Use what the project already has before adding one.

## Relative time

### Thresholds, then the real date `[DS-DATE-010]`

Use a relative label ("5 min ago", "in 3 days") for things where how recent matters more than the exact time: activity, comments, a sync status. Pick the unit by size:

| How long | Shown |
|---|---|
| Under a minute | `now` |
| Under an hour | minutes (`12 min ago`) |
| Under a day, on the same calendar day | hours (`3h ago`) |
| Another calendar day, under a week | days in calendar terms (`yesterday`, `in 3 days`) |
| A week or more | the absolute date, by `[DS-DATE-001]` and `[DS-DATE-002]` |

Once a value is an hour or more away and on another calendar day in the user's zone, it switches to calendar words, even under 24 hours: something from 11 PM last night is "yesterday" at 1 AM, not "2h ago" pretending to be today. A feed may switch to the absolute date sooner; pick one cut-off per product and keep it.

Every relative label sits in a `<time datetime>` with the full value, and the absolute date, time and zone are one step away: in the record's detail view, or in a Tooltip on hover and focus. A Tooltip never holds the only copy, because it does not open on touch (`DS-A11Y-029`): where there is no detail view, a tap on the label opens it in a Popover. Do not use a `title` attribute for this (`LOOKALIKE-011`).

### One shared clock `[DS-DATE-011]`

All relative labels on a page update from one timer. Set it for the next moment any label would change (the next minute while something says `12 min ago`, the next hour after that), not on a fixed interval per label. Pause it while the page is hidden and update every label at once when the page shows again.

A label that updates by itself does not animate and is not announced: no motion on the change and no live region on the label. A screen reader user who wants the time reads it.

Under reduced motion, any date value that changes because the user acted (a zone switch, a new range) follows `[DS-ANIMATION-004]`: it crossfades in place over `--motion-duration-fast`, or changes at once if it updates faster than the fade.

## Tables `[DS-DATE-012]`

One date format per column. Every cell in a date column uses the same pattern and the same length, in tabular numerals `[DS-TYPOGRAPHY-003]`, so the dates line up and scan. If any row needs the year, every row shows it `[DS-DATE-002]`. Do not mix relative and absolute labels in one column: use relative labels only in a column where every value is recent, such as "Last active" on a live list, and otherwise the absolute date. Sorting a date column sorts by the stored value, never by the shown text.

## Typed date fields show an example `[DS-DATE-013]`

A date field people type into shows an example of the format in visible hint text under the label, tied to the field with `aria-describedby`. In the Vois Field, a `FieldDescription` and a control inside `FieldControl` are tied for you. A placeholder alone is not enough: it disappears as soon as the person types, it is often low contrast, and some screen readers skip it. The rest of the field's behavior (phrases, the parsed value said back, when to show an error) is in `vois-fields/references/dates.md`.

## Never

- Show `03/04/2026` or any numeric month and day in text people read.
- Show a time on an all-day value.
- Take today from `toISOString()` or `toJSON()`.
- Pass a `YYYY-MM-DD` string to `new Date()` or `Date.parse()`.
- Add days as 86,400,000 milliseconds, or months with `setMonth(getMonth() + n)` without clamping.
- Give each relative label its own timer, or animate a label that ticks.
- Mix date formats in one table column.

## Checks

Four of these rules have detectors in `scripts/registry.mjs` (`references/hooks.md` lists what each one sees and misses): `DS-DATE-005` (today from `toISOString()` or `toJSON()`), `DS-DATE-007` (a date-only string passed to `new Date()` or `Date.parse()`), `DS-DATE-009` (a day added as milliseconds next to a time, outside a lifetime such as a token's expiry, and `setMonth(getMonth() + n)`) and `DS-DATE-013` (a date format written only in a placeholder). They are regex checks: a pass is not proof, and a date passed in a variable is not seen. Test the rest by hand: a user in a zone far from UTC, the days the clocks change, Jan 31 plus a month, a range across New Year, and a relative label left open past a boundary.
