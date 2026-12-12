# shortform

A Claude skill that applies the `longform` persona and voice at post
scale (Threads and X posts and threads, LinkedIn posts up to about 300
words, single-claim opinions, experiment verdicts, teardowns, and question
posts) so posts don't read like generic AI output or compressed essays.

---

## What it does

The post-scale sibling of `longform`, built on the same two fused
frameworks, re-sized for feed conditions:

- **Nancy Duarte's storytelling structure, compressed**: the reader is
  still the hero, but "what is" and "what could be" sit in adjacent lines
  and spark in one breath. The ending hands over one quotable line instead
  of painting a transformed world.

- **Wes Kao's operator-voice frameworks, tightened**: BLUF becomes the
  hook (line one is the whole audition), minimum viable backstory becomes
  zero backstory, framework names must carry unassisted, and the Most
  Obvious Objection gets invited and answered in the replies instead of
  pre-answered in the piece.

A third file, `references/rhetoric-and-rhythm.md`, tightens longform's
restraint rule to its limit: one rhetorical device per post, maximum,
placed on the hook, the contrast pair, or the closing line. Most posts
get none. It also maps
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
| Pipeline (optional) | Your content pipeline, if you have one | Capture, backlog, cadence, approval, publishing, measurement. Not required. |
| Post craft | **shortform** | Hook, claim, contrast, framework naming, line rhythm, thread architecture |
| Long-form argument | `longform` | Essays, newsletters, LinkedIn articles, GTM narrative |
| Sentence mechanics | `righter` | Active voice, weakeners, em dashes |

Escalation rule: if a draft needs backstory to land or a framework needs a
paragraph to explain, it isn't a post. It's a thread (each beat stands
alone) or a longform piece (beats only work together).

---

## How to use it

1. Ask to draft, tighten, or review a post, LinkedIn post, thread, or hook,
   or to turn an idea into a post.
2. On first use, the skill asks whether to use your own persona and voice
   files, a five-question setup, or its default persona. It never invents
   facts about you; missing numbers stay as named blanks.
3. It reads `references/persona.md`, `references/voice.md`,
   `references/rhetoric-and-rhythm.md`, the matching entry in
   `references/examples.md`, and `references/linkedin.md` for LinkedIn.
4. A review walks the draft against `voice.md`'s 10-item self-check plus a
   mechanics pass (weakeners, em dashes, length) and flags gaps by citing
   the relevant `id` (`bluf`, `zero-backstory`, `one-claim`,
   `contrast-sparkline`, `framework-naming`, `moo`, `quotable-line`,
   `profile-signal`, `rhetoric-restraint`, `line-rhythm`, `mechanics`).
5. A fresh draft is delivered directly, with no device narration unless
   asked.

Device ids are shared with `longform` where the device is the same, so
reviews can cite across both skills.

---

## Files

- `SKILL.md`: entry point: setup, workflow, mechanics pass, output
  formats, composition, escalation rule.
- `references/persona.md`: the default operator persona under feed
  conditions; the scrolling non-follower as reader.
- `references/voice.md`: structural devices at post scale and line rhythm
  rules.
- `references/rhetoric-and-rhythm.md`: one-device-per-post restraint,
  where the device goes, sound choice.
- `references/examples.md`: before and after for each post type.
- `references/threads.md`: Threads channel mechanics: length, text
  attachments, one topic tag, links.
- `references/linkedin.md`: LinkedIn channel changes and a worked example.
- `evals/cases.json`: known-answer review cases to re-walk after edits.
- `CHANGELOG.md`: version history.
