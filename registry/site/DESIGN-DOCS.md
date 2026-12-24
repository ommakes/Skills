# Public design system documentation

First implementation slice (2026-12-24). Canonical in this repository; the public registry deployment is mirrored from it.

- `/components/`: generated catalog with search, type filtering, grid/list views and install commands. Four items have real registry specimens; remaining items are text-only until curated.
- `/foundations/colors/`: the four color layers, actual palette and alpha values, light/dark token mode, authored aliases and resolved values. Base is the theme assignment layer. The isolated Base preview does not rewrite source values or pretend direct Global aliases change.
- Typography, Spacing, Corner radius, Motion and Elevation: generated visual token references.
- Existing component pages now share the documentation shell. Button, Card, Input and Segmented Control have a first interactive playground using the real installed registry components. Examples and behavior cards stay intact.
- `/docs-tokens.json` is generated from the same public CSS used by the registry, not the private workspace values or a parallel token database. The website's own black-and-white brand chrome remains unchanged.

Run `npm run docs:test`, `npm run component-pages:test` and `npm run build` in registry/. Open /components/, /foundations/colors/, and each first-slice component page in the preview. The existing /r/*.json and /harness/* contract is unchanged.

Next: run full browser/keyboard/contrast checks for documentation chrome and playgrounds, expand actual component gallery fixtures, annotate individual slots and hit areas, add complete prop schemas and forced visual-state fixtures (hover/pressed/focus should not become fake production props), add deep-linkable theme and selected-token state, and audit all color classifications against Figma collection metadata. The playground renders real interaction states; measured bounds are the current root only, not a complete anatomy redline or accessibility guarantee. The token classification uses names and resolved CSS, and theme assignments are intentionally preview-only.

## Responsive follow-up

- `/foundations/tokens/` is the overview and entry point, with the Global → Base (theming) → System → Component model, actual alias paths, mode comparison, application example, and links to the six foundation families.
- Below 900px, the sticky header shows a dedicated navigation trigger; the modal uses native dialog focus containment, Escape and explicit close. Foundations and Components are expandable, with the current group open and current page marked.
- All documentation token/anatomy/measurement tables and palette grids scroll in their own focusable region. Cells stay on one line; parent tracks must not expand the page. Mobile checks should exercise 320, 375, 390, and 768px widths, light/dark, and keyboard navigation.
