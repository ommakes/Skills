# Detail Page (Read-Only / View State) `[PATH-E]`

> Opened this file on its own? Read `vois-patterns/SKILL.md` first. It has the build route: this file covers structure only, and `vois-components` comes next.

## When to use:

- User is viewing a single record in read-only mode
- No editing at this level (editing happens on a dedicated form page)
- User might click through to edit on a separate page

## Structure:

**Header:**

- Breadcrumb above title (Home > Items > [Item Name])
  - → **For breadcrumb labels, use righter skill**
- H1 page title (the item name or type)
- Close button or back button top right (if in modal)

**Body:**

- Groups of related data, stacked vertically
- Each data group: label + value
- Status indicators/badges if relevant
- → **For all labels and status badges, use righter skill**

**Actions:**

- View-only state: no primary action
- If editing available: link or button "Edit" that navigates to form page
- If archiving/deleting available: secondary/destructive buttons
- → **For button labels and action copy, use righter skill**

**Mobile:**

- Stacked single column
- No horizontal grouping
