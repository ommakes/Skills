# Changelog

## 1.2.0 — 2026-12-12

Checks the platform rules against current Threads and LinkedIn guidance.

- New `references/threads.md`: Threads gets its own channel file. Covers
  the 500-character limit, text attachments (up to 10,000 characters, as
  an alternative to a thread), one topic tag per post (`topic-tag`), links
  (Threads doesn't rank link posts lower), and replies.
- `tone-rules`: no hashtags by default, now with two exceptions: one
  Threads topic tag and opt-in LinkedIn hashtags.
- LinkedIn: "link in the comments" removed. Outside data (Richard van der
  Blom, July 2026) shows LinkedIn now hides link comments from most
  viewers. Default is no link; when the link is the point, it goes in the
  post. Flagged as outside data, not LinkedIn's word.
- Mechanics pass length check mentions Threads text attachments.
- Evals: updated two cases for the new rules and added
  `threads-one-topic-tag`.

## 1.1.0 — 2026-12-12

Brings the skill up to the bar of the other skills in this repo.

- Added to `skills.json` (the manifest check failed without it) and to the
  root README with LinkedIn named.
- Description now covers LinkedIn posts and X; `longform`'s description
  no longer claims short LinkedIn posts, so the two don't compete.
- `social-content-pipeline` is now an optional "your pipeline, if you have
  one" layer. That skill isn't in this repo, and this one works without it.
- Written for any writer: new `source-files` setup (use your own persona
  and voice files, a five-question setup, or the default). Personal stats,
  pronouns and names removed from the persona, voice and LinkedIn files.
- New `mechanics` pass: Righter's weakener categories and no em dashes;
  reading level skipped; length checked against the channel limit. Added
  to both workflows and as a Mechanics line in the review format.
- Review format now covers all 10 self-check items (added
  `zero-backstory` and `moo`).
- Fixed contradictions: hashtags are off by default everywhere, with one
  opt-in for LinkedIn; `rhetoric-restraint` now matches its own table
  (framework names don't count, threads get two devices); the workflow
  names every reference file.
- New `references/examples.md`: before and after for opinion, experiment
  verdict, teardown, question post, and thread.
- LinkedIn worked example no longer invents a job claim; the situation line
  is a named blank.
- New `evals/cases.json`: 10 known-answer review cases.
- Em dashes removed from example lines and reference prose.

## 1.0.0 — 2026-12-12

Initial version. Post-scale adaptation of `longform` (v1.2.0), written
against one writer's Threads baseline: most views from non-followers, flat
followers, almost no link clicks, experiments with verdicts and sharp
opinions as the formats that worked, cryptic one-liners and jokes with no
point as the ones that didn't.

- Persona carried over; reader redefined as the scrolling non-follower.
- Devices re-sized: `bluf` as hook, `minimum-viable-backstory` tightened
  to `zero-backstory`, `contrast-sparkline` compressed to adjacent lines,
  `moo` invited and answered in replies, `sales-then-logistics` inverted
  for experiment posts, `signposting` threads-only,
  `paragraph-rhythm` becomes `line-rhythm`.
- New post-scale devices: `one-claim`, `thread-architecture`,
  `quotable-line`, `reply-surface`, `profile-signal`.
- Rhetoric restraint tightened from 3–4 devices per piece to one per post.
- Composition: `social-content-pipeline` owns the system, shortform owns
  the words, `longform` is the escalation path, `righter` owns mechanics.
