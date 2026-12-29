# Shape: corners as a behavior

Don't make every corner a number. Choose a shape role first, then let the role decide the CSS. The roles are tokens (`--shape-*`), and each one is a behavior: a multiple of the base, a radius that grows with the surface, an elliptical corner, a capsule or a circle.

The registry's `vois-tokens` item ships them in `shape-tokens.css`, generated from `registry/source/shape.json`. `--shape-base` points at the Figma control radius (`--radius-buttons-and-controls`), so it follows Figma. The rest is worked out from it in code, because Figma radius variables can only hold numbers.

## The roles `[DS-SHAPE-001]`

Pick the role before the number. Ask what the thing is, how big it gets, whether it is structural UI or visual content, and whether its curve should stay the same or scale with it. Then use, in this order:

1. The project's existing component, with the shape it already has.
2. An existing shape role.
3. A contextual adjustment within that role (for example, the concentric rule below).
4. A new value, only when nothing above fits. Then name the missing role instead of writing a one-off number `[DS-SHAPE-005]`.

| Role | Behavior | Default value | For |
|---|---|---|---|
| `--shape-sharp` | fixed | `0` | full-bleed media, table cells, edge-to-edge bars |
| `--shape-subtle` | base × 1 | 6 | inputs, selects, other fixed-radius controls |
| `--shape-rounded` | base × 2 | 12 | menus, popovers, small cards |
| `--shape-soft` | base × 4 | 24 | dialogs, sheets, large cards |
| `--shape-pill` | capsule | `9999px` | tags, chips, pill tabs, segmented controls, status dots |
| `--shape-circle` | circle | `50%` | avatars, radio dots, round icon buttons |
| `--shape-responsive-soft` | linear, capped | base × short side ÷ 36, at most 36 | hero media, device frames, image-led and promo tiles |
| `--shape-responsive-elliptical` | elliptical | `4% / 6%` | a distinctive media surface, where elliptical corners are intended |

These roles come from the registry (`shape-tokens.css`), not from Figma: the MCP serves Figma variables, so it has the `--radius-*` value the base points at, but not the roles themselves.

## One base, one formula `[DS-SHAPE-010]`

```
radius = base × min(size ÷ 36, 6)
```

The base is `--shape-base` (6). 36 is the default control height, so a default control gets exactly the base. Size is the visible height for controls, and the short side for a sized surface.

| Size | 28 | 36 | 48 | 100 | 144 | 216 and up |
|---|---|---|---|---|---|---|
| Radius at base 6 | 4.7 | 6 | 8 | 16.7 | 24 | 36 |

CSS can only work this out when the size is set by layout, not by content. A dialog, menu or content card can't read its own height, so it uses a fixed multiple instead: `--shape-rounded` (2×) or `--shape-soft` (4×). Pill and circle are already set by height and are not scaled. Set `--shape-base` on `:root`: the other roles resolve there, so overriding it on a subtree changes nothing.

## Control shapes `[DS-SHAPE-002]`

Inputs and selects keep the fixed control radius (`--shape-subtle`). Rectangular Buttons follow the height-based rule below. Use `--shape-pill` for things whose height sets the curve: tags, chips, pill tabs, segmented controls and status indicators. Use `--shape-circle` for avatars and round icon buttons. Don't turn a button or input into a pill unless the project's component already is one.

## Button radius scales with visible height `[DS-SHAPE-008]`

Rectangular Buttons use `radius = base radius × visible height ÷ default Button height`. Set `--shape-button-base` to the radius you want on the default Button. It defaults to `--shape-base`. A 12 px base at the 36 px default height produces about 9.33 px at 28 px, 12 px at 36 px, and 16 px at 48 px.

Use the same ratio for non-circular icon buttons, including their larger coarse-pointer sizes. Exclude invisible hit-area extensions from the calculation. Circular buttons stay round. Joined button groups square off the shared corners and retain the scaled radius at their ends.

The focus ring follows the resolved button corners. For an outer ring, the ring’s inner radius is the button radius plus the focus offset, and its outer radius adds the ring width. Use the browser outline with the focus width and offset tokens so both edges stay concentric. See `[DS-SURFACE-001]`.

## Attached tab corners scale with visible height `[DS-SHAPE-009]`

Use this shape for horizontal tabs whose selected trigger visually joins the panel below. Pill and underline variants keep their own shapes.

- Resolve one radius for the selected tab's convex top corners and concave base curves. Use `radius = base radius × visible tab height ÷ default visible tab height`. Set the base radius from the intended shape role at the default tab size. A 12 px base at a 36 px reference height gives 10 px at 30 px and 16 px at 48 px. These are example dimensions. Use the variant's actual default height and exclude any invisible hit-area extension. Cap the result at half the trigger width and at the visible trigger height.
- Square off the selected trigger's bottom corners. On each side with room for a curve, place a decorative square of side `radius` immediately outside the trigger, bottom-aligned with it. Subtract a quarter-circle of that radius centered at the square's top corner farthest from the trigger. On the web, mirrored radial gradients on pointer-transparent pseudo-elements can draw the cutouts.
- Join the trigger and panel into one painted surface. Use the same fill and edge tokens on the trigger, curves and panel. If the variant has a stroke, match its width along the curve, and suppress the panel's top stroke beneath the selected trigger so a line never crosses the join.
- Reserve room for the curves beside neighboring tabs. When the selected tab sits flush with an inline edge of the panel, omit the curve on that side and square the panel's corresponding top corner so the outside edges line up. Apply this at either edge in either reading direction.
- Keep keyboard focus visible and unclipped on the trigger. The curves follow selection and sit outside the interactive hit area.

## Sized visual surfaces scale `[DS-SHAPE-003]`

For hero media, device and browser frames, image-led cards and editorial tiles, use `--shape-responsive-soft`. It applies the formula to the short side of the nearest size container. Give the wrapper `container-type: size` and a set height or aspect ratio, and put the radius on the surface inside it. With `inline-size` containment alone, the height side of `cqmin` falls back to the viewport and the corner comes out wrong.

```tsx
<div className="aspect-[3/2] [container-type:size]">
  <img className="size-full rounded-[var(--shape-responsive-soft)] object-cover" src={src} alt={alt} />
</div>
```

A browser without CSS trig functions gets the base radius. Surfaces whose height comes from their content (dialogs, menus, standard cards) keep a multiple role, even when they are large.

## Elliptical only on purpose `[DS-SHAPE-004]`

`--shape-responsive-elliptical` is a percentage per axis: 4% of the width across, 6% of the height down. It is round on a 3:2 box and elliptical on any other shape. Use it only where an elliptical corner is the intent, on a distinctive media surface. For "round, but bigger on bigger things", use `--shape-responsive-soft`.

## No one-off radii `[DS-SHAPE-005]`

Never write a radius because it "looks right" (`rounded-[19px]`, `border-radius: 19px`). Use a role, or a `--radius-*` or `--radii-*` token inside a role. If no role fits, say which role is missing and why, rather than adding another number.

## Nesting `[DS-SHAPE-006]`

The concentric rule (`[DS-SURFACE-RADIUS]`, outer = inner + border width + padding) applies between fixed roles. Inside a size-scaled, elliptical or capsule parent, there is no single number to subtract from, so pick the child's role on its own.

## Continuous corners `[DS-SHAPE-007]`

On the soft and responsive roles, add continuous (squircle) corners as an enhancement where the browser supports them: `supports-[corner-shape:squircle]:[corner-shape:squircle]` in Tailwind, or `@supports (corner-shape: squircle) { corner-shape: squircle; }` in CSS. Browsers without `corner-shape` keep the round corner, and the layout doesn't change. Don't add it to controls, pills or circles: on a capsule it changes the shape itself.

`squircle` is the same as `superellipse(2)`. To tune the smoothing on one surface, write `corner-shape: superellipse(n)` with `n` from 1 to 4:

| `n` | Corner |
|---|---|
| 1 | The plain round corner. No change, so don't write it. |
| 1.5 | A little smoother than round. |
| 2 | `squircle`. The default. |
| 3 to 4 | Clearly squarer. Use it only when the surface should look boxy. |

Keep `n` inside that range. `n` below 1 gives a bevel (0) or a scooped, concave corner (negative). `n` above 4 is close to a square corner and loses the radius. Never use `infinity` or `-infinity`. The same support check covers `superellipse()`: `supports-[corner-shape:squircle]:[corner-shape:superellipse(1.5)]` in Tailwind.

`corner-shape` only changes the curve. The border, the shadow and the focus outline follow it (checked in Chromium 153), and the box size doesn't change.
