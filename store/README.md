# Vois design skills

Vois gives Claude a designer's working order for app and web interfaces. Without it, Claude often starts with code. With it, Claude first works out what a request needs, then picks the structure, the components and the styling, and checks the words last.

It is for designers, developers and product people who ask Claude to plan, build or review a screen.

## Try it

- "Build a settings page where people can change their email, password and notification choices."
- "Should deleting a project open a dialog, a drawer or a separate page? Explain the choice."
- "Review this dashboard. Are these the right charts, and is anything misleading?"
- "Rewrite the error messages in this sign-up form so people know what to do next."
- "Here is a ticket: 'Add a dropdown for billing period.' What is it really asking for, and what should I ask the PM?"

You don't need to name a skill. Claude opens the ones that fit. In Claude Code you can also open one yourself, for example `/vois:righter`.

## What is inside

| Skill | What it does |
| --- | --- |
| `design-ask` | Turns an unclear ticket into the design work it asks for, with questions for the PM |
| `vois-patterns` | Picks the structure of a page, form, table or dialog |
| `vois-components` | Picks the right component for each job, and looks for it in your project first |
| `vois-fields` | Rules for inputs such as email, phone, money, dates and one-time codes |
| `vois-tokens` | Spacing, type, color, motion and accessibility rules for shadcn/ui with Tailwind v4 or StyleX |
| `vois-dataviz` | Choosing, building and reviewing charts and dashboards |
| `righter` | Writes and reviews interface copy |
| `onboarding-flow` | Designs or reviews onboarding for web products and mobile apps |
| `conversion-patterns` | Patterns for paywalls, checkout, retention and referral, each with the condition it needs |
| `metrics-tagging` | Turns a screen into an analytics event list |
| `design-rationale` | Explains a design decision with named principles |

## How it works

For a new screen, form, dialog or flow, the skills run in this order: `design-ask`, `vois-patterns`, `vois-components`, `vois-tokens`, then `righter` once the code is saved. The others join when the request needs them, such as `vois-dataviz` for a chart. For a small change, such as one button, Claude looks up that component instead of reading whole skills.

## What it runs, reads and sends

- **Scripts.** Some skills ask Claude to run small Node scripts from this plugin, such as the component lookup and the code checks. They need Node 20 or later. They read this plugin's files and the project you point them at. They make no network calls.
- **Installing components.** When your project lacks a component, `vois-components` can ask Claude to run `npx shadcn@4.23.0 add` with an address on `registry.voisdesign.com`. That downloads the component's source, and the npm packages it needs, into your project. Claude Code asks you before it runs a command, unless you have allowed it. You can say no: the skills still work.
- **Other tools you have connected.** `onboarding-flow` uses your Mobbin connector for examples if you have one. If you have connected a Vois MCP server, some skills also record which pattern, component or rule was picked and why. Without those tools, both steps are skipped.
- **No data collection.** The plugin has no server and no account, and it stores nothing about you.
- **No hooks.** Nothing runs by itself. `vois-tokens` also has a check that can run after each edit. It is off, and is set up only if you ask for it, in your own project.

## Troubleshooting

- **Claude starts to code without opening a skill.** Ask for it by name: "Use the Vois skills to build this."
- **The component lookup can't run.** Check that `node --version` prints 20 or later. In places with no Node or no shell, Claude reads the skill files instead.
- **A component install fails.** The registry or npm may be blocked on your network. Claude names the item your project needs, so you can install it later.
- **A skill opens twice, or an old one opens.** You may have the same skill from another source, such as `npx skills` or another marketplace. Keep one copy.

## Help

Report a problem or ask a question on the [issues page](https://github.com/ommakes/Skills/issues). The source is in [ommakes/Skills](https://github.com/ommakes/Skills).

MIT license. See `LICENSE`.
