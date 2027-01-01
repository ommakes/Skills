<!-- GENERATED from behaviors/switch.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Switch behavior

Turn a setting on or off. The change takes effect at once.

**Use something else when:**

- Checkbox: The choice is saved when a form is submitted later.

**Basis:** radix-ui, checked 2026-12-19. Behaviors come from the Switch page of the Notion UI SDK inventory (2026-11-21). The support tag on each one was checked against the Radix and Vois source on the checked date. Not run in a browser.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Switch | yes | A button with the switch role. Inside a form, Radix adds a hidden native checkbox. |
| SwitchThumb | yes | Slides from one end of the track to the other. |
| FieldLabel | yes | Names the setting. It stays the same in both states. |

## Interaction

- **BHV-SWITCH-001** `native` Clicking the switch or its label turns it on or off. (DS-A11Y-035)
- **BHV-SWITCH-002** `supply` The label names the setting and stays the same in both states. The switch shows whether it is on. (DS-A11Y-035)
- **BHV-SWITCH-003** `supply` A setting can fill a whole card, so a click anywhere on the card toggles its switch. Wrap the card's text and the Switch in one label.
- **BHV-SWITCH-004** `native` A change can be held back so the current value stays until a save finishes.
- **BHV-SWITCH-005** `supply` While a save runs, further presses are ignored and the switch reports that it is busy. Radix has no busy state. Ignore onCheckedChange while saving and set aria-busy.

## Keyboard

- **BHV-SWITCH-006** `native` Space turns the focused switch on or off.
- **BHV-SWITCH-007** `native` Enter submits its form and never toggles the switch.

## Focus

- **BHV-SWITCH-013** `native` Keyboard focus shows a ring outside the track. (DS-A11Y-002)

## State

- **BHV-SWITCH-008** `native` A disabled switch cannot be focused or changed and is not submitted.
- **BHV-SWITCH-009** `supply` A read-only switch stays focusable and is submitted, but clicks and keys do not change it. Radix has no read-only mode. Control checked, ignore changes and set aria-readonly.
- **BHV-SWITCH-010** `native` A switch that is on submits its value under its name, and off submits nothing. A required switch blocks submit until it is on, and a form reset restores its starting state.
- **BHV-SWITCH-011** `supply` In an invalid field, the switch is marked invalid and its error shows under it in words. FieldControl sets aria-invalid. The track uses border-negative while retaining thumb position, and shows only the focus ring while it has keyboard focus; supply error text. (DS-A11Y-031, DS-A11Y-017)
- **BHV-SWITCH-012** `native` The thumb slides between the ends. Under reduced motion it moves at once, as the press asked, and the track color still fades. (DS-ANIMATION-004, DS-MOTION-001)
- **BHV-SWITCH-018** `native` The switch has a filled thumb and an accent on track; optional I/O markings supplement thumb position. Use default 40 × 24, compact 32 × 20 or native 52 × 32. showIO is ignored on compact; keep the setting name stable. (DS-A11Y-004, DS-A11Y-035)

## Accessibility

- **BHV-SWITCH-014** `differs` The hit area is at least the minimum size, and larger on a touch screen. Radix has no size rule. vois-switch sets it. A label tied to the switch adds area. (DS-A11Y-001)
- **BHV-SWITCH-015** `native` The switch has the switch role and reports whether it is on.

## Common mistakes

- **BHV-SWITCH-016** `supply` Do not change the label to say whether the setting is on or off. (DS-A11Y-035)
- **BHV-SWITCH-017** `supply` Do not use a Switch in a form that is saved later. Use a Checkbox.
