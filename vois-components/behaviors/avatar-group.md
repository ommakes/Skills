<!-- GENERATED from behaviors/avatar-group.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# AvatarGroup behavior

Summarize several people in an overlapping row, with the count of additional people.

**Use something else when:**

- Avatar: Only one person is shown.
- A list of Avatars with presence: Individual presence, full names or actions must remain visible.

**Basis:** vois, checked 2026-12-26. New design and implementation. Browser, contrast and assistive technology verification pending.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| AvatarGroup | yes | An accessible, non-interactive named list. |
| Member | no | Avatar picture or fallback with the person's name available to assistive technology. |
| Overflow count | no | A same-size circle with +N, or 99+ visually for counts over 99; exact count in accessible text. |

## Interaction

- **BHV-AVATAR-GROUP-006** `supply` The overflow count is not interactive by default. If the group opens a roster, give the enclosing Button or link a descriptive accessible name and keyboard behavior.

## State

- **BHV-AVATAR-GROUP-001** `native` Use one avatar size across a group (24, 28, 40, 56 or 72px). Each next circle overlaps 25% of the previous circle, and a transparent 2px gap is cut from the previous circle. Never paint a background-colored separating ring.
- **BHV-AVATAR-GROUP-002** `native` Render up to three faces by default (configurable with maxVisible) followed by a same-size +N circle for the remaining count. Omit the count circle if all members are visible. The final circle is unmasked. Initials and overflow text stay horizontally and vertically centered in the full avatar bounds; the mask does not shift text.
- **BHV-AVATAR-GROUP-003** `native` Respect logical inline direction, including RTL. The next avatar is always above the previous one and its 2px cutout follows the stacking direction.

## Accessibility

- **BHV-AVATAR-GROUP-004** `native` Label the group, expose the name of each visible member, and expose the exact remaining count in text. Large counts may read 99+ visually but keep the exact number available in accessible text. (DS-A11Y-010)
- **BHV-AVATAR-GROUP-005** `supply` An avatar group is an identity summary, not a status control. Do not show individual presence marks or hide individual actions behind the overlap. Use separated avatars or a roster when status or member actions matter.

## Common mistakes

- **BHV-AVATAR-GROUP-007** `supply` Do not use a hard-coded white or dark ring as a group separator; it will show on nonmatching surfaces.
