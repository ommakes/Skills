# shortform

A Claude skill that applies the `longform` persona and voice at
microblogging scale — Threads posts and threads, single-claim opinions,
experiment verdicts, teardowns, and question posts — so posts don't read
like generic AI output or compressed essays.

---

## What it does

The post-scale sibling of `longform`, built on the same two fused
frameworks, re-sized for feed conditions:

- **Nancy Duarte's storytelling structure, compressed** — the reader is
  still the hero, but "what is" and "what could be" sit in adjacent lines
  and spark in one breath. The ending hands over one quotable line instead
  of painting a transformed world.

- **Wes Kao's operator-voice frameworks, tightened** — BLUF becomes the
  hook (line one is the whole audition), minimum viable backstory becomes
  zero backstory, framework names must carry unassisted, and the Most
  Obvious Objection gets invited and answered in the replies instead of
  pre-answered in the piece.

A third file, `references/rhetoric-and-rhythm.md`, tightens longform's
restraint rule to its limit: one rhetorical device per post, maximum,
placed on the hook or the closing line — most posts get none. It also maps
sound choice (plosives for verdicts, liquids for the diagnostic line) onto
the two lines that travel: the hook and the closer.

New devices that only exist at this scale: `one-claim`, `zero-backstory`,
`thread-architecture`, `quotable-line` (the ending does exactly one job),
`reply-surface` (replies finish what the post starts), and
`profile-signal` (written for the non-follower: a stranger should know
whose post this is and why to follow).

---

## How it composes with the other writing skills

| Layer | Skill | Owns |
|---|---|---|
| Pipeline | `social-content-pipeline` | Capture, backlog, pillars, cadence, approval, publishing, measurement |
| Post craft | **shortform** | Hook, claim, contrast, framework naming, line rhythm, thread architecture |
| Long-form argument | `longform` | Essays, newsletters, GTM narrative |
| Sentence mechanics | `righter` | Active voice, weakeners, em dashes |

Escalation rule: if a draft needs backstory to land or a framework needs a
paragraph to explain, it isn't a post — it's a thread (each beat stands
alone) or a longform piece (beats only work together).

---

## How to use it

1. Ask to draft, tighten, or review a post, thread, or hook — or turn a
   backlog idea into a post.
2. The skill reads `references/persona.md`, `references/voice.md`, and
   `references/rhetoric-and-rhythm.md` before writing or reviewing.
3. A review walks the draft against `voice.md`'s 10-item self-check and
   flags gaps by citing the relevant `id` (`bluf`, `one-claim`,
   `contrast-sparkline`, `framework-naming`, `moo`, `quotable-line`,
   `profile-signal`, `rhetoric-restraint`, `line-rhythm`).
4. A fresh draft is delivered directly — no device narration unless asked.

Device ids are shared with `longform` where the device is the same, so
reviews can cite across both skills.

---

## Files

- `SKILL.md` — entry point: workflow, output formats, composition,
  escalation rule.
- `references/persona.md` — the operator persona under feed conditions;
  the scrolling non-follower as reader.
- `references/voice.md` — structural devices at post scale and line
  rhythm rules.
- `references/rhetoric-and-rhythm.md` — one-device-per-post restraint,
  device placement on hook/closing beats, sound choice.
- `CHANGELOG.md` — version history.
