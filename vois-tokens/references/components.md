# Components `[DS-COMPONENT]`

## Rules

- **Check the manifest first.** If `<Button>`, `<AlertBanner>`, or `<DataTable>` exists, use it. Don't rebuild it. `[DS-COMPONENT-001]`
- **Build on top of it.** Use it through its props, variants and tokens, then wrap or combine it, then add a missing feature to the component itself. Do not copy or rewrite it. When nothing fits, stop and ask before you build a new one, and say what you checked and why each did not fit. `[DS-COMPONENT-008]`
- **Do not restyle it where you use it.** Do not change a component's color, corner radius or shadow with `className` or `style`. Use a variant or prop it already has. If none fits, propose a new variant in the component itself. Layout classes (margin, width, flex, grid) are fine. `[DS-COMPONENT-009]`
- **A nested checkbox is the small one.** A checkbox nested in another component is the 18px compact size: in a table, a menu, a filter, a list row, a choice list or a card. A checkbox on its own, as a field in a form, is the 24px standard size. A radio is compact (18px) only where the same component can show a radio or a checkbox, so the two match. The hit area stays the same. The Vois Checkbox sets this itself in a table, a grid, a menu or a list of options. In a row or card you build, pass `size="compact"`. `[DS-COMPONENT-010]`
- Use a typed, centralized variant-authorship mechanism for all variant styling — **Class Variance Authority (cva)** under Tailwind, composed `stylex.create()` keys under StyleX. No ad-hoc className/style ternaries. `[DS-COMPONENT-002]`
- Use `data-slot` attributes for styling component internals — don't reach into component children with arbitrary CSS selectors. `[DS-COMPONENT-003]`
- **New-York style** is the default for shadcn. The "default" style is deprecated. `[DS-COMPONENT-004]`
- Components use a 2-layer architecture: Radix UI (or another unstyled primitive library) for structure/behavior, the project's styling engine — Tailwind or StyleX — for style. Don't collapse these. `[DS-COMPONENT-005]`
- **Control heights come from the size tokens.** Button heights are 28 (`--size-action-medium`), 36 (`--size-action-large`) and 48 (`--size-action-x-large`), and 36 is the default on web, 48 on native. The circular action is 56 (`--size-action-circular`) and no other action or control is 56 (an avatar can be, and so can the `icon-lg` icon button on a coarse pointer, `DS-ICON-003`). Input and Select are `--size-field-web` (36) on web and `--size-field-native` (48) on native. `--size-field-compact` (32) is only for an inline field nested in a table or a dense row. A Button next to a field matches the field's height. `[DS-COMPONENT-007]`

## Restyling at the call site

A Button gets its color, corners and shadow from its own variants. A class at the call site replaces them for one screen, and the next screen does it a little differently. `[DS-COMPONENT-009]`

```tsx
// Wrong: a new look for one caller
<Button className="bg-[var(--bg-brand)] rounded-lg text-white">Pay now</Button>
<Badge variant="outline" className="border-transparent bg-positive text-positive">Synced</Badge>

// Right: the look comes from the component, the place in the layout from the caller
<Button variant="positive" className="mt-[var(--space-16)] w-full">Pay now</Button>
<Badge variant="soft" color="positive">Synced</Badge>
```

- **No variant fits:** add one to the component, or ask the design system's owner for one. Do not restyle this one caller and move on.
- **A color from data** (a tag color, a chart series, a picked swatch): pass it as an inline value, `style={{ backgroundColor: tag.color }}`. Do not write a fixed color there.
- **`ScrollArea`, `SharedElement`, `Collapsible` and `Command`** take the surface of the place they sit in, so a surface class on them is fine. The check also skips text and layout parts such as `CardTitle` and `DialogFooter`, but a tinted footer is still a new look: look for a variant first.
- **An `Alert` that has a `placement` prop, set to `"top"` or `"bottom"`,** may take the corners of the container it sits flush with.

## Component Variants

When using a component with variants, use the most semantically appropriate variant. Don't default to `default` when `destructive`, `ghost`, or `outline` is more correct. `[DS-COMPONENT-006]`

When building a new component (Tailwind + cva shown below — under StyleX, see the variant-composition pattern in `references/stylex.md`):

```tsx
import { cva, type VariantProps } from "class-variance-authority"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-[var(--radius-buttons-and-controls)] text-sm font-medium",
  {
    variants: {
      variant: {
        default: "bg-[var(--action-primary-resting)] text-[color:var(--text-on-dark)] hover:bg-[var(--action-primary-hover)]",
        destructive: "bg-[var(--solid-negative-resting)] text-[color:var(--text-on-dark)] hover:bg-[var(--solid-negative-hover)]",
        outline: "border border-[color:var(--border-interactive)] bg-[var(--action-secondary-resting)] hover:bg-[var(--action-secondary-hover)]",
        ghost: "text-[color:var(--action-ghost-resting)] hover:bg-[var(--action-icon-hover)]",
      },
      size: {
        sm: "h-[var(--size-action-medium)] px-[var(--space-padding-small)]",       // 28
        default: "h-[var(--size-action-large)] px-[var(--space-padding-medium)]",  // 36, the web default
        lg: "h-[var(--size-action-x-large)] px-[var(--space-padding-large)]",      // 48, the native default
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
```

`text-[color:...]` and `border-[color:...]` carry a type hint on purpose: shadcn's `cn()` runs `tailwind-merge`, which cannot tell `text-[var(--x)]` (a color) from `text-sm` (a size) and can drop one of them.

The full version is the registry's `vois-button` item (`registry/vois/button/button.tsx`): the Figma layout (a label frame with a 4px inset at small and 8px at default and large, and centered text, `leadingIcon` and `trailingIcon`), the focus ring, hit area, press scale, a `loading` state with `vois-spinner`, and every state. Install it rather than writing a Button.



## Modals and Dialogs

Modals require specific patterns. Don't skip these.

**Trap focus using `inert`.** When a modal opens, add `inert` to all content outside the modal. This blocks keyboard and screen reader access to background content without manual focus trapping: `[DS-MODAL-001]`

```tsx
// When modal opens
document.getElementById('app-root').setAttribute('inert', '')

// When modal closes
document.getElementById('app-root').removeAttribute('inert')
```

Radix UI Dialog handles this automatically. If you're not using Radix, implement it manually.

How a dialog, a bottom sheet and a full-screen form are built, and the dialog accessibility rules (name, first focus, return focus, Escape), are in `references/overlays.md`.

**Prevent scroll bleed.** Add `overscroll-behavior: contain` to the modal's scrollable container so scrolling inside doesn't scroll the page behind it: `[DS-MODAL-002]`

```css
.modal-content {
  overflow-y: auto;
  overscroll-behavior: contain;
}
```

**Prevent layout shift.** When a modal opens and the page scrollbar disappears, the layout jumps. Fix it with `scrollbar-gutter` on `html`: `[DS-MODAL-003]`

```css
html {
  scrollbar-gutter: stable;
}
```

This reserves space for the scrollbar even when it isn't visible.

## Accordions

Use `interpolate-size: allow-keywords` to animate height from `0` to `auto` without JavaScript measurement:

```css
.accordion-content {
  interpolate-size: allow-keywords;
  height: 0;
  overflow: hidden;
  transition: height 250ms var(--ease-out-quart);
}

.accordion-content[data-open] {
  height: auto;
}
```

This replaces the pattern of measuring scrollHeight in JavaScript and animating to a pixel value.

### Selection controls

| Control | Compact web | Standard web | Native/custom |
| --- | --- | --- | --- |
| Checkbox visual | 18px, the default when nested `[DS-COMPONENT-010]` | 24px | 24px |
| Radio visual | 18px | 22px | 24px |
| Switch track | 32 × 20px | 40 × 24px | 52 × 32px |
| Switch thumb | 14px | 18px | 28px |

Use the full labelled row and a 44px target (48px coarse pointer); do not allow expanded hit areas to overlap. Standard and compact controls preserve enabled, hover, pressed, focus, error and disabled states independently of selection. A control can be focused and invalid at once (keep `aria-invalid` and the message), but it shows one at a time, as every field does (`DS-A11Y-018`): with keyboard focus only the focus ring, and the red again when focus leaves. Error on an empty control: its own edge turns `--border-negative`. Error on a checked checkbox, a selected radio or a switch that is on: a 2px `--border-negative` ring, 2px outside, never on the fill, where red hardly shows. Off switch thumb uses `--icon-state-resting`; on track uses `--switch-on` and its contrasting foreground, `--switch-oncolor`; disabled uses shared disabled roles. `showIO` is optional, false by default on standard/native Switch, ignored on compact; marks are decorative and the accessible name stays stable. Native platform tint may be retained intentionally.
