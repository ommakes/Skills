# Resizable Panels `[DS-SPLIT-001]` to `[DS-SPLIT-009]`

How a split view behaves when people drag the line between its panes: how easy the line is to grab, how far each pane may go, how a pane collapses, how the keyboard and a screen reader drive it, and how the sizes survive a reload. The registry item `vois-resizable` (shadcn's Resizable on `react-resizable-panels`) does part of this already. Its behavior card, `vois-components/behaviors/resizable.md`, says line by line what the library does and what you add.

This file is about panes that share one box and a divider between them. A side panel that the panel rules place beside the page, with no divider to drag, is `references/grid.md` (`[DS-PANEL-001]` to `[DS-PANEL-008]`). Resizing a table column is a separate topic and is not covered here.

## The divider `[DS-SPLIT-001]`

The visible line stays thin: 1px of `--border-interactive`, the stronger edge, because people drag it. A line nobody can press or drag uses `--border-subtle` or `--border-pretty` instead. Never make the line thicker so that it is easier to grab. Make the area that takes the pointer wider instead, centered on the line and invisible.

- The grab area is at least 10px across the line with a fine pointer (a mouse or trackpad) and at least 20px with a coarse one (a finger). These are the `vois-resizable` defaults (the library's `resizeTargetMinimumSize`). Do not lower them.
- This is narrower than `--hit-area-min` `[DS-A11Y-001]` on purpose. Along the line the target runs the full height or width of the group, far past the minimum. Across it, a wider band would sit over the edges of both panes and take clicks and scrollbar drags meant for them. The keyboard is the alternative to dragging `[DS-SPLIT-005]` `[DS-A11Y-023]`.
- The line changes color (to `--border-state-active`) only once the pointer has rested on it for `--motion-duration-instant`. A pointer that crosses the line on its way somewhere else does not light it up. The color change itself is not animated. Pressing the line and dragging it show the active state at once, with no wait. Focusing it from the keyboard shows the focus ring at once (`[DS-A11Y-002]`) and leaves the line's color alone. A coarse pointer has no hover, so the line shows its state when it is pressed.
- The cursor says which way the line moves (`col-resize` or `row-resize`), and at a hard limit it turns one-way (`e-resize`, `w-resize` and so on). `react-resizable-panels` sets these. Do not override them.
- While a drag runs, the drag owns the pointer: text under it is not selected, and an iframe in a pane does not swallow the pointer and end the drag. The library handles both. A hand-rolled divider has to capture the pointer itself.
- A grip (`withHandle`) is optional. Add one where people may not know the line moves, such as a split that starts collapsed or a divider inside content. Leave it off between app regions, where the line alone reads as a divider.

## Sizes: minimum, maximum and one fill pane `[DS-SPLIT-002]`

Every pane has a minimum size, so a drag can never squeeze a pane to nothing by accident (a collapse is a separate, deliberate state, `[DS-SPLIT-003]`). Every pane except one also has a maximum. That one is the fill pane: the main content, which takes whatever room the others leave. It has a minimum of its own and no maximum. In a layout with a side panel, the fill pane's minimum is `--main-min` `[DS-PANEL-005]`.

Pick the unit by what the pane holds:

- **Chrome** (a sidebar, an inspector, a terminal, a file tree) is sized in pixels from the panel tokens: `--panel-push-default`, between `--panel-push-min` and `--panel-push-max` `[DS-PANEL-005]`. Chrome should keep its width when the window grows, so the extra room goes to the content.
- **Content splits** (an editor beside its preview, a message above its reply) are sized in percentages, so both sides keep their share when the window changes.

In `react-resizable-panels` a number is pixels and a string with no unit is a percentage (`minSize={240}` is 240 pixels, `minSize="20"` and `minSize="20%"` are a fifth of the group). The pixel numbers still come from the tokens `[DS-PANEL-008]`: read them from the token variables, or pass the same values the tokens hold.

When the window shrinks, chrome keeps its pixels until the fill pane reaches its minimum. After that, panes give way in the order the panel rules set: the app sidebar folds to its rail first (`[DS-PANEL-004]`), then a side panel becomes an overlay (`[DS-PANEL-003]`). Inside the content area, the least important collapsible pane of your own split collapses first, and it opens again in reverse order when the room comes back. If even that is not enough, the layout drops to one pane `[DS-SPLIT-008]`.

## Collapse `[DS-SPLIT-003]`

A collapsible pane collapses in one of two ways:

- **To a rail** for a sidebar of navigation or tools: a strip `--nav-rail` wide that keeps the icons and drops the labels.
- **To zero** for an inspector, a drawer, a bottom panel or a preview: it is gone, and a toggle somewhere else brings it back.

Dragging past the minimum does not collapse the pane at once. The pane holds at its minimum until the drag goes a threshold past it (by default half the distance between the collapsed size and the minimum), then collapses. Dragging back opens it again only past the same distance from the collapsed size, so a drag near the edge does not flicker between the two states. In `react-resizable-panels` this is `collapsible`, `collapsedSize` and `collapsedThreshold`.

- **Nothing inside rewraps.** The pane's content keeps the width of the pane's minimum, and the pane clips it (`overflow: clip`) as it narrows. Labels do not wrap onto two lines halfway through, and nothing jumps. Rail icons stay the same distance from the outer edge open and collapsed, so they do not move when the labels go.
- **A collapsed pane is out of the way.** A pane collapsed to zero is `inert`: nothing in it takes focus or is read. A rail stays usable, and each rail icon has a tooltip with the label it lost (`vois-components`, Tooltip).
- **It remembers.** A pane that opens again opens to the size it had before it collapsed, not to its default.
- **Menus are not cut off.** The pane clips its content, so a menu, tooltip or popover opened from inside it renders in a portal or the top layer. The Vois overlay components do this. Do not take the clip away to let a menu show.
- **There is another way to open it.** A pane collapsed to zero has a toggle outside it (a button in the toolbar, or a keyboard shortcut the app documents), because a line at the edge of the window is easy to miss.

## Reset and cancel `[DS-SPLIT-004]`

- **Double-click resets.** A double click on the divider puts the panes back to their default sizes, and opens a collapsed pane to its default. The library does this unless the separator has `disableDoubleClick`.
- **Escape cancels.** Pressing Escape during a drag puts every pane back where it was when the drag started, and the rest of the drag does nothing. The person has a way out of a drag that went wrong without having to reconstruct the old sizes by hand. `react-resizable-panels` does not do this for a group: you add it (keep the layout from the start of the drag, and restore it on Escape), and the drag has to end there, not carry on from the restored sizes.

## Keyboard, name and value `[DS-SPLIT-005]`

The divider is a focusable separator, and the keyboard can do everything the pointer can.

- **Arrow keys** along the split move the divider by a step (5% of the group in `vois-resizable`). An arrow across the split does nothing.
- **Home and End** move it to the ends of its range.
- **Enter** collapses or opens a collapsible pane next to it.
- **F6** moves focus to the next divider, Shift+F6 to the one before.

The library binds all four. A hand-rolled divider binds them itself.

What a screen reader needs on the divider:

- `role="separator"` and `tabindex="0"`, so it is announced as a divider and can be reached with Tab.
- `aria-orientation`, which is the line's own direction: `vertical` for a line between two columns.
- `aria-valuenow`, `aria-valuemin` and `aria-valuemax`: the size of the pane it controls as a share of the group, and its range. `aria-controls` names that pane.
- `aria-valuetext` when the number alone misleads, such as "Sidebar collapsed" or "Preview, 40 percent". A collapsed rail reports a small number that does not say the pane is closed.
- A name that says what it moves: `aria-label="Resize sidebar"` or `aria-labelledby` `[DS-A11Y-007]`. Two dividers with the same name cannot be told apart.

The library sets the role, orientation, values and `aria-controls`. You add the name and, where it helps, the value text.

**Focus never falls to the page.** When a pane that holds focus collapses (from Enter, a toggle, a shortcut or a drag), focus moves to its divider, or to the toggle that collapsed it. It never drops to `<body>`, where a keyboard user has to start again from the top.

## Sizes survive a reload `[DS-SPLIT-006]`

A person who dragged a layout to fit their work expects to find it that way next time.

- Save the sizes and which panes are collapsed, keyed by the layout (one id per layout, not per page), when a drag ends, when a keyboard step lands, and when a pane collapses or opens. Not on every pointer move. In `react-resizable-panels`, `onLayoutChanged` fires at those moments, and its `requestedLayout` is the one to save.
- Restore the sizes before the first paint. The page must not show the default layout and then jump to the saved one.
  - With server rendering, save to a cookie, read it on the server, and render the group with the saved sizes (`defaultLayout`). This is the only way with no jump at all.
  - With only `localStorage`, hide the group for the one frame it takes to read the saved sizes, rather than show the default and jump.
- A saved layout that no longer fits (a pane was added or removed, or the window is smaller now) falls back to the defaults for the panes it does not cover, and the minimums still hold.

## Motion `[DS-SPLIT-007]`

A dragged size follows the pointer exactly, and a keyboard step lands at once. The timing rules in `references/animation.md` do not slow either down.

- Never put a CSS transition on the size a pane is dragged by: no `transition-all`, and no transition on `width`, `height`, `flex`, `flex-grow` or `flex-basis` on a pane. The library writes a new size on every pointer move, and a transition makes each one chase the pointer, so the line lags behind the hand.
- A collapse, open or reset started by a button or a double click may animate the size, on `--motion-duration-base` with `--motion-ease-standard`. One started from the keyboard (Enter on the divider, or a shortcut) lands at once, like any keyboard-triggered change (`[DS-ANIMATION-003]`). Only the code that sets the size runs that animation, for that one move. A transition left on the pane stays on during drags too. `vois-resizable` does not animate these: the size changes at once, which is always allowed.
- Labels that leave as a sidebar collapses to its rail fade out early, in the first half of the move, so the rail never shows half a word.

Under `prefers-reduced-motion: reduce`, nothing slides or grows. A collapse, open or reset lands at once, and the labels that come or go crossfade in place over `--motion-duration-fast` `[DS-ANIMATION-004]`. A pane's size has no in-place crossfade, so that label fade is what keeps the change from cutting. Dragging and keyboard steps work exactly as before: they follow the person's hand, and they were never animated.

## Narrow windows `[DS-SPLIT-008]`

A divider is only worth having where there is room to drag it. Below `--breakpoint-md`, or wherever the panel rules say the panes no longer fit (a list and its detail each need `--pane-min`, `[DS-PANEL-007]`), a split shows one pane. The others become overlays or screens of their own, by the panel rules: a side panel goes full screen `[DS-PANEL-002]`, and a list with a detail pane shows the list alone and opens the detail as its own screen with a back control `[DS-PANEL-007]`. No divider is left on screen that nobody can drag.

The saved sizes are kept while the window is narrow and come back when it is wide again.

## Right-to-left `[DS-SPLIT-009]`

In a right-to-left language the first pane sits on the right. The divider still moves the way the person sees it: dragging it left moves it left, and the left arrow moves it left, whatever the order of the panes in the code. Collapse targets mirror too: a sidebar that collapses to the left edge in English collapses to the right edge in Arabic.

`react-resizable-panels` reads the arrow keys for a group the same way in both directions (the left arrow makes the first pane smaller, which moves the divider right when that pane is on the right). Check a right-to-left layout by hand, and if the keys run backwards, swap the left and right arrows in a key handler on the divider.

## Next.js App Router recipe

A mail layout: a sidebar that collapses to a rail, a message above its reply, and a preview that collapses to zero. Each group saves to its own cookie, and the server renders the saved sizes, so a reload does not jump `[DS-SPLIT-006]`.

**1. Read the saved layouts on the server.**

```tsx
// app/mail/page.tsx
import { cookies } from "next/headers";
import { MailLayout } from "./mail-layout";

function readLayout(raw: string | undefined): Record<string, number> | undefined {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw);
    const ok = value && typeof value === "object" && Object.values(value).every((n) => typeof n === "number");
    return ok ? value : undefined;
  } catch {
    return undefined;
  }
}

export default async function Page() {
  const jar = await cookies();
  return (
    <MailLayout
      shell={readLayout(jar.get("layout:mail-shell")?.value)}
      thread={readLayout(jar.get("layout:mail-thread")?.value)}
    />
  );
}
```

**2. The layout.** The pixel sizes come from the panel tokens `[DS-PANEL-005]` `[DS-PANEL-008]`. `panelTokens` stands for wherever the app keeps the token values in code.

```tsx
// app/mail/mail-layout.tsx
"use client";
import * as React from "react";
import type { Layout, LayoutChangedMeta } from "react-resizable-panels";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { panelTokens } from "@/lib/panel-tokens";

// Save when a drag ends, a key step lands or a pane collapses: onLayoutChanged fires then, not on every move.
const saveTo = (name: string) => (_layout: Layout, { requestedLayout }: LayoutChangedMeta) => {
  document.cookie = `${name}=${encodeURIComponent(JSON.stringify(requestedLayout))}; path=/; max-age=31536000; samesite=lax`;
};

export function MailLayout({ shell, thread }: { shell?: Layout; thread?: Layout }) {
  const [railed, setRailed] = React.useState(false);
  const [previewClosed, setPreviewClosed] = React.useState(false);
  const previewBox = React.useRef<HTMLDivElement>(null);
  const previewHandle = React.useRef<HTMLDivElement>(null);

  return (
    <ResizablePanelGroup orientation="horizontal" defaultLayout={shell} onLayoutChanged={saveTo("layout:mail-shell")}>
      {/* Collapses to a rail. The same buttons render open and collapsed, so focus stays on the icon it was on. */}
      <ResizablePanel
        id="sidebar"
        defaultSize={panelTokens.pushDefault}
        minSize={panelTokens.pushMin}
        maxSize={panelTokens.pushMax}
        collapsible
        collapsedSize={panelTokens.navRail}
        onResize={(size) => setRailed(size.inPixels <= panelTokens.navRail)}
      >
        <Sidebar railed={railed} />
      </ResizablePanel>
      <ResizableHandle aria-label="Resize sidebar" aria-valuetext={railed ? "Sidebar collapsed to icons" : undefined} />

      <ResizablePanel id="thread" minSize={panelTokens.mainMin}>
        <ResizablePanelGroup orientation="vertical" defaultLayout={thread} onLayoutChanged={saveTo("layout:mail-thread")}>
          <ResizablePanel id="message" defaultSize="60%" minSize="30%" maxSize="80%">
            <Message />
          </ResizablePanel>
          <ResizableHandle aria-label="Resize message" />
          <ResizablePanel id="reply" defaultSize="40%" minSize="20%">
            <Reply />
          </ResizablePanel>
        </ResizablePanelGroup>
      </ResizablePanel>

      <ResizableHandle
        elementRef={previewHandle}
        aria-label="Resize preview"
        aria-valuetext={previewClosed ? "Preview closed" : undefined}
      />
      {/* Collapses to zero: hand focus to the divider first, then make the pane inert. */}
      <ResizablePanel
        id="preview"
        elementRef={previewBox}
        defaultSize={panelTokens.pushDefault}
        minSize={panelTokens.pushMin}
        maxSize={panelTokens.pushMax}
        collapsible
        onResize={(size) => {
          const closed = size.inPixels === 0;
          if (closed && previewBox.current?.contains(document.activeElement)) previewHandle.current?.focus();
          setPreviewClosed(closed);
        }}
      >
        <div inert={previewClosed}>
          <Preview />
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
```

The outer group is the app's shell here, so it holds two pieces of chrome and the content between them. A toolbar button that opens the preview again (`[DS-SPLIT-003]`, another way to open it) is left out to keep the example short.

**3. Narrow windows.** Below `--breakpoint-md`, render the list alone and open the message as its own screen, instead of this group `[DS-SPLIT-008]` `[DS-PANEL-007]`.
