# vois-patterns

**Version 1.36.0** · Works standalone: no MCP server or orchestrator required.

Structural decision trees and UI patterns for building consistent interfaces with Vois design tokens and components.

Where it fits: this skill covers the Structure layer in the [Composition Blueprint](https://osuthar.com/work/vois/blueprint), which breaks a web page into five layers.

## What This Is

`vois-patterns` is a skill that tells you **which container type to build** and **how to structure it** before you implement it with tokens and components.

It's the architectural layer above `vois-tokens` (implementation) and `righter` (microcopy).

## When to Use This

Use `vois-patterns` when you're:
- Building a new page or feature
- Adding a form, table, modal, or dialog
- Designing a settings or details view
- Structuring multi-step workflows
- Figuring out how to handle form states (view/edit)
- Deciding between sidebar vs modal for details

Load it *before* reading `vois-tokens` or `righter`.

## Quick Start

1. **Identify what the user is doing**
   - Managing settings? → Settings Page Template
   - Viewing a list of items? → Table/List with Details Template
   - Creating or editing something? → Form Template
   - Quick confirmation or selection? → Dialog/Bottom Sheet Template
   - Viewing a single item? → Detail Page Template

2. **Read the template rules for that type**
   - Check macro decisions (depth, complexity, layout)
   - Check permissions/visibility rules
   - Check state rules (view/edit, loading, empty, etc.)

3. **Route to `righter` skill for all copy**
   - Every word in UI comes from righter
   - Button labels, error messages, field descriptions, status labels, etc.

4. **Read `vois-tokens` for implementation**
   - Apply tokens for spacing, typography, color
   - Use components from vois-tokens
   - Handle animations and responsive behavior

## File Structure

```
vois-patterns/
├── README.md (this file)
├── SKILL.md (the full skill with all templates and decision trees)
└── CHANGELOG.md (versioning and updates)
```

## Templates Included

- **Settings Page** - For profile, workspace, billing, notifications, members pages
- **Table/List with Details** - For browsing, filtering, and acting on multiple items
- **Form (Create/Edit)** - For creating new items or editing existing ones
- **Dialog/Bottom Sheet** - For quick inputs, confirmations, selections, and the ladder from a confirm to a full page (`docs/dialog-ladder.html` is an interactive version of the ladder)
- **Detail Page** - For viewing single records in read-only mode

Each template includes:
- When to use it
- Macro decisions (how deep is this? how complex?)
- Structure rules (what goes where)
- State rules (view/edit/loading/empty)
- Mobile/breakpoint behavior
- Permissions and visibility rules
- Microcopy routing to `righter`

## Core Principles

1. **Decision trees come first, implementation comes second**
   - Determine structure with vois-patterns
   - Then implement with vois-tokens
   - Then get copy from righter

2. **Every word in UI is routed to righter**
   - No guessing at button labels
   - No "OK" or "Confirm" — use righter's language
   - Applies to: labels, errors, status, confirmations, tooltips, helpers, everything

3. **Permissions are explicit, not implicit**
   - Hide elements user can't see (role-based)
   - Disable (but show) elements user can't edit (condition-based)
   - Always show why something is disabled

4. **Forms have two states: VIEW and EDIT**
   - VIEW is the default (read-only, data visible)
   - EDIT is explicit (user clicks to edit)
   - Confirmation needed if user has unsaved data

5. **Structural decisions are version-controlled**
   - Rules improve over time based on usage data
   - Each version documents why it changed
   - Agents can load specific versions

## Relationship to Other Skills

### vois-patterns ↔ vois-tokens
- Read **vois-patterns** first → determines structure and layout
- Then read **vois-tokens** → implements with tokens, components, spacing
- vois-tokens: how to code it correctly
- vois-patterns: what to build

### vois-patterns ↔ righter
- Read **vois-patterns** → determines container type and structure
- Then read **righter** → determines exact wording for every UI element
- righter is the source of truth for all copy
- vois-patterns tells you *where* copy goes

## How Patterns Improve

This skill is designed to improve through agentic use:

1. **Agent builds with pattern** → logs decision, any deviations
2. **QA validates against rules** → logs pass/fail
3. **Data feeds to PostHog** → weekly analysis
4. **Claude analyzes patterns** → suggests rule improvements
5. **Rules updated** → next agent build uses improved version

See `CHANGELOG.md` for update history and rationale.

## Examples

### Example 1: Simple Form (Create Invoice)
```
1. User is creating something → Form Template
2. Count fields: 6 (invoice number auto-filled, date, customer, amount, tax, notes)
3. Macro decision: Simple form (1-6 fields) → single column, no grouping
4. Route to righter: 
   - Label: "Customer" (righter)
   - Helper: "Select from your saved customers" (righter)
   - Button: "Create invoice" (righter)
5. Implement: vois-tokens spacing, tokens, components
```

### Example 2: Settings Page (Billing)
```
1. User is managing settings → Settings Page Template
2. Count sections: 5 (subscription, payment method, invoices, billing address, billing history)
3. Macro decision: Deep (4+ sections) → sidebar navigation
4. Permissions: Some fields hidden if user not billing admin
5. Route to righter: Section headers, button labels, all copy
6. Implement: vois-tokens for layout, tabs, spacing
```

### Example 3: Table with Inline Editing
```
1. User is browsing and filtering items → Table/List with Details Template
2. Macro decision: Row detail with a handful of fields → drawer (full page only if the record is big)
3. Table structure: 25 per page, first column pinned, quick action buttons on hover, row opens in a drawer
4. Drawer form: 4 input fields
5. Route to righter: Column headers, button labels, action menu items
6. Implement: vois-tokens for table density, spacing, component patterns
```

## Microcopy Routing Checklist

Before you build, make sure you route these to `righter`:

- [ ] Form labels ("Email address", "Company name")
- [ ] Helper text and placeholders
- [ ] Error messages and validation copy
- [ ] Button labels ("Save changes", "Delete invoice", "Next")
- [ ] Status labels and badges ("Pending", "Active", "Archived")
- [ ] Section headers and tab names
- [ ] Descriptions and explanations
- [ ] Confirmation dialog copy
- [ ] Toast/banner messages
- [ ] Empty states
- [ ] Tooltips and popovers
- [ ] Disabled state explanations
- [ ] Table column headers
- [ ] Filter/sort labels
- [ ] Breadcrumb labels
- [ ] Action menu items
- [ ] Quick action button tooltips

## Contributing & Improving Patterns

### Reporting a Pattern Issue

If you notice a rule that doesn't work or a pattern that's unclear:

1. **Document the scenario**
   - What were you building?
   - Which template/rule did you follow?
   - What went wrong or was unclear?

2. **Log the data**
   - Save your build logs
   - Note any QA failures related to this rule
   - Screenshot or link to the result

3. **Propose a fix**
   - What should the rule say instead?
   - Why would this work better?

4. **Submit** → Create an issue or discussion in the vois repo

### Suggesting a New Pattern

If you notice a recurring structure that's not covered:

1. **Document the pattern**
   - Give 2-3 examples where you've seen it
   - Describe the macro decision (what determines this pattern?)
   - Describe the structure (what goes where?)

2. **Propose the rules**
   - When to use it
   - How it differs from existing templates
   - State rules, permission rules, mobile behavior

3. **Submit** → Create an issue or discussion in the vois repo

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-05-12 | Initial release with 5 core templates |
| 1.3.0 | 2026-06-17 | Split `SKILL.md` into a slim entry point plus per-topic `references/` files |
| 1.4.0 | 2026-07-21 | Standalone-safe: MCP telemetry calls are optional; no longer assumes `vois-router` |
| 1.5.0 | 2026-07-23 | Added `data/patterns-rules.json` structured lookup |
| 1.5.1 | 2026-07-23 | Fixed MCP tool names and call argument shape |
| 1.9.0 | 2026-09-30 | Added `references/pricing-pages.md` (PATH-F) and 64 matching rule entries |
| 1.10.0 | 2026-10-01 | Added `references/settings-interactions.md` and `references/form-field-groups.md` with 42 matching rule entries (`PATH-SET-*`, `PATH-FIELD-*`, `PATH-D-SIZE`, `PATH-B-ROW-ACTIONS`, `PATH-B-ROW-ACTIONS-REVEAL`, `PATH-B-NARROW`) |
| 1.11.0 | 2026-10-02 | Added `references/table-interactions.md` (32 `PATH-TABLE-*` rules) and `PATH-B-SIMPLE`, `PATH-B-COMPLEX`, `PATH-B-ROW-OPEN`, `PATH-B-EDIT`. Row detail now defaults to a drawer instead of a modal for view-first |
| 1.12.0 | 2026-10-02 | Added three narrow-screen table rules (`PATH-TABLE-NARROW-*`) |
| 1.15.0 | 2026-10-09 | Added `references/motion.md`: when a state change should travel or morph, with worked examples |
| 1.16.0 | 2026-10-09 | Added the status button to `references/motion.md`: decision-test step, table row and worked example |
| 1.17.0 | 2026-10-09 | `references/motion.md`: twelve-step decision test (tray, typed input, chart range change, collapse to indicator, small state changes), delight tiers, remove-the-motion review |
| 1.18.0 | 2026-10-28 | Added `references/page-templates.md` and `data/page-templates.json`: 20 whole-page templates in five levels, plus `PATH-PAGE-*` rules for widths, navigation, density by width, overlays, button order, view to edit and narrow tables |
| 1.19.0 | 2026-10-28 | Added the Onboarding steps template (1-2-3 stepper, `PATH-PAGE-ONBOARDING`) and `PATH-PAGE-SORT-FILTER`: Filter and Sort pinned top right of every table, list and card grid. Blog article renamed Blog post, with reading time, newsletter and previous and next |
| 1.20.0 | 2026-11-12 | Added a `layout` field to every page template (shell, frame, regions, collections, panels, all token names) and `layout_fields`. Record properties panel is now a token. Split view starts at an 800px window. Phone splits in two at 600px for grids. |
| 1.21.0 | 2026-11-13 | Added `PATH-DENSITY-PRODUCT` (workbench or relaxed), `references/native-behavior.md` with six `PATH-NATIVE-*` rules (iOS observed, Android not observed), and keyed `PATH-PAGE-DENSITY-TOUCH` on input instead of width |
| 1.22.0 | 2026-11-15 | Added the container ladder `PATH-D-1` to `PATH-D-5` (confirm, form dialog, large dialog, side peek, page). "Action sheet" is now "bottom sheet" for the mobile container, and stays only for a short choice list with a separate Cancel. |

This table lists the larger releases only. `CHANGELOG.md` lists every version, up to the current one, with the rationale for each update.

## Skills This Integrates With

- **righter** — UX content writing principles for all UI copy
- **vois-tokens** — Implementation details (tokens, spacing, components)
- **PostHog** — Analytics on pattern usage and effectiveness
- **Claude Code** — Primary consumer of these patterns

## FAQ

### Q: Do I have to follow every rule exactly?
A: No, but deviations should be intentional. If a rule doesn't work for your case, document the deviation and why. That data helps improve the rules.

### Q: What if a pattern doesn't fit my use case?
A: That's valuable feedback. Document it and propose a new pattern or rule modification. If 2-3 use cases fit better than existing rules, we should update them.

### Q: How do I know which template to use?
A: Start with the decision tree at the top of SKILL.md. Ask "What is the user doing?" and follow the path. If you're still unsure, that means the decision tree needs to be clearer—file an issue.

### Q: When should I deviate from these patterns?
A: Rarely. The patterns are designed to handle 95% of cases. Deviations should be:
- Intentional and documented
- Supported by research or user feedback
- Not contradicting a core principle
- Worth a rule improvement or new pattern

### Q: How do these relate to design tokens?
A: Patterns tell you *when and where* to use tokens. Design tokens tell you *how much* spacing, *which* color, *what* size. They're complementary.

Example:
- vois-patterns: "Primary button on right, secondary on left, 16px between them"
- vois-tokens: "Use --space-h-between-actions (16px) token, color-interactive-primary for button, typography-button-small for label"

## Contact & Questions

If you have questions about a pattern or need clarification:
- Check the SKILL.md file for detailed explanations
- Look at the examples section above
- File an issue in the vois repo with your use case

---

**Last updated:** 2026-11-16  
**Skill version:** 1.23.8  
**Status:** Active and improving through agentic feedback loops. Works standalone — MCP telemetry calls (`vois_record_pattern_choice`, `vois_report_pattern_gap`) are optional.
