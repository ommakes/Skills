# LinkedIn adaptation

How an idea becomes a LinkedIn post. Same claim, same voice, different
channel mechanics. Read with `voice.md` (post craft) and the longform skill
(argument devices). LinkedIn sits between them: longer than a Threads post,
shorter than an essay, written for readers whose names, titles, and
employers are attached to every reaction.

Over about 400 words it stops being a post. Hand it to longform as a
LinkedIn article.

## What actually differs

- **The reader is identified.** Colleagues, hiring managers, potential
  customers. Cryptic doesn't read as intriguing; it reads as unclear.
  Context that Threads strips out (`zero-backstory`) partially comes back:
  one line of situation, then the claim.
- **Truncation is the hook test.** The feed shows roughly the first two to
  three lines before "see more." Line one still carries the claim
  (`bluf`), but now it must also earn the expand click.
- **Length**: 150 to 300 words for thesis and leadership posts. Experiment
  verdicts can run shorter with numbers up front. Under 100 words reads
  as a status update; over 400 is an article wearing a post's clothes.
- **White space is pacing**, same as `line-rhythm`: one idea per short
  paragraph, blank lines between beats. Wall-of-text posts die unread.
- **The objection gets answered in the post** (`moo`, longform style). The
  reply-surface trick from Threads still applies to comments, but the
  post itself should already handle the obvious pushback. The audience
  includes people who will silently judge whether the writer thought of it.
- **A link costs reach wherever it goes, so default to none.** Richard
  van der Blom's study of about 300,000 posts (July 2026) found a link in
  the post body costs about 16% of reach, and that LinkedIn now hides
  comments with links from most viewers, so "link in the comments" no
  longer works. These are outside numbers; LinkedIn hasn't confirmed them.
  When the link is the point, put it in the post after the argument and
  accept the cost. For a standing call to action, use the profile's
  Featured section instead. Ration pointers the same way as everywhere
  else: experiment and thesis posts only.
- **Comments are the distribution engine.** End with a real question
  peers can answer from experience, and reply substantively to comments,
  especially in the first hours. Never "agree?" or "thoughts?" bait.
- **Hashtags**: none by default, same as `tone-rules`. This is the one
  channel where a writer can opt in, because LinkedIn convention expects
  them. If the writer asks for them: 3 at most, specific over broad
  (#DesignSystems, not #Design), at the end, never inline.
- **Cadence and timing**: twice a week to start, weekday mornings in the
  audience's time zone. Consistency over volume; the audience is smaller
  and remembers repetition better.
- **Profile signal is the headline.** Conversion happens on the profile
  page, not the post. Posts should stay inside the territory the
  headline claims; if the headline and the content diverge, fix the
  headline.

## Structure (the 200-word Duarte arc)

1. Hook line: the claim, standalone (`bluf`).
2. Situation: two or three lines of concrete "what is": a real moment,
   a number, a failure. Scar tissue welcome. It must be the writer's own.
3. Contrast: why the default doesn't hold (`contrast-sparkline`).
4. Framework: the named pattern, defined in one line
   (`framework-naming`).
5. Objection: one or two lines answering the obvious pushback (`moo`).
6. Close: quotable line or real question. One job only (`quotable-line`).

## Worked example

The bracketed line is a named blank. In a real draft it holds the writer's
own situation, or the draft says it's missing. Never fill it with a
believable guess.

Threads version:

> Your design system doesn't have a documentation problem. It has an
> enforcement problem.
>
> Figma is the canvas. The codebase is where drift actually happens, and
> now agents write most of that code. If your system can't catch a
> hardcoded value at edit time, it's a style guide with extra steps.

LinkedIn adaptation:

> Your design system doesn't have a documentation problem. It has an
> enforcement problem.
>
> [Situation from the writer's own work: where they saw this, with a
> number if they have one. For example: "Across the [N] systems I've
> worked on, the pattern holds."] The Figma library is immaculate, the
> docs are thorough, and the codebase is full of hardcoded values nobody
> approved.
>
> That gap used to be a discipline problem. Now agents write most of the
> code, and agents don't read documentation. They pattern-match whatever
> is already in the repo. Drift compounds at machine speed.
>
> The fix isn't better docs. It's enforcement at edit time: checks that
> catch an off-token value the moment it's written, the same way a type
> checker catches a type error. I call it enforcement over documentation,
> and it's the difference between a system that describes and a system
> that governs.
>
> "We have design reviews for that" is the usual answer. Reviews catch
> drift weeks later, one screen at a time. Enforcement catches it in the
> diff.
>
> What's the first thing your system failed to enforce once agents
> started writing the code?

Same claim, same closing question. What changed: one line of situation,
the contrast given room, the framework named and defined, the objection
answered before the comments have to, and a close that invites peers
rather than strangers.

## Formats to add later (not day one)

- **Document or carousel teardowns**: the shareable format on LinkedIn, the
  equivalent of the Threads teardown. Needs visual production; add once
  text cadence holds.
- **Native video**: only if the writer wants to be on camera. Not assumed.
