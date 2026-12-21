<!-- GENERATED from behaviors/card.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Card behavior

Group content about one thing. A clickable card makes the whole card the target of one link or button.

**Use something else when:**

- List: Items have one or two values and nothing to compare across them.
- DataTable: People compare attributes across many records.
- Button: The only content is the action.

**Basis:** Vois, checked 2026-12-19. Card is outside the Notion UI SDK inventory. Behaviors come from vois-components JOB-CONTAIN-CONTENT and the DS rules, checked against the Vois and Radix source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Card | yes | The surface. interactive gives the clickable look; disabled dims it. |
| CardHeader, CardTitle and CardDescription | no | The title block. In a clickable card, put CardLink around the title. |
| CardAction | no | Secondary controls, such as a menu, that sit above the card's link. |
| CardContent and CardFooter | no | The body and the footer. |
| CardLink | no | The one link or button that makes the whole card the target. |

## Interaction

- **BHV-CARD-001** `native` In a clickable card, a press anywhere on the card follows its one link or runs its one button. (DS-A11Y-005)
- **BHV-CARD-002** `native` Controls in CardAction work on their own and do not follow the card's link. Any other control in the card needs relative z-10 too.
- **BHV-CARD-003** `native` A middle-click or Command-click on a link card opens it in a new tab.
- **BHV-CARD-004** `differs` Text in a clickable card can be selected. Dragging over the text drags the link instead of selecting. Accept it, or put copyable text above the layer with relative z-10.
- **BHV-CARD-005** `native` Hovering a card that has a CardLink shows its hover look. Put one CardLink in the card. Nothing else is needed for the hover look.
- **BHV-CARD-006** `native` A card that looks clickable can be reached and used with the keyboard. A card without a CardLink looks static. The old interactive prop is ignored, so it can no longer make a card look clickable with nothing to click. Remove it from your code.

## Focus

- **BHV-CARD-007** `native` Keyboard focus on the link draws the ring on the card's edge, not around the title. (DS-A11Y-002, DS-A11Y-003)

## State

- **BHV-CARD-008** `native` A disabled card cannot be followed, focused or opened in a new tab, and reads as unavailable.
- **BHV-CARD-009** `differs` A disabled card keeps a router link out of reach too. With asChild around a router link, a middle-click or Open in new tab still follows it, and it is still read as a link. Leave the router link out while the card is disabled.
- **BHV-CARD-010** `native` Disabled wins over focus, focus over pressed, and pressed over hover.
- **BHV-CARD-011** `native` Hover and press change only the edge, the shadow and the fill. Under reduced motion the fill still fades, and the edge and the shadow change at once. (DS-ANIMATION-004)

## Accessibility

- **BHV-CARD-012** `native` A screen reader reads one link named by the title, not a link around the whole card. Put CardLink around the title, not around the card's content.
- **BHV-CARD-013** `supply` A clickable card is a link when it goes somewhere and a button when it acts. CardLink renders an <a>. For an action, use asChild with a <button>. (DS-A11Y-005)

## Common mistakes

- **BHV-CARD-014** `supply` Do not wrap the whole card in an <a>. The link's name becomes all of the card's text.
- **BHV-CARD-015** `supply` Do not put more than one CardLink in a card.
- **BHV-CARD-016** `supply` Do not set interactive on a card that has no CardLink.
- **BHV-CARD-017** `supply` Do not add another control to a clickable card without relative z-10. The card's link covers it.
- **BHV-CARD-018** `supply` Do not hide CardAction controls until hover on every device. A phone has no hover, so they never show. Hide them only on a device with a mouse, and show them on focus too. CardAction is visible at rest. If you add a hover reveal: [@media(hover:hover)_and_(pointer:fine)]:opacity-0 with group-hover:opacity-100 and group-focus-within:opacity-100. (DS-RESPONSIVE-016)
