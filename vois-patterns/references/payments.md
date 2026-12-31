# Payments

Read this for any screen that shows an amount due or takes a payment. Use it together with the container path the screen routed to. Checkout and paywall conversion questions still go to conversion-patterns.

## Amount due leads `[PATH-PAY-SUMMARY]`

**When:** A screen asks someone to pay.

The amount due is the most prominent thing on the card. Its status (Past due, Paid) sits on the same text baseline, right-aligned.

## What the amount includes `[PATH-PAY-ITEMS]`

**When:** The amount due is made of charges, fees or taxes.

List them below the amount, marked as included in it. The section is open by default, with a chevron pointing up, and can be collapsed.

## Saved method and autopay `[PATH-PAY-METHOD]`

**When:** A payment method is on file, or autopay exists for this account.

Show the saved method with its network's official logo first, then its name and last four digits. Never draw or imitate a logo. Show autopay status from real data, and never assume it.

## Pay now and schedule `[PATH-PAY-ACTIONS]`

**When:** The person can pay now or later.

Pay now is the primary button, in the positive style (DS-COLOR-012). Schedule payment is the secondary button.

## Pay button states `[PATH-PAY-STATES]`

**When:** The person presses the pay button.

The button goes from its label to a spinner, then to a checkmark with Paid, at one width (vois-components references/motion-morphs.md, Status button). On failure it returns to the label.

## Deadline on a payment `[PATH-PAY-ALERT]`

**When:** A payment has a deadline or a consequence.

Put it in an inline Alert that wraps only that message. Do not tint the card or section around it.

