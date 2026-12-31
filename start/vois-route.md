The Vois design skills are installed.

- **Applies to:** anything people see in an app or site.
- **Skip for:** backend code, scripts, plain functions and other work with nothing to look at.

Before you write code, look at the project first: its screens, its components and its styles. Then find the work below and open what it names. Open each skill as you reach it.

- **One control or component, or a fix on a screen that already exists:** don't read whole skills. From the app's folder, run `node <skills>/vois-components/scripts/query.mjs --local . <Component>` and build from what it prints. `--jobs` and `--job <ID>` help you pick a component. Open `righter` if you write more than a label.
- **A new screen, form, dialog or flow:** `design-ask`, `vois-patterns`, `vois-components` (then the lookup above for each component), `vois-tokens`. Write the code. Then `righter`, on the words you just wrote.
- **A pasted ticket or brief:** `design-ask` first, then the line that fits.
- **Onboarding:** add `onboarding-flow` and `conversion-patterns` after `vois-patterns`.
- **A dashboard or chart:** add `vois-dataviz` after `vois-patterns`.
- **A website landing page:** add the marketing guides: `marketing-pages.md` and `marketing-sections.md` in `vois-patterns/references`, `marketing-type-and-spacing.md` in `vois-tokens/references`, `marketing-copy.md` in `righter/references`.
- **A pricing page:** add `pricing-pages.md` in `vois-patterns/references`, and `conversion-patterns`.
- **Nothing fits:** check the project's components and the Vois registry, and try combining them. Then stop and ask before you build a new component.
- **A question, a copy fix or a review:** only the skill that answers it.

`<skills>` is the folder the Vois skills are installed in.
