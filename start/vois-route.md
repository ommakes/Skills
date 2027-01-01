The Vois design skills are installed.

- **Applies to:** anything people see in an app or site.
- **Skip for:** backend code, scripts, plain functions and other work with nothing to look at.

Before you write code, look at the project first: its screens, its components and its styles. Then find the work below and open what it names. Open each skill as you reach it.

- **One control or component, or a fix on a screen that already exists:** don't read whole skills. Run the lookup from the app's folder and build from what it prints: `node <skills>/vois-components/scripts/query.mjs --local . <Component>`. `--jobs` and `--job <ID>` help you pick a component. Open `righter` if you write more than a label.
- **A new screen, form, dialog or flow:** `design-ask`, `vois-patterns`, `vois-components` (then the lookup above for the components you need), `vois-tokens`. Write the code and save it. Only then open `righter`, and check every word in those files. Reading it earlier does not count.
- **A pasted ticket or brief:** `design-ask` first, then the line that fits.
- **A question, a copy fix or a review:** only the skill that answers it.
- **Nothing fits:** check the project's components and the Vois registry, and try combining them. Then stop and ask before you build a new component.

**Motion, every time you build or change one of these.** A new screen, form, dialog or flow opens `vois-patterns/references/motion.md` before you write code. For a small change the lookup prints a short motion check, and says when to open that file.

Open these only when the request needs them. They come on top of the lines above, small changes included:

- **Onboarding:** add `onboarding-flow` and `conversion-patterns` after `vois-patterns`.
- **A dashboard or chart:** add `vois-dataviz` after `vois-patterns`, and walk the chart guide it names (`references/decision-tree.md` holds all of it) before you pick a chart.
- **A website landing page:** add the marketing guides: `marketing-pages.md` and `marketing-sections.md` in `vois-patterns/references`, `marketing-type-and-spacing.md` in `vois-tokens/references`, `marketing-copy.md` in `righter/references`.
- **A pricing page:** add `pricing-pages.md` in `vois-patterns/references`, and the conversion line below.
- **An upgrade or limit prompt, a paywall, a trial, checkout, a referral, or winning people back:** add `conversion-patterns`, and pick from the rules in its `data/conversion-rules.json`.
- **A survey, questionnaire, quiz or poll, or a feedback or intake form with several questions:** add `questionnaires.md` in `vois-patterns/references` and `questionnaire-ui.md` in `vois-tokens/references`. Not for an ordinary form, where people fill in their own details.

**The lookup is one plain command.** Run it alone, with the real path written out and all the names in it (`--local . Dialog Button`). No variables, loops or pipes: many setups block those. If it can't run, open `vois-components` instead.

`<skills>` is the folder the Vois skills are installed in.
