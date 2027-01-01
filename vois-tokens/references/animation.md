# Animation `[DS-ANIMATION]`

The timing, easing and reduced-motion rules for anything that moves. Every code block here that moves something also handles reduced motion: keep that part when you copy one.

## Contents

- Timing Rules: the limits, and keyboard moves (`DS-ANIMATION-001` to `003`)
- Motion Tokens: names, starter file for CSS and TypeScript, Tailwind v4 (`DS-MOTION-001`)
- Slow Duration, Morph Timing (`DS-MOTION-002`, `003`), Page Transitions
- Tray Container, Context Treatment, Springs, Delight (`DS-MOTION-004` to `007`)
- Error Shake (`DS-ANIMATION-010`)
- Reduced Motion: the full rule, with code (`DS-ANIMATION-004`)
- Easing Rules
- Scale and Origin, Touch and Hover, Tooltips (`DS-ANIMATION-005` to `007`)
- Button Press (`DS-ANIMATION-008`), Using Motion
- GPU Compositing Hints (`DS-ANIMATION-009`)

## Timing Rules

- **UI animations:** under `300ms` as a default. `[DS-ANIMATION-001]`
- **Large elements** (drawers, bottom sheets, modals entering): up to `500ms`. `[DS-ANIMATION-002]`
- **Never animate keyboard-triggered interactions.** Repeated actions feel slower when animated. Keyboard users feel this. The one exception is the error shake after a rejected submit `[DS-ANIMATION-010]`. A single activation that leaves the page, such as Enter on a link, is not a repeated interaction: the page change moves the way the same click would (`DS-MOTION-009`). `[DS-ANIMATION-003]`

## Motion Tokens `[DS-MOTION-001]`

Timing and easing come from motion tokens. Component code never holds a literal duration, `cubic-bezier(...)` curve, or numeric easing array. `[DS-MOTION-001]`

- **Token names:** `--motion-duration-instant`, `--motion-duration-fast`, `--motion-duration-base`, `--motion-duration-slow`, `--motion-duration-spin`, `--motion-ease-standard`, `--motion-ease-emphasized`, `--motion-distance-short`. Values live in your project's token file. If the project has none, start from the file below. The registry's `vois-tokens` item ships these exact values as `motion-tokens.css`.
- **CSS:** `transition-duration: var(--motion-duration-fast);`
- **Tailwind:** `duration-[var(--motion-duration-fast)]`
- **StyleX:** `transitionDuration: "var(--motion-duration-fast)"`
- **Motion (JS):** import durations and easings from `motion-tokens.ts`, below.
- **The token file is the only place literal values may be defined.** A file named `motion-tokens.css`, `.scss`, `.ts`, or `.js` (or `_motion-tokens.scss`) may define `--motion-*` values and duration or easing objects. Usage in that file, such as a `transition` declaration, is still checked, and a file with a `transition={{...}}` JSX prop is treated as a component. `tokens.css` or `my-motion-tokens.ts` are checked like any other file.
- **Named keywords are allowed.** `ease-out` and `linear` follow the Easing Rules table below. The detector checks numbers and `cubic-bezier(...)` only.

### Starter token file

Starting points, to tune side by side in your own product. Copy this to `motion-tokens.css`.

```css
:root {
  --motion-duration-instant: 100ms; /* micro feedback */
  --motion-duration-fast: 150ms;    /* icon morph, number ticker, small crossfades */
  --motion-duration-base: 250ms;    /* label morph, directional, grow-from-trigger */
  --motion-duration-slow: 400ms;    /* large elements only */
  --motion-duration-spin: 800ms;    /* one turn of a looping spinner */
  --motion-ease-standard: cubic-bezier(.165, .84, .44, 1);  /* ease-out-quart */
  --motion-ease-emphasized: cubic-bezier(.23, 1, .32, 1);   /* ease-out-quint */
  --motion-distance-short: 12px;    /* label rise and directional slide */
  --motion-duration-shake: 280ms;   /* one error shake */
  --motion-distance-shake: 6px;     /* first swing of the error shake */
}
```

The TypeScript side of the same tokens, for Motion. Keep the values identical to the CSS file. The registry's `vois-motion-tokens` item ships this file as `lib/motion-tokens.ts`, generated from the same values, and also exports the `MotionBezier` type.

```ts
// motion-tokens.ts (seconds, to match Motion's API)
export const motionDuration = { instant: 0.1, fast: 0.15, base: 0.25, slow: 0.4, spin: 0.8, shake: 0.28 } as const;
type Bezier = [number, number, number, number]; // mutable, so every version of Motion accepts it as `ease`
export const motionEase: { standard: Bezier; emphasized: Bezier } = {
  standard: [0.165, 0.84, 0.44, 1],
  emphasized: [0.23, 1, 0.32, 1],
};
export const motionDistance = { short: 12, shake: 6 } as const; // px, same as the --motion-distance-* tokens
export const motionSpring = {
  standard: { type: "spring", bounce: 0, duration: motionDuration.base },
} as const;
```

`--motion-duration-spin` is one full turn of a looping spinner, such as the registry's `vois-spinner`. It times a loop, not a transition, so the 300ms limit (`[DS-ANIMATION-001]`) does not apply to it. Never use it for anything that moves from one state to another.

`--motion-distance-short` is how far a morph travels. Use one value across the project so travel feels the same everywhere. Start at 12px; 8px to 16px suits most UIs. It stays small next to the element that moves, never the full width. If the token is missing, the element does not travel.

### Tailwind v4 notes

- `--ease-*`, `--default-transition-duration` and `--default-transition-timing-function` are theme variables. Set them in `@theme` and a plain `transition`, `ease-out` and `ease-in-out` use your tokens.
- There is no `--duration-*` theme namespace. A class such as `duration-fast` generates no CSS and raises no error, so the element falls back to the default duration. Write `duration-[var(--motion-duration-fast)]`.
- Do not trust a class name. After a build, read the element's computed `transition-duration` in a browser.

## Slow Duration `[DS-MOTION-002]`

The slow duration token is for large elements only: drawers, sheets, and modals entering. It can run up to 500ms `[DS-ANIMATION-002]`. Every other UI animation stays under 300ms `[DS-ANIMATION-001]`, whichever token it uses. No detector checks this; it is a judgment call.

## Morph Timing `[DS-MOTION-003]`

A morph runs inside one duration token. The old content leaves while the new content arrives, and the parts that stay move to their new places during the same token. Never run "out" for one token and then "in" for another. Two tokens in sequence double the time: `--motion-duration-base` out plus base in is 500ms, which breaks `[DS-ANIMATION-001]`.

## Page Transitions

A page or route change has its own rules: only the content area moves, direction comes from the destination, slow pages fade, shared elements stay few and unique, and every navigation resets scroll, focus and title. They live in `references/page-transitions.md` (`[DS-MOTION-008]` to `[DS-MOTION-012]`), with a Next.js App Router recipe.

A pane that a person resizes by dragging its divider follows the pointer with no transition at all, and a keyboard step lands at once. A collapse or reset from a button may animate. That is in `references/resizable-panels.md` `[DS-SPLIT-007]`.

## Tray Container `[DS-MOTION-004]`

A tray is a persistent bottom container that shows one step at a time. It is one element. Steps swap inside it and its height follows the new step. It never unmounts between steps, or the user sees a new sheet each time instead of one sheet that changed. The spec is `vois-components/references/motion-tray.md`.

## Context Treatment `[DS-MOTION-005]`

When a shared element travels between views, the content it leaves behind may dim and blur so the eye follows the traveller. The blur never exceeds the value in `[DS-SURFACE-014]`, and the travelling element is never blurred. Under reduced motion there is no blur and no dim ramp. The spec is `vois-components/references/motion-context.md` (Shared element context).

## Springs and Interruption `[DS-MOTION-006]`

Springs are allowed on the web when `bounce` is `0` and the duration comes from a motion token. Use `motionSpring.standard` from `motion-tokens.ts`. The CSS side keeps `--motion-ease-standard`, because CSS has no spring. No component holds a spring number of its own (`[DS-MOTION-001]`).

A transition that is retargeted while it runs, such as a tray that is dismissed halfway through opening, continues from its current position and velocity. It does not jump back to the start. This is what makes motion feel continuous when the user acts during it.

## Delight `[DS-MOTION-007]`

Delight is motion that goes beyond orientation or feedback: an easter egg, a particle burst, a looping shimmer. It follows the tiers in `vois-patterns/references/motion.md`. For any tier:

- It never gates the task. The user can act and navigate while it plays.
- It never carries meaning alone. A still frame says the same thing.
- A loop pauses under `prefers-reduced-motion` and while the page is hidden. A one-off effect is absent under reduced motion, not replaced.
- Nothing flashes more than three times a second.
- An occasion-level effect (confetti, a long sequence) plays once and can be skipped.
- Text inside an easter egg goes through `righter`, and humor never appears in an error.

## Error Shake `[DS-ANIMATION-010]`

A short horizontal shake says "that was rejected". Use it only after a rejected submit or a server rejection, such as a wrong PIN. Never shake while the user types or on blur. Shake only the first invalid field, which also takes focus, and shake the element that owns the visible border. It runs the same for a pointer submit and an Enter submit, because it answers the result and does not decorate the key press. This is the one exception to `[DS-ANIMATION-003]`.

The shake is never the only signal. The message stays until the value is fixed, with no timed revert. The field sets `aria-invalid` and links the message with `aria-describedby`. The shaken field has focus, so it shows the focus look: the ring and the active edge, no red. Its error border shows when focus leaves, if the value is still wrong, and the other invalid fields show theirs at once (`DS-A11Y-018`). Under reduced motion there is no shake, and everything else stays.

```css
@media (prefers-reduced-motion: no-preference) {
  [data-shake] { animation: error-shake var(--motion-duration-shake) var(--motion-ease-emphasized); }
}
@keyframes error-shake {
  0%, 100% { translate: 0; }
  28.57%   { translate: var(--motion-distance-shake); }
  57.14%   { translate: calc(var(--motion-distance-shake) * -1); }
  78.57%   { translate: calc(var(--motion-distance-shake) * 2 / 3); }
}
```

The easing applies to each leg between keyframes. To replay, remove `data-shake`, force a reflow, and add it again. Remove it on `animationend`. Do not remount the input, which loses focus and the caret.

## Reduced Motion `[DS-ANIMATION-004]`

Always respect `prefers-reduced-motion`. What makes people ill is things travelling across the screen, not things changing. So remove the movement and keep the change visible. Under `prefers-reduced-motion: reduce`:

- **Nothing moves.** No slide, travel, scale, rotation, parallax, zoom, blur ramp or layout animation.
- **Nothing cuts.** A change that would have moved crossfades in place instead: opacity only, over `--motion-duration-fast` with `--motion-ease-standard`. A hard cut makes the eye hunt for what changed. An exit that already fades out on `--motion-duration-instant` keeps that token: drop its movement and leave its timing.
- **Changes that do not move keep their timing.** Opacity and color (text, fill, border, background) run on their usual token, which already stays under the `[DS-ANIMATION-001]` limit. A `box-shadow` is not a color change (a ring can grow, a shadow can spread), so a transition that lists it keeps only its color properties: `transition-[background-color,box-shadow] motion-reduce:transition-[background-color]`.
- **Input-driven changes stay instant.** Anything that follows a finger (a drag, a scrub), a keyboard move `[DS-ANIMATION-003]`, a value that updates faster than the fade can finish, or a small part that marks a control's new state right where the person pressed it (a switch thumb, a disclosure chevron). A fade there only trails the input; the control's color still eases.
- **Loops stop** `[DS-MOTION-007]`. A loading indicator stays on screen with its label: a spinner's arc stops turning and an indeterminate bar shows a still fill. A determinate bar still shows each new value, with its fill set to the value and no transition.

Build the fade as the default and add movement only for people who have not asked for less. Writing it the other way round (move by default, strip it under `reduce`) is how fades get stripped too.

```css
/* Everyone gets the fade. */
.panel {
  transition: opacity var(--motion-duration-fast) var(--motion-ease-standard);
}
.panel[data-state="closed"] { opacity: 0; }

/* Movement only when the person has not asked for less. */
@media (prefers-reduced-motion: no-preference) {
  .panel {
    transition:
      opacity var(--motion-duration-base) var(--motion-ease-standard),
      transform var(--motion-duration-base) var(--motion-ease-standard);
  }
  .panel[data-state="closed"] { transform: translateY(var(--motion-distance-short)); }
}
```

Tailwind: put the movement and its timing behind `motion-safe:`, and leave the fade unprefixed. In v4, `translate-y-*` sets the `translate` property, so transition `translate`, not `transform`.

```tsx
<div className="transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] data-[state=closed]:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-[var(--motion-duration-base)] motion-safe:data-[state=closed]:translate-y-[var(--motion-distance-short)]" />
```

In Motion, call the hook, drop the travel and shorten the fade:

```tsx
import { motion, useReducedMotion } from "motion/react"
import { motionDistance, motionDuration, motionEase } from "./motion-tokens"

const shouldReduce = useReducedMotion()

<motion.div
  initial={{ opacity: 0, y: shouldReduce ? 0 : motionDistance.short }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: shouldReduce ? motionDuration.fast : motionDuration.base, ease: motionEase.standard }}
/>
```

`<MotionConfig reducedMotion="user">` also works: Motion then skips transform and layout animations under it and keeps opacity and color, which is this rule. The fade keeps the component's own duration, so use the hook where it should be the fast token. `DS-ANIMATION-004` accepts the hook or the config in the same file.

**Do not use a global kill switch** that sets every `animation-duration` and `transition-duration` to `0.01ms` under `reduce`. It turns every fade into a cut, the crossfade above included, and it only reaches CSS, so a Motion animation still travels unless its own code checks. Replace it with the pattern above. The detector counts such a block as handling and does not flag it, so a reviewer has to.

## Easing Rules

| Easing | When to use |
|--------|-------------|
| `ease-out` | Button clicks, taps, component interactions |
| `ease-in-out` | Elements that change state while staying on screen (progress bars, toggles) |
| `linear` | Constant-speed loops only: marquees, spinners, hold-to-delete |
| `ease` | Subtle ambient animations: toasts, notifications |

More curves, for a project that needs one the starter file lacks. Define it once in your motion token file, and have components reference it by name. The first two are the starter file's `--motion-ease-standard` and `--motion-ease-emphasized`, so use those names where the project has them.

```css
:root {
  --ease-out-quart: cubic-bezier(.165, .84, .44, 1);
  --ease-out-quint: cubic-bezier(.23, 1, .32, 1);
  --ease-out-expo: cubic-bezier(.19, 1, .22, 1);
  --ease-in-out-quart: cubic-bezier(.77, 0, .175, 1);
  --ease-in-out-quint: cubic-bezier(.86, 0, .07, 1);
  --ease-in-out-expo: cubic-bezier(1, 0, 0, 1);
}
```

## Scale and Origin

- **Never animate from `scale(0)`.** Start at `0.9` or higher. Zero-scale animations feel mechanical. The one exception is an icon swap, which follows `[DS-SURFACE-014]`. `[DS-ANIMATION-005]`
- **Set `transform-origin` to the trigger point.** A dropdown expands from the button that opened it. A tooltip appears from the element it describes. The default `center` is wrong in most cases. `[DS-ANIMATION-006]`

```css
.dropdown {
  transform-origin: top center;
  animation: dropdown-fade var(--motion-duration-fast) var(--motion-ease-standard);
}
/* It grows only when the person has not asked for less motion. */
@media (prefers-reduced-motion: no-preference) {
  .dropdown { animation: dropdown-grow var(--motion-duration-fast) var(--motion-ease-emphasized); }
}
@keyframes dropdown-fade { from { opacity: 0; } }
@keyframes dropdown-grow { from { opacity: 0; scale: 0.95; } }
```

## Touch and Hover

Guard hover effects so they don't stick on touch devices. `[DS-ANIMATION-007]`

Tailwind v4's `hover:` modifier does this automatically: it only fires on devices that support hover, no manual guard needed. In raw CSS, or with a StyleX `:hover` key (which has no built-in gate), write the guard yourself. A hover that moves or scales also needs the reduced-motion condition `[DS-ANIMATION-004]`. One that only changes color does not.

```css
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .card:hover { transform: scale(1.02); }
}
```

```ts
// StyleX: the same guard, as conditions on the property
const styles = stylex.create({
  card: {
    transform: {
      default: null,
      "@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)": {
        default: null,
        ":hover": "scale(1.02)",
      },
    },
  },
});
```

## Tooltips

- First appearance: slight delay before showing (prevents accidental activation).
- Moving between tooltips: no delay. The short fade still plays: Radix marks a skip-delay open and a keyboard-focus open the same way, so a component cannot drop the animation for one without the other.

## Button Press `[DS-ANIMATION-008]`

Use `scale(0.96)` on press. Never go below `0.95`: anything smaller reads as exaggerated rather than tactile. Scale for a pointer press only. Under reduced motion `[DS-ANIMATION-004]`, and for a press from the keyboard `[DS-ANIMATION-003]`, the pressed color alone shows the press.

```css
button { transition: scale var(--motion-duration-fast) ease-out; }
@media (prefers-reduced-motion: no-preference) {
  button:active:not(:focus-visible) { scale: 0.96; }
}
```

```tsx
<button className="transition-transform duration-[var(--motion-duration-fast)] ease-out motion-safe:[&:active:not(:focus-visible)]:scale-[0.96]">
  Click me
</button>
```

```ts
// StyleX
const styles = stylex.create({
  button: {
    transitionProperty: "scale",
    transitionDuration: "var(--motion-duration-fast)",
    transitionTimingFunction: "ease-out",
    scale: {
      default: null,
      "@media (prefers-reduced-motion: no-preference)": {
        default: null,
        ":active:not(:focus-visible)": 0.96,
      },
    },
  },
});
```

Not every button needs this. Add a `static` prop to disable it on buttons where the motion would be distracting (e.g. inside a list with frequent clicks).

## Using Motion

Start from the Motion example under Reduced Motion. For something that grows instead of travelling, keep the hook and both durations, and swap `y` for scale:

```tsx
  initial={{ opacity: 0, scale: shouldReduce ? 1 : 0.95 }}
  animate={{ opacity: 1, scale: 1 }}
```

`motionDuration`, `motionEase` and `motionSpring` come from `motion-tokens.ts`. No bounce, ever (`bounce` is `0`). Prefer the cubic-bezier tokens. Reach for `motionSpring.standard` when the motion can be interrupted or follows a gesture, because a spring keeps its velocity when it is retargeted `[DS-MOTION-006]`.

## GPU Compositing Hints `[DS-ANIMATION-009]`

`will-change` gives an element its own GPU layer before it first animates, which avoids a one-frame stutter (most visible in Safari). It only helps properties the GPU can composite: `transform`, `opacity`, `filter`, `clip-path`. It does nothing for `width`, `height`, `top`, `left`, `background`, `border` or `color`, which the GPU can't composite.

```css
/* Good */
.animated-card { will-change: transform, opacity; }

/* Bad: never */
.animated-card { will-change: all; }
.animated-card { will-change: background-color, padding; } /* doesn't help */
```

Add it only when you actually notice first-frame stutter, not preemptively on every animated element: each layer costs memory.
