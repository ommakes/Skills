# Voice

How this persona writes at post scale. Read alongside `persona.md`.
Devices keep their `longform` ids where the device is the same, so a
review can cite across both skills. New ids mark what only exists in a feed.

## Where this fits with the other skills

- **A content pipeline, if you use one, owns the system**: capture,
  backlog, cadence, approval, publishing, measurement. This file owns the
  words, and works without a pipeline.
- **longform owns the argument** when an idea outgrows a post. Escalate,
  don't compress an essay into a thread and call it shortform.
- **Righter owns the sentence**: active voice, contractions, weakeners, em
  dashes. At post length the weakener check matters most; reading-level
  scores matter least.

---

## Structural devices (post scale)

### BLUF is the hook `id: bluf`
The first line states the conclusion and stands alone in the feed. It is
not an introduction to the post; for most readers it is the post.
- ✗ "I've been thinking a lot about design systems lately, and one thing
  keeps coming up..."
- ✓ "Your design system doesn't have a documentation problem. It has an
  enforcement problem."
- Test: screenshot line one. If it doesn't make a stranger stop, rewrite
  line one, not the rest.

### Zero backstory `id: zero-backstory`
Longform's `minimum-viable-backstory`, tightened. Context lives inside the
claim or it doesn't ship. "In my experience," "after years of," and "as a
designer who..." are throat-clearing unless the personal stake is the
claim itself (build-in-public numbers, a failure admitted).
- If deleting the setup makes the claim confusing, the claim needs a
  thread or a longform piece. Escalate; don't add setup.

### One claim per post `id: one-claim`
A post makes one claim and lands it. Two claims is two posts, or a thread
where each post still stands alone. Stacked claims read as a list, and
lists get skimmed, not quoted.

### Contrast in one breath `id: contrast-sparkline`
"What is" and "what could be" as adjacent lines, gap visible without
explanation. No runway, no painted ending. The closing line carries the
"what could be" as a verdict.
- ✓ "Docs describe. Specs enforce. When an agent builds your UI, the
  difference is whether drift gets caught at edit time or in a design
  review three weeks later."
- The painful half must be stated, not implied. Implied contrast is the
  cryptic-post failure mode: views, no likes, no follows.

### Framework naming, unassisted `id: framework-naming`
Name the pattern, same as longform, but at post scale the name must carry
without a paragraph of explanation. If the name needs defining, define it
in the same line or save it for a thread.
- A good post-scale name is repeatable by a stranger who saw it once:
  "enforcement over documentation," "spec-driven design systems."
- Once named, reuse the exact name across posts. Repetition across the
  feed is how a framework becomes associated with the writer.

### Most Obvious Objection, invited `id: moo`
Longform answers the objection in the piece. A post usually can't. Two
options, pick one:
- **Pre-empt in a clause**: "And no, this doesn't only work for big teams."
- **Invite it**: end on the real question the objection raises, then
  answer in the replies (`id: reply-surface`). The reply thread is where
  MOO lives at this scale.
- Never leave the obvious objection unacknowledged and hope comments
  won't find it. They will, and the ratio becomes the story.

### Sales then logistics, with one inversion `id: sales-then-logistics`
Why before how, same as longform, except experiment posts, where the
logistics are the proof and proof is the hook. "Visits went 34 → 615.
Sign-ups only went 3 → 22" leads with numbers because the numbers are the
claim. Everywhere else, verdict first, mechanics after, if at all.

### Signposting, threads only `id: signposting`
Dead in a single post. In a thread it becomes the pivot line between
beats: "The first mistake is obvious. The second one isn't." Use it to
earn the next post, not to narrate structure.

### Thread architecture `id: thread-architecture`
- Post one is a complete post: hook, claim, contrast. A reader who never
  expands the thread still got the point and can quote-post it.
- Each following post carries one beat (evidence, example, objection,
  verdict) and ends with a reason to read the next.
- The last post is the quotable line, a real question, or one soft
  pointer. Never a recap, never "follow me for more."
- If a beat can't stand alone, it's longform. Escalate.

### The ending does one job `id: quotable-line`
A post ends with exactly one of: a line worth quoting, a real question
worth answering, or one soft pointer to the work. Two endings cancel each
other. Most posts should end quotable; questions manufacture replies;
pointers are rationed to experiment and thesis posts, because a pointer on
every post trains readers to ignore all of them.

### Reply surface `id: reply-surface`
The post starts the conversation; replies finish it. End questions must be
answerable from the reader's own experience, and every substantive reply
gets a substantive answer. Quote-posting others with a one-line take is
the same device pointed outward: borrow reach, add a claim, never just
amplify.

### Profile signal `id: profile-signal`
Written for the non-follower: the post itself should make clear who this
writer is and what following them gets. Not a bio dump: a stance, a named
framework, a number from their own work. If a stranger couldn't guess the
account's territory from the post, the post is content without a home.

---

## Line rhythm `id: line-rhythm`

Longform's `paragraph-rhythm`, at line scale. Whitespace is pacing.

- One idea per line. Line breaks are beats, not formatting.
- Short line where the point is. Long lines build the case; a short one
  delivers the verdict. Same mechanism as `sentence-rhythm`, visible.
- Specific beats abstract, harder than in longform: a number, a named
  tool, a named default being argued against. "Teams skip this" loses to
  "34 visits to 615, sign-ups 3 to 22."
- Cut the line that's fine on its own but doesn't move the claim. In a
  500-character post every line is load-bearing or it's ballast.
- Read the post out loud. If it sounds like a caption, it's not a claim.

---

## Tone rules `id: tone-rules`

Inherited from longform, plus feed-specific bans:

- No hashtags by default. Two exceptions: one topic tag on Threads
  (`topic-tag` in `threads.md`), and opt-in hashtags on LinkedIn (see
  `linkedin.md`). No emoji. No engagement bait, no "agree?" closers, no
  manufactured controversy.
- Confidence over hedging; specific uncertainty stated specifically.
- Wit attached to a claim. A clever line that muddies the point gets cut,
  same as longform, and faster, because there's less room to recover.
- Admit failures with numbers. Scar tissue is the credibility engine, and
  build-in-public posts are where it compounds.
- Employer guardrail: role and work in general terms; never internal
  details, metrics, or unreleased work.

---

## Quick self-check before posting `id: self-check`

1. Does line one stand alone as the claim? (`bluf`)
2. One claim, landed? (`one-claim`)
3. Contrast stated in one breath, painful half included?
   (`contrast-sparkline`)
4. Pattern named, if there is one? Does the name carry unassisted?
   (`framework-naming`)
5. Obvious objection pre-empted or invited? (`moo`, `reply-surface`)
6. Ending does exactly one job? (`quotable-line`)
7. Would a stranger know whose post this is and why to follow?
   (`profile-signal`)
8. Zero backstory, zero throat-clearing? (`zero-backstory`)
9. One rhetorical device max, on the hook or the closing line?
   (`rhetoric-restraint`)
10. Every line load-bearing? Read it out loud. (`line-rhythm`)
