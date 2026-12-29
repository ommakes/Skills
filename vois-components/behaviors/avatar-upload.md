<!-- GENERATED from behaviors/avatar-upload.json by scripts/behaviors.mjs. Edit the JSON, then run `node vois-components/scripts/behaviors.mjs --write`. Do not edit by hand. -->

# AvatarUpload behavior

Let a person set, change or remove their own profile picture or a workspace logo.

**Use something else when:**

- Avatar: You only show a person's picture and they cannot change it here.
- A file field or drop zone: The file is a document or several files, not one picture shown in a circle or square.
- Badge: The status is about the person or the record, not the picture. Put it next to the name.

**Basis:** vois, checked 2026-12-21. Behaviors come from the item's source and the Figma Upload Profile frame. The status mark and the corner X are added at the owner's request and are not in the Figma set yet. Typechecked, not run in a browser or with a screen reader. Transparent corner masks added 2026-12-26; pending browser verification.

**Support tags**

- `native`: The library does this. Do not undo it.
- `differs`: The library does something else. Read the note.
- `supply`: The library does not do this. You build it.
- `decide`: This needs a product or design decision.
- `unchecked`: Not checked against the library yet.

## Anatomy

| Part | Required | Note |
|---|---|---|
| AvatarUpload (root) | yes | A row: the picture, then the label, description and message line. |
| Picture | yes | One native button with an Avatar inside. Opens the file picker, or the menu when filled. |
| Action mark | no | Bottom-right: a green plus when empty, a white ellipsis when filled. Decorative. |
| Status mark | no | Bottom-right, in place of the action mark: positive, warning or critical, with statusLabel as text. |
| Remove button | no | Top-right X, only with removeAction corner and a picture. |
| Edit menu | no | Upload picture and Remove current picture, only when filled with onRemove and removeAction menu. |
| File input | yes | Hidden, out of the tab order, with accept. |
| Label, description and message | yes | The label names the field and the button. The message line shows errors, Uploading and Picture removed, with Undo. |

## Interaction

- **BHV-AVATAR-UPLOAD-001** `native` Pressing an empty picture opens the file picker.
- **BHV-AVATAR-UPLOAD-002** `native` Pressing a filled picture opens a menu with Upload picture and Remove current picture, the Figma Profile Edit Dropdown.
- **BHV-AVATAR-UPLOAD-003** `native` With removeAction set to corner, an X in the top-right corner removes the picture in one press, and pressing the picture opens the file picker.
- **BHV-AVATAR-UPLOAD-004** `native` The picker offers only the accepted file types, and a file that does not match accept or is over maxSize is turned away with the reason under the label. The picker's filter is only a hint, so the field checks the file again. (DS-A11Y-009)
- **BHV-AVATAR-UPLOAD-005** `native` Picking the same file twice in a row still counts as a pick.
- **BHV-AVATAR-UPLOAD-006** `native` A picked file shows as a preview at once while it uploads, under a spinner, and stays until the uploaded picture has loaded.
- **BHV-AVATAR-UPLOAD-007** `native` After a remove, Undo puts the picture back. Without onRestore there is no undo. Pass it, or confirm first, because the remove is one press. (vois-fields: a destructive field action needs confirm or undo)
- **BHV-AVATAR-UPLOAD-008** `native` Changing the picture swaps it without flashing the placeholder glyph. This closes Avatar's BHV-AVATAR-003 and BHV-AVATAR-005 gaps for this field.
- **BHV-AVATAR-UPLOAD-009** `native` The picture loads at once, not lazily. It is one field on a page, not a long list, so Avatar's lazy-loading gap (BHV-AVATAR-004) does not matter here.
- **BHV-AVATAR-UPLOAD-010** `supply` Dropping a file on the picture uploads it. The field takes files from the picker only. Add onDragOver and onDrop on the wrapper if you need drag and drop, and run the same accept and size checks.
- **BHV-AVATAR-UPLOAD-011** `supply` Cropping and zooming the picture before saving. The Figma Edit Image Modal (zoom slider, Save and Cancel) is not built. Crop in your own dialog between onFileSelect and the upload.
- **BHV-AVATAR-UPLOAD-041** `native` With name set, a form posts the accepted file. A rejected pick keeps the earlier file, Remove empties it, Undo brings it back and a form reset clears it. A form cannot say that the saved picture was removed; use onRemove for that.

## Keyboard

- **BHV-AVATAR-UPLOAD-012** `native` Enter or Space on the picture opens the file picker, or the menu when the picture is filled.
- **BHV-AVATAR-UPLOAD-013** `native` The hidden file input is not a tab stop of its own.
- **BHV-AVATAR-UPLOAD-014** `native` The corner X and Undo are tab stops after the picture.

## Focus

- **BHV-AVATAR-UPLOAD-015** `native` Focus shows the Vois focus ring around the picture, in its shape. (DS-A11Y-003, DS-A11Y-018)
- **BHV-AVATAR-UPLOAD-016** `native` After a remove, focus goes back to the picture. The corner X goes away with the picture, so focus would otherwise drop to the page.

## State

- **BHV-AVATAR-UPLOAD-017** `native` Three sizes: 48 (the Figma set and the default), 64 and 88, and every size is at least the minimum hit area. (DS-A11Y-001)
- **BHV-AVATAR-UPLOAD-018** `native` Two shapes: a circle for a person's picture and a rounded square for a workspace logo, each with its own placeholder glyph.
- **BHV-AVATAR-UPLOAD-019** `native` Empty shows a green plus in the bottom-right corner; filled shows a white ellipsis there.
- **BHV-AVATAR-UPLOAD-020** `native` Hover and press darken the picture.
- **BHV-AVATAR-UPLOAD-021** `native` A status mark in positive, warning or critical takes the bottom-right corner in place of the action mark, and each has its own glyph. Not in the Figma set yet. The picture is still the button, so uploading and editing work the same.
- **BHV-AVATAR-UPLOAD-022** `decide` Whether a status mark and the corner X show together. They can: the status sits bottom-right and the X top-right. Decide whether a flagged picture should also be removable in one press.
- **BHV-AVATAR-UPLOAD-023** `native` While uploading, the picture cannot be pressed and the marks are hidden.
- **BHV-AVATAR-UPLOAD-024** `native` Disabled hides the marks and the picture cannot be pressed.
- **BHV-AVATAR-UPLOAD-025** `supply` The upload itself, its progress and its errors. onFileSelect hands you the file. Upload it, set uploading while it runs, set src when it is done, and pass error if it fails. There is no percentage; use Progress next to it for long uploads.
- **BHV-AVATAR-UPLOAD-040** `native` Each visible corner mark (add, edit, picture status and remove) has a transparent 2px mask gap cut from the picture, including its edge and hover overlay. Preserve existing mark sizes and hit areas, and remove the cutout when the mark is hidden.

## Accessibility

- **BHV-AVATAR-UPLOAD-026** `native` The picture's name says the action and what it is for, such as Upload Profile picture or Edit Profile picture. (DS-A11Y-007)
- **BHV-AVATAR-UPLOAD-027** `native` The picture inside the button has empty alt text, because the button names it. (DS-A11Y-010)
- **BHV-AVATAR-UPLOAD-028** `native` The description, the status and any message are read after the name.
- **BHV-AVATAR-UPLOAD-029** `native` Rejections, upload errors, Uploading and Picture removed are announced. (DS-A11Y-009)
- **BHV-AVATAR-UPLOAD-030** `native` The status is not shown by color alone.
- **BHV-AVATAR-UPLOAD-031** `native` The corner marks and placeholder glyphs are hidden from screen readers. (DS-A11Y-008)
- **BHV-AVATAR-UPLOAD-032** `native` The corner X and Undo have a hit area of at least the minimum, and larger on a touch screen, though they look smaller. (DS-A11Y-001)
- **BHV-AVATAR-UPLOAD-033** `native` The corner X says what it removes.
- **BHV-AVATAR-UPLOAD-034** `unchecked` Not run with a screen reader yet. Check VoiceOver and NVDA read the verb and label, and announce the message line.

## Common mistakes

- **BHV-AVATAR-UPLOAD-035** `supply` Do not use AvatarUpload to show someone else's picture. It is a field for the person's own picture or a logo they manage. Use Avatar to show people.
- **BHV-AVATAR-UPLOAD-036** `supply` Do not put a status on the picture without statusLabel. Color and a small glyph are not enough on their own.
- **BHV-AVATAR-UPLOAD-037** `supply` Do not trust accept alone to filter files. Check the type and size on the server as well. The field checks the file in the browser, but anyone can post any file to your upload endpoint.
- **BHV-AVATAR-UPLOAD-038** `supply` Do not hand-build a round div with a hidden file input and a plus badge. It loses the button name, the focus ring, the checks and the announcements. (DS-COMPONENT-001)
- **BHV-AVATAR-UPLOAD-039** `supply` Do not leave remove without a way back. Pass onRestore for Undo, or ask first.
