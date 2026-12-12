---
name: shortform
description: >
  Write or review short-form microblogging posts: Threads posts and threads,
  single-claim opinions, experiment verdicts, teardowns, and question posts.
  The post-scale sibling of the longform skill — same persona (Duarte's
  contrast, Wes Kao's operator discipline), compressed to feed conditions:
  the first line is the whole audition, one claim per post, one rhetorical
  device max. Trigger when someone asks to draft, tighten, or review a
  social post, thread, or hook; when a backlog idea is being turned into a
  post; or on phrases like "make this post land" or "is this hook strong
  enough." Not for essays or newsletters (use longform), not for capture,
  backlog, cadence, or measurement (use social-content-pipeline), and not
  for UI copy (use Righter).
version: 1.0.0
---

# Shortform

Applies the longform persona and voice at microblogging scale: Threads
posts and threads, mostly under 500 characters, written for a feed where
the reader is scrolling, doesn't follow the writer yet, and gives the
first line about two seconds.

Same foundations as `longform` — Nancy Duarte's contrast (reader as hero,
"what is" to "what could be") fused with Wes Kao's operator discipline
(BLUF, minimum backstory, named frameworks, Most Obvious Objection) — but
every device is re-sized for a post. Some survive intact, some compress,
two invert, and a few new ones exist only at this scale. The differences
are the point of this skill; don't just write a shorter essay.

**Reference files, read before writing or reviewing a post:**
- `references/persona.md`: who this writer is, who the scrolling reader is.
- `references/voice.md`: the structural devices at post scale, each with a
  stable `id` in backticks. Cite the id, not the heading text.
- `references/rhetoric-and-rhythm.md`: one device per post, line rhythm,
  sound choice for the verdict line.
- `references/linkedin.md`: channel adaptation for LinkedIn — what changes
  (identified reader, truncation hook, 150–300 words, MOO answered
  in-post, link-in-comments, comment engine) and a worked example. Read
  before drafting any LinkedIn version of a backlog item.

---

## How this composes with the other skills

| Layer | Skill | Owns |
|---|---|---|
| Pipeline | **social-content-pipeline** | Capture, backlog, pillars, cadence, approval, publishing, performance measurement |
| Post craft | **this skill** | Hook, claim, contrast, framework naming, line rhythm, thread architecture |
| Long-form argument | **longform** | Essays, newsletters, GTM narrative — where an idea goes when it outgrows a post |
| Sentence mechanics | **Righter** | Active voice, weakeners, em dashes (ARI matters less at post length; weakener check still applies) |

**Escalation rule**: if a draft needs backstory to land, a framework needs
a paragraph to explain, or the objection needs more than a clause, it is
not a post. It is a thread (if each beat stands alone) or a longform piece
(if the beats only work together). Say which, don't force the post.

---

## Workflow

### Writing a new post
1. Read `references/persona.md` for stance and reader.
2. Read `references/voice.md`. Minimum viable post: `bluf` hook, one
   `contrast-sparkline` beat compressed to adjacent lines, `framework-naming`
   if a pattern is being described, and a deliberate ending (`quotable-line`,
   real question, or soft pointer — never two).
3. Read `references/rhetoric-and-rhythm.md`: at most one device in the
   whole post (`rhetoric-restraint` at post scale), placed on the hook or
   the closing line.
4. Draft against the `self-check` in `voice.md` as you go.
5. Preserve the writer's own wording wherever it works. Cleanup means
   tighten, reorder, cut throat-clearing — not rewrite into creator voice.
6. Never invent facts, numbers, or product claims. Leave a named blank.

### Reviewing an existing draft
1. Read all three reference files.
2. Walk the draft against the `self-check` (`id: self-check`), citing ids.
3. Rewrite the flagged lines, not the whole post. Preserve what's working,
   especially the writer's phrasing.

### Output format
For a review:
```
**Hook stands alone?** [Yes/No, id: bluf. If no, show the rewritten first line]
**One claim?** [Yes/No, id: one-claim. If two, split or thread]
**Contrast in one breath?** [Yes/No, id: contrast-sparkline]
**Named pattern?** [id: framework-naming, or "none — fine" / "needs one"]
**Ending:** [id: quotable-line / reply-surface. Quotable, question, or pointer — flag if it tries two]
**Profile signal?** [id: profile-signal. Would a stranger know whose post this is and why to follow?]
**Device count:** [id: rhetoric-restraint. 0 or 1; flag stacking]
**Cuts:** [id: line-rhythm. Any line that doesn't move the claim]
```

For a fresh draft, just deliver the post. No device narration unless asked.
