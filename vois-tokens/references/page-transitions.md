# Page Transitions `[DS-MOTION-008]` to `[DS-MOTION-012]`

How a page change moves: what moves, which way, when to fade instead, how many elements may travel, and what the app has to do after every navigation. The timing, easing and reduced-motion rules in `references/animation.md` still apply. A page transition is one more morph, so it runs inside one duration token `[DS-MOTION-003]`.

## Contents

- Only the content area moves (`DS-MOTION-008`)
- Direction comes from the destination: forward, back, peers, over its parent, no relation, and the timing (`DS-MOTION-009`)
- Slow pages fade: the 100ms line, loading states (`DS-MOTION-010`)
- Shared elements: few and unique (`DS-MOTION-011`)
- Navigation upkeep: scroll, focus and title (`DS-MOTION-012`)
- Next.js App Router recipe: link types, the page wrapper, the chrome, the CSS, a shared element, upkeep

## Only the content area moves `[DS-MOTION-008]`

The header, sidebar, tab bar and any other app chrome stay exactly where they are. They do not slide, scale or fade with the page. Chrome is the fixed point the eye measures the move against. A change inside the chrome, such as the active nav item, is a color change and keeps its usual timing.

Wrap only the region that changes from page to page. In the Next.js App Router that is the page, never the layout. The layout holds the chrome, and it stays mounted across navigations, so a wrapper there either never animates or moves the chrome with the page.

When the browser captures the page for a view transition, give each piece of chrome its own `view-transition-name` and switch its animations off, so it is not part of the moving snapshot. The recipe below does this.

## Direction comes from the destination `[DS-MOTION-009]`

Where the user is going sets the direction. The user should be able to tell from the motion alone whether they went in or came out.

- **Forward**, one level deeper or to the next step: the new page enters from the inline end (the right in a left-to-right language) and the old page leaves toward the start.
- **Back**, up a level or to the previous step: the exact mirror of forward.
- **Peers** such as route tabs or segments: by their order. A later tab enters from the end, an earlier one from the start, as `vois-components/references/motion-morphs.md` (Directional transition) says. A tab move made with the arrow keys swaps at once `[DS-ANIMATION-003]`. Enter on a link or a tab is one activation, not a repeated move, so it moves the way a click does.
- **Over its parent**: a view that opens over the page it came from, such as a detail sheet or a route shown as a modal, enters the way its container does (`references/overlays.md`). The parent stays still behind it. Closing it reverses the entrance.
- **No relation**, such as a jump to another top-level section or a link from search: a crossfade. A slide would claim a relation that is not there.
- Right-to-left languages flip the inline direction.

The page slides along its axis by `--motion-distance-short`, a small fraction of its width, and fades while it does. With the MOTION dial at 1 to 3, which allows no travel, every page change is a crossfade. It never scales and never blurs. Growing and shrinking is the job of a shared element, and a blurred page is hard to read. The one exception is the context treatment in `[DS-MOTION-005]`: while a shared element travels, the page it leaves behind may dim and blur up to the `[DS-SURFACE-014]` value. The new page is never blurred.

Timing follows `references/animation.md`. The new page slides and fades in on `--motion-duration-base`. The old page fades out on `--motion-duration-instant` and moves on the same clock, so the two overlap and the move takes one token. A route tab bar, which the user changes often, uses `--motion-duration-fast`. Easing is `--motion-ease-standard`.

Under `prefers-reduced-motion: reduce` nothing slides. Every page change, whatever its direction, is a crossfade in place over `--motion-duration-fast`, and the old page keeps its `--motion-duration-instant` fade `[DS-ANIMATION-004]`.

## Slow pages fade `[DS-MOTION-010]`

A slide only works when the next page is ready to show. If it cannot render within about 100ms of the tap (its data is not cached or prefetched, so a loading state would show), fade instead of slide, and show the loading state at the destination.

- Never hold the old page on screen while the network answers so that the slide can play once data arrives. The user taps and nothing happens.
- Never start a slide and then pause it halfway while the page loads.
- The skeleton or loading state appears at once, and the real content fades in over it when it arrives (`[DS-A11Y-037]` covers how it is announced). Build the skeleton with skullet, so it takes the exact space of the content and the reveal moves nothing (`vois-components`, Skeletons).
- So a link to a route that usually needs more than about 100ms carries no direction, and the whole move is the fade.

## Shared elements: few and unique `[DS-MOTION-011]`

A shared element is one that exists on both pages and travels from its old place to its new one, such as a thumbnail that becomes the hero image. `vois-components/references/motion-morphs.md` (Shared element transfer) and `vois-components/references/motion-context.md` (Shared element context) say how it moves. For a page change:

- One shared element travels per navigation, or two when they read as a pair, such as an amount and its unit (`motion-context.md`, One at a time). Never more than three named elements that change between the pages, even when some only crossfade in place: past that the eye cannot follow any of them. Anchored chrome does not count, because it does not change.
- Every name is unique on the page at the moment the browser captures it. If two elements share a name, the browser skips the whole transition and the page swaps with no motion at all.
- In a list, build each item's name from its id (`photo-${photo.id}`), or use the CSS keyword `match-element`. One literal name such as `"card"` on every row of a `.map()` is the duplicate.
- If the element does not exist on the new page, or the page is not ready (`[DS-MOTION-010]`), there is nothing to travel to. The page crossfades.
- Under reduced motion the shared element does not travel. It crossfades in place at its destination over `--motion-duration-fast`.

## Navigation upkeep `[DS-MOTION-012]`

Every page change does three things, animated or not, and none of them waits for the animation to end.

- **Scroll.** A new page starts at its top. Back and forward restore the position the user left.
- **Focus.** Focus moves to the new page's main heading, so a screen reader starts reading there and the next Tab starts from the content, not from the top of the chrome `[DS-A11Y-038]`. Not on the first load of the document, where the browser already starts at the top. Not after a route tab either: focus stays on the tab the person chose, as a tab list expects, and the recipe below skips it.
- **Title.** The document title names the new page `[DS-A11Y-038]`.

## Next.js App Router recipe

React's `<ViewTransition>` component works in the App Router with no extra config (React 19.3 and up). `<Link>`, `router.push()` and `router.replace()` start a transition, so a `<ViewTransition>` around a page animates on navigation. The browser's back and forward buttons and `router.back()` do not animate: the page swaps, which is fine. Browsers without the View Transitions API swap with no motion.

**1. Tag each link with a direction.** Leave the type off for a crossfade (no relation, or a slow page).

```tsx
import Link from "next/link";

<Link href={`/orders/${order.id}`} transitionTypes={["page-forward"]}>{order.number}</Link>
<Link href="/orders" transitionTypes={["page-back"]}>Orders</Link>

// Route tabs: direction from their order.
<Link href={tab.href} transitionTypes={[index > activeIndex ? "page-forward" : "page-back"]}>{tab.label}</Link>
```

`router.push(href, { transitionTypes: ["page-forward"] })` takes the same types.

**2. Wrap the content of each page, not the layout.**

```tsx
// components/page-transition.tsx
import { ViewTransition } from "react";

const move = { "page-forward": "page-forward", "page-back": "page-back", default: "page-fade" };

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={move} exit={move} default="none">
      {children}
    </ViewTransition>
  );
}
```

`default="none"` keeps the wrapper still during transitions that are not page changes, such as a `router.refresh()`. A page whose content arrives after its `loading.tsx` skeleton gets the fade, because that reveal carries no direction.

**3. Anchor the chrome.** In the layout, give each piece of chrome a name:

```tsx
<header style={{ viewTransitionName: "app-header" }}>...</header>
```

**4. The CSS.** Everyone gets the crossfade. The slide is added only for people who have not asked for less motion, so Reduce Motion keeps the fade instead of losing it.

```css
:root { --page-shift: var(--motion-distance-short); }
html[dir="rtl"] { --page-shift: calc(var(--motion-distance-short) * -1); }

/* Clicks during the move reach the live page. Named elements, the anchored chrome included,
   take no clicks until the move ends, which is one more reason to keep it short. */
::view-transition { pointer-events: none; }

/* The chrome does not move, and stays above the sliding page. */
::view-transition-group(app-header) { animation: none; z-index: 1; }
::view-transition-new(app-header) { animation: none; }
::view-transition-old(app-header) { display: none; }

/* Every page change, Reduce Motion included: a crossfade. */
::view-transition-old(.page-forward),
::view-transition-old(.page-back),
::view-transition-old(.page-fade) {
  animation: page-fade-out var(--motion-duration-instant) var(--motion-ease-standard) both;
}
::view-transition-new(.page-forward),
::view-transition-new(.page-back),
::view-transition-new(.page-fade) {
  animation: page-fade-in var(--motion-duration-fast) var(--motion-ease-standard) both;
}

/* The slide, only when the person has not asked for less motion. */
@media (prefers-reduced-motion: no-preference) {
  ::view-transition-old(.page-forward) { --page-to: calc(var(--page-shift) * -1); }
  ::view-transition-old(.page-back) { --page-to: var(--page-shift); }
  ::view-transition-new(.page-forward) { --page-from: var(--page-shift); }
  ::view-transition-new(.page-back) { --page-from: calc(var(--page-shift) * -1); }

  ::view-transition-old(.page-forward),
  ::view-transition-old(.page-back) {
    animation:
      page-fade-out var(--motion-duration-instant) var(--motion-ease-standard) both,
      page-slide-out var(--motion-duration-base) var(--motion-ease-standard) both;
  }
  ::view-transition-new(.page-forward),
  ::view-transition-new(.page-back) {
    animation:
      page-fade-in var(--motion-duration-base) var(--motion-ease-standard) both,
      page-slide-in var(--motion-duration-base) var(--motion-ease-standard) both;
  }
}

@keyframes page-fade-in { from { opacity: 0; } }
@keyframes page-fade-out { to { opacity: 0; } }
@keyframes page-slide-in { from { translate: var(--page-from) 0; } }
@keyframes page-slide-out { to { translate: var(--page-to) 0; } }
```

**5. A shared element.** Name it on both pages from the item's id. `share` names the class its morph gets, and with `default="none"` it does not move on unrelated transitions. Keep `share` whenever `default` is `"none"`, or the pair stops travelling.

```tsx
<ViewTransition name={`photo-${photo.id}`} share="shared" default="none">
  <Image src={photo.src} alt={photo.title} />
</ViewTransition>
```

This is the one place the recipe moves by default and takes the movement away under `reduce`. The browser builds the travel animation for each name itself, so it cannot be added inside a `no-preference` block.

```css
::view-transition-group(.shared) {
  animation-duration: var(--motion-duration-slow); /* a large element, DS-MOTION-002 */
  animation-timing-function: var(--motion-ease-standard);
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(.shared) { animation: none; }
  ::view-transition-old(.shared),
  ::view-transition-new(.shared) { animation-duration: var(--motion-duration-fast); }
}
```

**6. Upkeep.** `<Link>` and `router.push()` already scroll the new page into view and restore the position on back and forward. Keep that: do not pass `scroll={false}` on a page change. Set each page's title with `metadata` or `generateMetadata`. Move focus yourself, from one component in the root layout, which stays mounted across navigations:

```tsx
// components/route-focus.tsx, rendered once in app/layout.tsx
"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function RouteFocus() {
  const pathname = usePathname();
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return; // the first load, and React's second run in development
    last.current = pathname;
    if (document.activeElement?.closest('[role="tablist"]')) return; // a route tab keeps focus on its tab
    const target = document.querySelector<HTMLElement>("main h1") ?? document.querySelector<HTMLElement>("main");
    if (!target) return;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}
```

`preventScroll` leaves scrolling to the router. If the new page shows its `loading.tsx` first, focus lands on `<main>`, and the heading is read when the content arrives.
