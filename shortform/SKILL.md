---
name: shortform
description: >
  Write or review short-form social posts: Threads and X posts and threads,
  LinkedIn posts (up to about 300 words), single-claim opinions, experiment
  verdicts, teardowns, and question posts. The post-scale sibling of the
  longform skill: same persona (Duarte's contrast, Wes Kao's operator
  discipline), compressed to feed conditions. The first line is the whole
  audition, one claim per post, one rhetorical device max. Trigger when
  someone asks to draft, tighten, or review a social post, LinkedIn post,
  thread, or hook; when an idea from a backlog is being turned into a post;
  or on phrases like "make this post land" or "is this hook strong enough."
  Not for essays, newsletters, or LinkedIn articles over about 400 words
  (use longform), and not for UI copy (use Righter).
version: 1.2.0
---

# Shortform

Applies the longform persona and voice at post scale: Threads and X posts
and threads (mostly under 500 characters) and LinkedIn posts (150 to 300
words), written for a feed where the reader is scrolling, doesn't follow the
writer yet, and gives the first line about two seconds.

Same foundations as `longform`: Nancy Duarte's contrast (reader as hero,
"what is" to "what could be") fused with Wes Kao's operator discipline
(BLUF, minimum backstory, named frameworks, Most Obvious Objection). Every
device is re-sized for a post. Some survive intact, some compress, two
invert, and a few new ones exist only at this scale. The differences are the
point of this skill. Don't just write a shorter essay.

**Reference files, read before writing or reviewing a post:**
- `references/persona.md`: who this writer is, who the scrolling reader is.
- `references/voice.md`: the structural devices at post scale, each with a
  stable `id` in backticks. Cite the id, not the heading text.
- `references/rhetoric-and-rhythm.md`: one device per post, line rhythm,
  sound choice for the verdict line.
- `references/examples.md`: a before and after for each post type (opinion,
  experiment verdict, teardown, question post, thread). Read the one that
  matches the post in front of you.
- `references/threads.md`: channel mechanics for Threads (500 characters,
  thread or text attachment, one topic tag, links). Read it only for a
  Threads post or thread.
- `references/linkedin.md`: channel changes for LinkedIn (identified reader,
  truncation hook, 150 to 300 words, objection answered in the post, no
  link by default) and a worked example. Read it only for a LinkedIn post.

---

## Whose voice `id: source-files`

The persona in `references/persona.md` is a default, not a person. Resolve
the writer's own files once, at setup, in this order. Use the first match.

| Order | Source |
|---|---|
| 1 | The writer's own persona.md and voice.md, if they have them (a personal longform or shortform skill, or files they paste). Read those first; this skill's files then fill only the gaps. |
| 2 | None found: ask once, "Want this to sound like you?", with options "Skip, use the default persona (Recommended for a first post)", "Quick setup, 5 questions", "I'll paste my own files". |

Quick setup asks five questions, one at a time, each with 2 to 4 concrete
options plus Other: (1) what you post about, (2) who you want to reach,
(3) one number or result from your own work you're willing to share,
(4) a sample post you wrote and liked, (5) anything off limits (employer
details, clients, unreleased work). Then write a short persona.md and
voice.md, each under 200 words, and offer them as files to save. Don't infer
traits the writer didn't state.

Facts about the writer (audience stats, results, job, employer limits) come
only from the writer or their files. Never invent them. Leave a named blank,
like `[sign-ups before]`, and say what's missing.

---

## How this composes with the other skills

| Layer | Skill | Owns |
|---|---|---|
| Pipeline (optional) | Your content pipeline, if you have one | Capture, backlog, cadence, approval, publishing, measurement. This skill doesn't need one. |
| Post craft | **this skill** | Hook, claim, contrast, framework naming, line rhythm, thread architecture |
| Long-form argument | **longform** | Essays, newsletters, LinkedIn articles, GTM narrative: where an idea goes when it outgrows a post |
| Sentence mechanics | **Righter** | Active voice, weakeners, em dashes, contractions |

**Escalation rule**: if a draft needs backstory to land, a framework needs a
paragraph to explain, or the objection needs more than a clause, it is not a
post. It is a thread (if each beat stands alone) or a longform piece (if the
beats only work together). Say which, don't force the post.

---

## Workflow

### Writing a new post
1. Resolve the writer's files (`source-files`), then read
   `references/persona.md` for stance and reader.
2. Read `references/voice.md`. Minimum viable post: `bluf` hook, one
   `contrast-sparkline` beat compressed to adjacent lines, `framework-naming`
   if a pattern is being described, and a deliberate ending (`quotable-line`,
   real question, or soft pointer, never two).
3. Read `references/rhetoric-and-rhythm.md`: at most one device in the whole
   post (`rhetoric-restraint`).
4. Read the matching entry in `references/examples.md`. For Threads, read
   `references/threads.md` too; for LinkedIn, `references/linkedin.md`.
5. Draft against the `self-check` in `voice.md` as you go.
6. Run the mechanics pass (`id: mechanics`) before delivering.
7. Preserve the writer's own wording wherever it works. Cleanup means
   tighten, reorder, cut throat-clearing. It does not mean rewriting into
   creator voice.
8. Never invent facts, numbers, or product claims. Leave a named blank.

### Reviewing an existing draft
1. Resolve the writer's files (`source-files`), then read `persona.md`,
   `voice.md` and `rhetoric-and-rhythm.md`. Add `threads.md` for a
   Threads post or `linkedin.md` for a LinkedIn post.
2. Walk the draft against the `self-check` (`id: self-check`), citing ids.
3. Run the mechanics pass (`id: mechanics`) and fold the results in.
4. Rewrite the flagged lines, not the whole post. Preserve what's working,
   especially the writer's phrasing.

### Mechanics pass `id: mechanics`
Righter owns sentence mechanics. At post length, two checks matter and one
doesn't:
- **Weakeners**: check every line against the categories in Righter's
  `righter/data/weakeners.json` (hedges, softeners, filler). A hedge in a
  hook kills it.
- **Em dashes**: none (Righter `id: no-em-dashes`). Use a period, comma, or
  colon. They are a well-known AI writing tell, and in a feed that tell
  costs the post.
- **Reading level**: skip Righter's `ari.mjs`. Scores are noisy on a few
  lines. Line rhythm (`line-rhythm`) does that job here.
- **Length**: count it. Threads allows 500 characters per post, plus an
  optional text attachment of up to 10,000 (see `threads.md`). X allows
  280 on a free account. LinkedIn: 150 to 300 words.

If the Righter skill isn't installed, apply the same rules by hand: no
hedges (might, just, really, perhaps, potentially), no em dashes.

### Output format
For a review:
```
**Hook stands alone?** [Yes/No, id: bluf. If no, show the rewritten first line]
**Zero backstory?** [Yes/No, id: zero-backstory. Quote any throat-clearing to cut]
**One claim?** [Yes/No, id: one-claim. If two, split or thread]
**Contrast in one breath?** [Yes/No, id: contrast-sparkline. Is the painful half stated?]
**Named pattern?** [id: framework-naming, or "none, fine" / "needs one"]
**Objection handled?** [id: moo. Pre-empted in a clause, invited, or missing]
**Ending:** [id: quotable-line / reply-surface. Quotable, question, or pointer. Flag if it tries two]
**Profile signal?** [id: profile-signal. Would a stranger know whose post this is and why to follow?]
**Device count:** [id: rhetoric-restraint. 0 or 1; flag stacking]
**Cuts:** [id: line-rhythm. Any line that doesn't move the claim]
**Mechanics:** [id: mechanics. Weakeners found, em dashes found, length against the channel limit]
```

For a fresh draft, just deliver the post. No device narration unless asked.

---

## Evals

`evals/cases.json` holds known-answer cases: a draft, the ids a correct
review should flag, and ids it must not flag. Re-walk them by hand after any
change to this file or the references, and confirm the same ids come out.
