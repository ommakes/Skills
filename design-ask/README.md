# Design Ask

A Claude skill for designers who are tired of spending half a sprint figuring out what a ticket is actually asking for.

---

## The problem it solves

Tickets written by PMs, devs, or business stakeholders are often:

- Vague about the real user need
- Written from a system or QA perspective with no design context
- **Prescriptive** — they specify a solution ("add a dropdown") instead of describing what the user needs to do
- Missing acceptance criteria, or AC written in a way that only makes sense to a developer
- Already time-boxed with dev work underway, which limits what design can actually change

The result is designers spending hours on back-and-forth with PMs just to understand what they're supposed to make. This skill short-circuits that.

---

## What it does

Paste in a ticket — description, acceptance criteria, or both — and the skill produces a structured breakdown designed for designers, not developers.

Every output covers seven sections:

| Section | What it tells you |
|---|---|
| **The real ask** | What the user or business actually needs, stripped of implementation language |
| **Type of design work** | Is this content? A single screen? A branching flow? A new pattern? |
| **Known requirements** | Only what's explicitly stated in the ticket — your hard constraints |
| **Inferred context** | What the ticket implies but doesn't say, flagged clearly as assumptions |
| **Prescription alert** | When the ticket specifies a UI solution instead of a need — with the risk and a question to push back with |
| **Constraints and context** | Dev status, timeboxes, platform limits, existing patterns to account for |
| **Open questions** | A ready-to-paste list of questions to bring to the PM before starting |

It ends with a **design readiness verdict**: Ready to start, Start with caution, or Not ready.

---

## The prescription problem

One of the most common ticket failure modes is writing a solution instead of a need. For example:

> "Add a dropdown with three options: Credit Card, ACH, Check"

This tells a designer what to build, not why. The skill catches this, reframes the underlying need, explains what gets lost if you just build what's written, and generates a specific question to bring back to the stakeholder.

It won't tell you what the right design is. That's your job. It just makes sure you're not handed a solution and asked to render it.

---

## Before a build

When someone asks for something to be built, this skill runs first, unless `vois-router` or `vois-loop` is installed: those two decide the order, so they go before it. It gives a short read instead of the full breakdown: the real ask, the type of work, what is assumed, and anything the request prescribes. Then it hands on to `vois-patterns`.

---

## How to use it

1. Open Claude with this skill installed
2. Paste in the ticket text — description, AC, or both
3. Say something like "decode this ticket" or "what is this ticket actually asking for"
4. Review the output, use the open questions list to prep your PM conversation

You don't need a perfectly formatted ticket. Messy, partial, or dev-written tickets are exactly what this is for.

---

## What it won't do

- It won't make design decisions for you
- It won't generate wireframes or flows
- It won't fix a bad ticket — it'll tell you it's bad and why
- It won't invent information that isn't in the ticket (it'll flag gaps as gaps)

---

## Installation

Download `design-ask.skill` and install it via Claude's skill settings.

---

## Version history

| Version | Notes |
|---|---|
| 1.1.2 | The route opens `righter` only after the code is saved, and runs the lookup as one plain command |
| 1.1.1 | Lets `vois-router` or `vois-loop` go first on a build when one is installed |
| 1.1.0 | The build route, and a short read before a build |
| 1.0.0 | Initial release |
