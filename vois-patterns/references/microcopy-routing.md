# Microcopy Routing to Righter Skill

**This is critical.** Every piece of text that appears in UI should be reviewed with righter skill.

Use righter skill for:

- **Form labels:** "Email address", "Company name", "Payment method"
- **Helper text:** explanations below inputs, guidance on format
- **Placeholder text:** inside empty inputs (actually: use color token text-instruction for color, but righter for words)
- **Error messages:** validation failures, explanations of what went wrong + how to fix
- **Button labels:** "Save changes", "Delete invoice", "Confirm", "Next"
- **Status labels & badges:** "Pending review", "Active", "Archived"
- **Section headers:** group titles, tab names
- **Descriptions:** explanations of form sections, modal content, empty states
- **Confirmation dialogs:** titles, body text, button labels
- **Toast/banner messages:** success, error, warning copy
- **Empty states:** what to do when no data exists
- **Tooltips & popovers:** explanations of features, buttons, settings
- **Inline alerts:** error states, warnings, info messages grouped with fields
- **Column headers:** table column labels (keep short)
- **Filter/sort labels:** dropdown options, chip text for active filters
- **Pagination controls:** "Previous page", "Next page", page numbers
- **Breadcrumb labels:** navigation hierarchy labels
- **Table action menus:** "Edit row", "Delete row", "Archive"
- **Quick action tooltips:** icon button explanations ("Edit", "Share", "Delete")
- **Verification code flows:** dialog title and body naming the address, code length and expiry, change-address link, resend link and cooldown text, incorrect and expired code helper text, resend and success toasts (see `settings-interactions.md`, "Copy to get from righter")

**Do NOT guess at button labels.** Example of wrong → right:

❌ "Confirm"
✓ "Delete invoice" (from righter)

❌ "OK"
✓ "Save changes" (from righter)

❌ "Yes"
✓ "Send invitation" (from righter)

**Integration pattern:**

```
1. You determine structure with this skill (page-templates)
2. If a `vois_record_pattern_choice` tool is available, call it with the path ID, userGoal, and thresholdInputs
3. Implement with vois-components and vois-tokens, and write plain, specific words as you go
4. Save the files
5. Then open righter, check every word in them, and fix it in the code
```
