<!-- GENERATED from behaviors/avatar.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# Avatar behavior

Show a person's photo, with initials or a generic glyph while it loads or if it fails.

**Use something else when:**

- AvatarGroup: Several people are shown and how many matters. Use AvatarGroup (vois-avatar-group), which overlaps Avatars with a transparent 2px mask and adds a +N count.
- Button or link around the Avatar: Pressing the avatar opens a profile or a menu. The Avatar itself is not a control.
- an img: The picture is not a person or a group, such as a product photo or a logo.

**Basis:** radix-ui, checked 2026-12-21. Behaviors come from the Avatar page of the Notion UI SDK inventory (2026-11-21). The support tags were checked against the Radix and Vois source at these versions on 2026-12-21. The sizes, ring and fallback variants come from the item's own design notes (the Figma Avatar set). Not run in a browser or with a screen reader. Presence behavior added 2026-12-26; pending browser and assistive technology verification.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| Avatar (root) | yes | A circle that holds the image's loading state for its parts. Radix renders a span with no role. |
| AvatarImage | yes | The photo. Radix renders the img only after the photo has loaded; before that it renders nothing. |
| AvatarFallback | yes | Initials, the generic person glyph or the invite fill, shown until the photo loads and kept if it fails. |
| Presence badge | no | 8 × 8px circle centered on the lower-right edge, with a transparent 2px mask gap. |

## Interaction

- **BHV-AVATAR-001** `native` The fallback shows until the photo loads, and the photo replaces it once loading finishes.
- **BHV-AVATAR-002** `native` If the photo fails, or there is no src, the fallback stays.
- **BHV-AVATAR-003** `native` The fallback can wait briefly before it appears, so initials do not flash when the photo loads quickly. Without delayMs the fallback shows at once. Set a delay of a few hundred milliseconds where photos are usually cached.
- **BHV-AVATAR-004** `differs` Avatars further down a page load lazily. Radix alone fetches every photo at once. vois-avatar waits when you pass loading="lazy" on AvatarImage, and the fallback shows until then. Without IntersectionObserver it fetches at once. (DS-A11Y-013)
- **BHV-AVATAR-005** `differs` When the photo is swapped for another, the old one stays visible while the new one loads. Radix alone flashes the fallback between photos. vois-avatar hands Radix the new src only once it is cached, and Radix reads a cached photo as loaded before the page paints, so no initials show in between.

## State

- **BHV-AVATAR-006** `native` Every part shares one loading state: idle, loading, loaded or error. Radix sets no data-state on any part, so you cannot style by state from CSS. Use onLoadingStatusChange.
- **BHV-AVATAR-007** `differs` A change in loading status is reported with the new status and the reason it changed. There is no reason argument. Read the img error event yourself if you need why it failed.
- **BHV-AVATAR-008** `native` Five sizes from the avatar size tokens: 24, 28, 40 (the default), 56 and 72, with initials sized to match.
- **BHV-AVATAR-009** `native` A standalone Avatar retains its 2px --border-overlap ring for compatibility. AvatarGroup removes this ring and uses a transparent 2px cutout instead. (DS-SHAPE-002)
- **BHV-AVATAR-010** `native` The fallback has three looks: initials (the default), a generic person glyph for no name and no photo, and an invite fill for someone invited who has not joined.
- **BHV-AVATAR-011** `supply` The initials are worked out from the person's name. AvatarFallback shows whatever children you pass and uppercases them with CSS. Pass one or two characters yourself, and handle names that are one word or not in Latin script.
- **BHV-AVATAR-021** `native` Optional presence is an 8 × 8px circle at the lower-right edge for all five sizes. Online, offline, away and busy use semantic colors. Omit status when not relevant. A transparent 2px mask separates the mark from the image, fallback and overlap ring without changing layout.

## Accessibility

- **BHV-AVATAR-012** `supply` A screen reader can read the person's name whether the photo or the fallback is showing. Radix gives the root no role and no name, and initials are read as letters. Give AvatarImage an alt with the name, and put the name in the fallback as visually hidden text. aria-label on the root span is not reliably read. (DS-A11Y-010)
- **BHV-AVATAR-013** `supply` The photo carries alternative text with the person's name. AvatarImage does not require alt. Always pass it. (DS-A11Y-010)
- **BHV-AVATAR-014** `supply` When the person's name is already written next to the avatar, the photo has empty alt text and the fallback is hidden from screen readers. Pass alt="" and aria-hidden on AvatarFallback. The generic glyph is already hidden (PersonGlyph is aria-hidden), but initials are not. (DS-A11Y-010)
- **BHV-AVATAR-015** `supply` An invite avatar says the person is invited in text, not only with its color and edge. The invite variant is a fill and an inside edge only. Add visually hidden text such as "Invited", or say it next to the avatar.
- **BHV-AVATAR-022** `supply` Presence is not an action. Provide the localized statusLabel when needed and visible status text when presence is essential to the task; never rely on color alone. The dot is hidden from assistive technology; the component supplies visually hidden status text by default.

## Common mistakes

- **BHV-AVATAR-016** `supply` Do not attach an action to the avatar itself. Wrap it in a Button or a link with a name that stays readable while the photo loads.
- **BHV-AVATAR-017** `differs` Do not expect the img element to exist before the photo has loaded. A ref, an onLoad handler or a CSS selector on it waits until then. The inventory warns about the image's hidden styles. Radix 1.3.1 has none: it simply renders no img until then. Use onLoadingStatusChange.
- **BHV-AVATAR-018** `supply` Do not leave the person's name out of the fallback. (DS-A11Y-010)
- **BHV-AVATAR-019** `native` Do not render more than one AvatarImage in an Avatar.
- **BHV-AVATAR-020** `supply` Do not hand-build a round div with an img or two letters. It has no fallback, drifts in size and has no alt. (DS-COMPONENT-001)
