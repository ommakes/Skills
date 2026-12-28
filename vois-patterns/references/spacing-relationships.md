# Spacing by Relationship

A spacing token can be valid and still be the wrong one. Choose the gap by how the two things relate. Marketing surfaces use `marketing-pages.md` instead.

## `[PATH-SPACE-RELATIONSHIP]` Which gap

| Relationship | Token | px |
|---|---|---|
| Heading and its body text | `--space-v-between-text` | 8 |
| Stacked fields | `--space-v-between-inputs` | 12 |
| Chips or tags in a row | `--space-h-between-chips` | 8 |
| Action buttons | `--space-h-between-actions` | 16 |
| Cards in a row (a page card grid uses `--grid-gutter`) | `--space-h-between-cards` | 12 |
| Intro text and the component under it | `--space-v-text-to-component` | 20 |
| Image and the text under it | `--space-v-image-bottom` | 24 |
| Two form columns | `--space-24` (`--space-40` at DENSITY 3 or lower), per `[PATH-FIELD-COLUMN-GAP]` | 24 |
| Content and the primary action under it | `--space-v-content-to-button` | 40 |
| Page sections | `--space-v-between-sections` | 32 |
| Form sections | `--space-40`, per `forms.md` | 40 |

Set the gap with `gap` on the parent. A component's own internal spacing wins: do not override what Dialog, Card or FieldGroup already set.

## `[PATH-SPACE-GROUPS]` Grouping

Gaps inside a group are smaller than the gaps between groups, so the grouping reads without borders. If two groups look like one, increase the gap between them before adding a line or a box.
