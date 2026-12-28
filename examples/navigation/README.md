# Vois responsive navigation pilot

Open Vois-shell.html directly in a browser. No network or build step is needed. Select Layout grid (under More on phones), open a project, then resize the window. The overlay reports the main region width, class, column count, margin and gutter. The project records and profile are sample data.

## Source and checks

- Run `python examples/navigation/build.py` from the repository root to bundle changes into the standalone HTML.
- Run `node vois-tokens/scripts/app-layout.test.mjs` with Node 22 or later.
- Run `python examples/navigation/check.py` with Python Playwright and Chromium installed. Set CHROMIUM to the browser executable if it is outside /usr/bin/chromium.

The example uses this repository’s [grid functions and fixture](../../vois-tokens/scripts/). The [appLayout function](../../vois-tokens/scripts/app-layout.mjs) accepts workspace tokens and returns the navigation width, inspector mode and width, main track width and grid. Pass fill only for a full-width template. The project index demonstrates a fill template. Use the returned grid.inner for a centered template. The CSS is a snapshot of relevant Vois Figma tokens. Replace the snapshot and fixture with the live token supply when integrating.

Grid overlays are off by default in both the demo and Figma. The [six grid examples](https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8503-131) and [four Settings examples](https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8508-505) represent measured widths. Their grid settings are snapshots. The browser example recomputes continuously. Icons in the demo use local SVG paths, and Figma uses Vois icon instances.

The example has no backend, production router or authentication. Keep the destination model and integrate with the application's links, identity, permissions and registered components before release.

## Settings and keyboard behavior

[Phone walkthrough in Figma](https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8509-666) · [Keyboard and grid notes](https://www.figma.com/design/EiD5WCIJH7gCEF87RHdmkC/Vois-Core-Design-System?node-id=8510-773)

Settings uses the contained frame with the Vois content maximum. The desktop section list uses `--region-subnav` when it fits beside the section, whose width is capped at `--measure-settings`. A tablet uses horizontal section links that fall back to a picker when labels overflow. Phone users open individual sections from the Settings list. Section links preserve the same fragment across widths. A classic scrollbar takes width from the page, so `app.js` measures it into `--scrollbar` and the content track and the layout guide both subtract it. The margins stay fixed and the scrollbar comes out of the content.

Skip to content moves focus without changing the URL. Rail links have persistent accessible names. A docked inspector allows keyboard access to the visible workspace and dismisses if a control behind it receives focus. The full-screen inspector keeps the background inert. Escape dismisses the topmost layer.

The browser suite uses Playwright routing to serve the bundle in memory. It covers grid transitions, accessibility names, skip and history behavior, Settings layouts, keyboard focus, and a modified breakpoint fixture. Rebuild after changing source files. No live server or external page is required.
