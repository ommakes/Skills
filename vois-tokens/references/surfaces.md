# Surfaces and Motion Polish `[DS-SURFACE]`

Detail-level rules for nested surfaces, optical alignment, image treatment, and animation choreography. These are the things that separate "functional" from "feels considered." Read this alongside `animation.md` — that file owns timing/easing, this file owns the visual and structural rules.

---

## Concentric Border Radius `[DS-SURFACE-RADIUS]`

When two rounded corners are close together, keep the gap even by subtracting both the outer border width and the padding from the outer radius. Clamp the result at zero. `[DS-SURFACE-001]`

```
innerRadius = max(0, outerRadius - outerBorderWidth - padding)
```

A 12 px popover with a 1 px border and 4 px padding gives its nested control a 7 px radius. Use this formula only where a corner follows a fixed-radius parent. For an offset Button focus ring, the button is the inner shape. Add the focus offset to its resolved radius for the ring’s inner edge, then add the ring width for the outer edge. The browser outline follows the button corners (`DS-SHAPE-008`).

At roughly 16 px of total separation, a nested control keeps its own radius. For other nested surfaces, choose their radii independently when the padding exceeds 24 px. `[DS-SURFACE-002]` For size-scaled, elliptical, or capsule parents, choose the child's shape role independently (`references/shape.md`, `[DS-SHAPE-006]`).

```css
/* Good — concentric */
.card { border-radius: 20px; padding: 8px; }   /* 12 + 8 */
.card-inner { border-radius: 12px; }

/* Bad — same radius on both */
.card { border-radius: 12px; padding: 8px; }
.card-inner { border-radius: 12px; }
```

```tsx
// Tailwind
<div className="rounded-2xl p-2">      {/* 16px radius, 8px padding */}
  <div className="rounded-lg">         {/* 8px = 16 - 8 ✓ */}
    ...
  </div>
</div>
```

```ts
// StyleX — same math, expressed as style keys
const styles = stylex.create({
  outer: { borderRadius: 16, padding: 8 },
  inner: { borderRadius: 8 },              // 8 = 16 - 8 ✓
});
```

---

## Optical Over Geometric Alignment `[DS-SURFACE-ALIGN]`

When geometric centering looks wrong, align optically instead. `[DS-SURFACE-003]`

**Buttons with text + icon:** use less padding on the icon side, by the label inset. In the Vois Button the label sits in its own frame, and the icon sits outside it. The label's inset is `--space-padding-2x-small` (4px) at the small size and `--space-padding-x-small` (8px) at default and large. The container padding is 8px at every size, so the text side is 12, 16 and 16. So `icon-side padding = text-side padding - inset`, and the gap between the icon and the text is the inset. The Button's `leadingIcon` and `trailingIcon` already do this. Copy it only in a button you build by hand. The icon box has empty space inside it, which is why the icon side needs less. `[DS-SURFACE-004]`

```tsx
{/* default size: container 8, label inset 8 */}
<button className="flex items-center gap-0 px-[var(--space-padding-x-small)]">
  <span className="px-[var(--space-padding-x-small)]">Continue</span>
  <ArrowRightIcon />
</button>
```

**Play button triangles:** the geometric center of a triangle is not its visual center. Shift right ~2px. `[DS-SURFACE-005]`

**Asymmetric icons** (stars, arrows, carets): fix the SVG's `viewBox`/path directly if possible, so no compensating margin is needed in component code. Fall back to a small margin only if you can't touch the SVG. `[DS-SURFACE-006]`

---

## Shadows Over Borders for Depth `[DS-SURFACE-SHADOW]`

For cards, containers, and bordered buttons that exist to show **depth or elevation**, prefer a layered `box-shadow` over a solid `border`. Shadows use transparency so they adapt to any background color or image; solid border colors only look right on the background they were tuned for. `[DS-SURFACE-007]`

The example below shows how a shadow works as an edge. In Vois components use the tier tokens, not these literals (`DS-ELEVATION-007`). Which tier to use, and how dark mode changes it, is in `references/elevation.md` (`DS-ELEVATION-003` to `-012`). The dark ring-only example is a zero-blur hairline, which `DS-ELEVATION-005` allows as the border part of a dark surface.

**Do not apply this to dividers** (`border-b`, `border-t`, list separators) or anything whose job is layout separation, not depth. Those stay as borders. `[DS-SURFACE-008]`

```css
/* Light mode — three-layer shadow acting as a 1px border + lift + ambient depth */
:root {
  --shadow-border:
    0px 0px 0px 1px rgba(0, 0, 0, 0.06),
    0px 1px 2px -1px rgba(0, 0, 0, 0.06),
    0px 2px 4px 0px rgba(0, 0, 0, 0.04);
  --shadow-border-hover:
    0px 0px 0px 1px rgba(0, 0, 0, 0.08),
    0px 1px 2px -1px rgba(0, 0, 0, 0.08),
    0px 2px 4px 0px rgba(0, 0, 0, 0.06);
}

/* Dark mode — simplify to one ring, layered depth isn't visible on dark backgrounds */
.dark {
  --shadow-border: 0 0 0 1px rgba(255, 255, 255, 0.08);
  --shadow-border-hover: 0 0 0 1px rgba(255, 255, 255, 0.13);
}
```

```css
.card {
  box-shadow: var(--shadow-border);
  transition-property: box-shadow;
  transition-duration: var(--motion-duration-fast);
  transition-timing-function: var(--motion-ease-standard);
}
.card:hover { box-shadow: var(--shadow-border-hover); }
```

| Use shadows | Use borders |
|---|---|
| Cards, containers with depth | Dividers between list items |
| Buttons with bordered styles | Table cell boundaries |
| Elevated elements (dropdowns, modals) | Form input outlines (accessibility) |
| Elements sitting on varied/image backgrounds | Hairline separators in dense UI |

---

### No decorative borders

Do not put a border around a section or a page container as decoration. Use spacing or a surface to group. A border is for a control, or for a boundary the reader needs. `[DS-SURFACE-015]`

## Image Outlines `[DS-SURFACE-IMAGE]`

Add a subtle `1px` outline to images for consistent depth, especially in systems that already use borders/shadows elsewhere. `[DS-SURFACE-009]`

Color is non-negotiable:
- Light mode: pure black, `rgba(0, 0, 0, 0.1)`
- Dark mode: pure white, `rgba(255, 255, 255, 0.1)`
- Never use a near-black/near-white from the palette (slate-900, zinc-900, `#0a0a0a`, etc.) and never match it to the accent/ink color. A tinted outline picks up the surface color underneath and reads as dirt on the image edge. `[DS-SURFACE-010]`

```tsx
<img
  className="outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
  src={src}
  alt={alt}
/>
```

Use `outline` (not `border`) — it doesn't affect layout, and `-outline-offset-1` keeps it inset so the image stays its intended size.

---

## Enter Animations: Split and Stagger `[DS-SURFACE-ENTER]`

Don't animate one large container on enter. Split into semantic chunks (title, description, actions) and stagger with ~100ms delay between groups. For titles, splitting into individual words with ~80ms stagger reads even better, but isn't required for routine UI. `[DS-SURFACE-011]`

Combine `opacity`, `blur`, and `translateY` for the enter effect — not just opacity alone.

```tsx
import { motionDistance, motionDuration } from "./motion-tokens"; // see animation.md

<motion.div
  initial="hidden"
  animate="visible"
  variants={{ visible: { transition: { staggerChildren: motionDuration.instant } } }}
>
  <motion.h1 variants={{
    hidden: { opacity: 0, y: motionDistance.short, filter: "blur(4px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
  }}>
    Welcome
  </motion.h1>
  {/* repeat per chunk */}
</motion.div>
```

The gap between chunks is the `instant` duration token (100ms). There is no separate stagger token, so a project that wants a different gap adds one to `motion-tokens.ts` instead of typing a number here.

Use `initial={false}` on `AnimatePresence` to skip enter animations on first page load for elements already in their default state (icon swaps, tabs, toggles). Don't apply it to staged page-hero entrances that depend on the `initial` prop to fire at all — verify on a hard refresh. `[DS-SURFACE-012]`

---

## Exit Animations: Stay Subtle `[DS-SURFACE-EXIT]`

Exits should be softer than enters — the user's attention is already moving to the next thing. `[DS-SURFACE-013]`

- Use a small fixed `translateY` (`-motionDistance.short`), not the full container height.
- Exit duration should be shorter than enter duration (the fast token against the base token).
- Keep a little directional movement so it doesn't just vanish — `display: none` with no animation feels broken.
- Only use a full slide-out (`x: "-100%"`) when spatial context actually matters, like a card returning to a list.

```tsx
import { motionDistance, motionDuration, motionEase } from "./motion-tokens";

<motion.div
  exit={{ opacity: 0, y: -motionDistance.short, filter: "blur(4px)", transition: { duration: motionDuration.fast, ease: motionEase.standard } }}
>
  {content}
</motion.div>
```

---

## Contextual Icon Transitions `[DS-SURFACE-ICON]`

When an icon swaps state (play→pause, like→liked, hover-revealed actions), animate `opacity` + `scale` + `blur` instead of toggling visibility. Use exactly these values — don't deviate: `[DS-SURFACE-014]`

- `scale`: `0.25` → `1` (never `0.5` or `0.6`)
- `opacity`: `0` → `1`
- `filter`: `blur(4px)` → `blur(0px)`
- Motion transition: `motionSpring.standard` from `motion-tokens.ts` (`bounce` is always `0`, the duration is the base token). No spring number of your own `[DS-MOTION-006]`

```tsx
// Motion — check package.json for motion/framer-motion first
import { motionSpring } from "./motion-tokens";

<AnimatePresence mode="popLayout" initial={false}>
  <motion.span
    key={isActive ? "active" : "inactive"}
    initial={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
    exit={{ opacity: 0, scale: 0.25, filter: "blur(4px)" }}
    transition={motionSpring.standard}
  >
    <Icon />
  </motion.span>
</AnimatePresence>
```

Under `prefers-reduced-motion`, drop the scale and the blur and keep the opacity crossfade, over `--motion-duration-fast` with `--motion-ease-standard` (`DS-ANIMATION-004`). The icon still changes visibly; it just does not grow.

This is the crossfade for an icon swap that has no declared pair. A declared pair, such as `menu` to `close` or `close` to `back`, rotates one shared icon instead. That spec is in `vois-components/references/motion-morphs.md`, section 4. Decide with the pair list there first, and use this rule for everything else.

If the project has no Motion dependency, don't add one just for this. Keep both icons in the DOM (one absolutely positioned over the other) and cross-fade with CSS using `var(--motion-ease-standard)` over `var(--motion-duration-base)` as the spring approximation — this still gets enter and exit since neither icon ever unmounts.

| Animate | Don't animate |
|---|---|
| Icons appearing on hover (action buttons) | Static navigation icons |
| State-change icons | Decorative icons |
| Icons in contextual toolbars | Icons that are always visible |

### Recessed surfaces

`--bg-recessed` aliases Black A0-5 in light and White A1 in dark. It follows the parent surface and is not an elevation tier. Pair interactive recessed surfaces with the functional `--border-interactive` unless a contextual alternative passes DS-A11Y-004. `--bg-recessed-strong` aliases Black A2 / White A4 for neutral segmented tracks. White selected knobs use existing Base elevation, which is transparent in dark. Existing elevation tiers and scrims are unchanged.
