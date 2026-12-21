<!-- GENERATED from behaviors/navigation-menu.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Navigation menu behavior

The main site navigation, with panels that open from the top bar. Each item is a link or a trigger that opens a group of links.

**Use something else when:**

- Menubar: The items are commands, not links.
- Tabs: The items change a view on the same page.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Notion UI SDK inventory (2026-11-21). The support tags were first checked on 2026-11-24 against radix-ui/primitives@eb3a2b7, and rechecked on 2026-12-21 against the versions above, from the code only; nothing was run in a browser. BHV-NAVIGATION-MENU-014 was brought in line with the reduced motion change on 2026-12-20.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| NavigationMenu (root) | yes | The nav landmark. It sets the delays and the direction. |
| NavigationMenuList | yes | The top-level list. |
| NavigationMenuItem | yes | One entry. |
| NavigationMenuTrigger | no | Opens a panel. |
| NavigationMenuContent | no | The panel with links. |
| NavigationMenuLink | yes | A link. Pass active for the current page. |
| NavigationMenuViewport | no | The shared panel frame. vois-navigation-menu renders it. |
| NavigationMenuIndicator | no | The marker under the hovered trigger. vois-navigation-menu does not use it. |

## Interaction

- **BHV-NAVIGATION-MENU-001** `native` Pointing at a trigger opens its panel after a short delay. Moving to the next trigger switches with no delay. Hover opens panels unless activationMode is manual. See the row on click only.
- **BHV-NAVIGATION-MENU-002** `native` Clicking a trigger toggles its panel, and a click closes a panel that hover opened.
- **BHV-NAVIGATION-MENU-003** `native` The menu can be set to open on click only. Pass activationMode="manual" on the Root. NavigationMenu.Sub takes the root's mode unless you set its own. Read from the source, not run.
- **BHV-NAVIGATION-MENU-004** `differs` Choosing a link closes the panel. A modified click, such as Ctrl or Shift, leaves it open. Only the Meta key (Cmd on a Mac) keeps it open. Ctrl and Shift close it. Call preventDefault in onSelect to change that.
- **BHV-NAVIGATION-MENU-005** `differs` The panels do not move off screen near the edge of the window. A panel near the edge can overflow. Place the viewport yourself.
- **BHV-NAVIGATION-MENU-006** `native` Closed panels stay in the page for search and for find in page. Mount only what you need. A big hidden menu costs load time. vois-navigation-menu renders its Viewport with no props, so its closed panels leave the page.

## Keyboard

- **BHV-NAVIGATION-MENU-007** `differs` Arrow Down on a trigger opens its panel and moves focus into it. Escape closes it and returns focus to the trigger. Open the panel with Enter or Space first. vois-navigation-menu adds nothing here. (DS-A11Y-036)
- **BHV-NAVIGATION-MENU-008** `native` Arrow Left and Right move between triggers. Home and End go to the first and last. The arrows do not wrap. The Menubar wraps. This one stops at the ends. Arrow Up and Down move along the bar too, except Arrow Down on an open trigger, which goes into its panel.
- **BHV-NAVIGATION-MENU-009** `native` Tab moves from the trigger into its open panel, then on to the next trigger.
- **BHV-NAVIGATION-MENU-010** `native` A disabled trigger is skipped.

## State

- **BHV-NAVIGATION-MENU-011** `native` The link for the current page is marked and shown as current. The Indicator does not follow the current page. It shows only for the hovered or open trigger.
- **BHV-NAVIGATION-MENU-012** `native` The open item can be controlled.
- **BHV-NAVIGATION-MENU-013** `native` A sub menu nests inside a panel. This avoids a second navigation landmark.
- **BHV-NAVIGATION-MENU-014** `native` The panel opens in a direction that matches the move, so it slides from the side you came from. Style it with the data-motion attribute. vois-navigation-menu does not: its panel fades in and moves 4px down, and under reduced motion the panel only fades in place, while the viewport's resize between panels and the chevron turn change at once.

## Accessibility

- **BHV-NAVIGATION-MENU-015** `native` The menu is a navigation landmark with a label. The default label is Main. Change it when the page has more than one navigation.
- **BHV-NAVIGATION-MENU-016** `supply` An icon-only link has an accessible name. Radix gives no warning for an icon-only link. Add aria-label yourself.
- **BHV-NAVIGATION-MENU-017** `supply` Right to left languages swap the arrows, and chevrons and arrows flip. dir is passed down, but icons do not flip by themselves.
- **BHV-NAVIGATION-MENU-021** `differs` The hit area of each top-level trigger is at least the minimum size, and larger on a touch screen, while the trigger stays 40 tall. Radix has no size rule. vois-navigation-menu sets it. This row comes from vois-tokens DS-A11Y-001, not the Notion inventory. (DS-A11Y-001)

## Common mistakes

- **BHV-NAVIGATION-MENU-018** `supply` Do not make an icon-only link without a name. Nothing warns you.
- **BHV-NAVIGATION-MENU-019** `supply` Do not put margin on the Content for spacing. The viewport sizes to the Content's own box, which leaves margin out, so use padding or an inner wrapper. Radix sizes the viewport from the active Content's offsetWidth and offsetHeight, which count padding and border but not margin. vois-navigation-menu puts its 24 padding on the Content.
- **BHV-NAVIGATION-MENU-020** `supply` Do not use it for commands. It is for links. Use Menubar for commands.
