// Vois Dialog. shadcn/ui's components/ui/dialog.tsx (Radix Dialog) with the same parts: Dialog, DialogTrigger,
// DialogPortal, DialogOverlay, DialogContent, DialogClose, DialogHeader, DialogFooter, DialogTitle and
// DialogDescription, plus DialogBody (the padded middle, as Figma draws it). DialogContent takes `showCloseButton` (on by default) and `size`: "sm" (default,
// --width-dialog-sm-min to --width-dialog-sm, 360 to 480) for confirmations and a few stacked fields, or "lg" (--width-dialog-lg, 640) for a textarea or a
// short list. Pick the tier by what the content needs (vois-patterns PATH-D-SIZE). Below 768 a large dialog is a full page.
//
// From the Figma Dialog frames (8305:27515: Confirmation, Form, Required and Scrollable; the master header and footer
// are 8312:28523 and 8312:28524):
//   Surface: --elevation-surface-raised (white in light, a lighter step in dark), --shape-rounded corners (Figma binds --radius-small-container, 12),
//     --shadow-large, 360 to 480 wide (never wider than the screen minus 16 each side). It sits in the middle of the screen on
//     --z-modal, over a --bg-overlay-dark scrim.
//   Header: 16 top and left, 12 right, 8 bottom, a 20/28 semibold --text-primary title, and an optional 14/20
//     --text-subtle description under it.
//   Body (DialogBody): 16 at the sides and 12 above and below, 16/24 text.
//   Close: a 36 by 36 ghost icon Button at the top right, 16 from the top and 12 from the right (48 on a coarse pointer). Its accessible name is the visually hidden
//     "Close" text in the Button; Radix adds no name of its own, so keep that text, or give a custom DialogClose a label.
//     It stays put when tall content scrolls: the content scrolls inside it, and the button sits outside the scroller.
//   Scrolling: only the DialogBody scrolls, so the header and the footer stay in view (DS-MODAL-004).
//   Footer: actions at the end, 16 apart, 16 padding on every side, and it wraps when the buttons do not fit.
// Content goes between the header and the footer, in a DialogBody.
// Motion: the scrim fades and the card fades and grows in --motion-duration-fast, and both fade out in
// --motion-duration-instant. Under reduced motion the card does not grow: both only fade, on the same tokens.
//
// Focus: Radix moves focus into the dialog when it opens, keeps it there (Tab cycles inside), closes on Escape, and
// puts focus back on the trigger. Every dialog needs a DialogTitle, even a visually hidden one (Radix warns if it
// is missing). This is a modal: the page behind is inert.
//
// Do not pass your own `id` to DialogTitle or DialogDescription: Radix points the dialog's aria-labelledby and
// aria-describedby at its own generated ids, so a custom id breaks the link and the dialog loses its name.
//
// Serves vois-components JOB-OVERLAY-INTERACTION. A confirmation of a destructive action is an AlertDialog
// (JOB-CONFIRM-DESTRUCTIVE), which is `vois-alert-dialog`; do not use a Dialog for it.
import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function X(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
}

// Radix waits for the close animation before it unmounts the dialog, so the fade needs keyframes.
const dialogKeyframes =
  "@keyframes vois-dialog-overlay-in{from{opacity:0}}@keyframes vois-dialog-overlay-out{to{opacity:0}}@keyframes vois-dialog-in{from{opacity:0;transform:scale(0.96)}}@keyframes vois-dialog-out{to{opacity:0;transform:scale(0.96)}}@keyframes vois-dialog-fade-in{from{opacity:0}}@keyframes vois-dialog-fade-out{to{opacity:0}}"

function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger(props: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal(props: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose(props: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-[var(--z-modal)] bg-[color:var(--bg-overlay-dark)]",
        "data-[state=open]:animate-[vois-dialog-overlay-in_var(--motion-duration-fast)_var(--motion-ease-standard)]",
        "data-[state=closed]:animate-[vois-dialog-overlay-out_var(--motion-duration-instant)_var(--motion-ease-standard)_forwards]",
        className
      )}
      {...props}
    />
  )
}

// The strong glass tier (vois-tokens DS-GLASS) for material="glass": glass.strong from the vois-glass item (lib/glass.ts),
// copied here so the Dialog installs without it; check-registry.test.mjs keeps the two equal.
const GLASS_STRONG = "border-[color:var(--border-default)] bg-[color:var(--elevation-surface-raised)] shadow-[inset_0_1px_0_var(--glass-highlight-strong),var(--glass-shadow-strong)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:border-[color:var(--glass-stroke-strong)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:bg-[color:var(--glass-tint-strong)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-blur-[var(--glass-blur-strong)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-saturate-[1.8] [@media(prefers-reduced-transparency:reduce)]:border-[color:var(--border-default)] [@media(prefers-reduced-transparency:reduce)]:bg-[color:var(--elevation-surface-raised)] [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none"

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = "sm",
  material = "solid",
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  size?: "sm" | "lg"
  /** "glass" is the strong glass tier (vois-tokens DS-GLASS), over the same scrim. */
  material?: "solid" | "glass"
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        data-size={size}
        data-material={material}
        className={cn(
          "group/dialog fixed top-1/2 left-1/2 z-[var(--z-modal)] w-max min-w-[min(var(--width-dialog-sm-min),calc(100vw-var(--space-32)))] max-w-[min(var(--width-dialog-sm),calc(100vw-var(--space-32)))] data-[size=lg]:w-[var(--width-dialog-lg)] data-[size=lg]:min-w-0 data-[size=lg]:max-w-[calc(100vw-var(--space-32))] -translate-x-1/2 -translate-y-1/2 overflow-hidden",
          "rounded-[var(--shape-rounded)] border-0 text-[color:var(--text-primary)]",
          material === "glass" ? GLASS_STRONG : "bg-[color:var(--elevation-surface-raised)] shadow-[var(--shadow-large)]",
          "outline-hidden",
          // A large dialog is a full page below --breakpoint-md (PATH-D-SIZE).
          "max-[768px]:data-[size=lg]:inset-0 max-[768px]:data-[size=lg]:h-dvh max-[768px]:data-[size=lg]:w-full max-[768px]:data-[size=lg]:max-w-none max-[768px]:data-[size=lg]:translate-x-0 max-[768px]:data-[size=lg]:translate-y-0 max-[768px]:data-[size=lg]:rounded-none",
          "max-[768px]:data-[size=lg]:pt-[env(safe-area-inset-top,0px)] max-[768px]:data-[size=lg]:pr-[env(safe-area-inset-right,0px)] max-[768px]:data-[size=lg]:pb-[env(safe-area-inset-bottom,0px)] max-[768px]:data-[size=lg]:pl-[env(safe-area-inset-left,0px)]",
          "motion-safe:data-[state=open]:animate-[vois-dialog-in_var(--motion-duration-fast)_var(--motion-ease-standard)]",
          "motion-safe:data-[state=closed]:animate-[vois-dialog-out_var(--motion-duration-instant)_var(--motion-ease-standard)_forwards]",
          "motion-reduce:data-[state=open]:animate-[vois-dialog-fade-in_var(--motion-duration-fast)_var(--motion-ease-standard)]",
          "motion-reduce:data-[state=closed]:animate-[vois-dialog-fade-out_var(--motion-duration-instant)_var(--motion-ease-standard)_forwards]",
          className
        )}
        {...props}
      >
        <style href="vois-dialog-keyframes" precedence="default">
          {dialogKeyframes}
        </style>
        {/* A flex column: the header and footer keep their height and the DialogBody shrinks and scrolls, so the title and
            the actions stay in view (DS-MODAL-004). Content that is not in a DialogBody can't shrink, so this area
            scrolls as a whole then, as before. */}
        <div data-slot="dialog-scroll" data-close={showCloseButton ? "true" : "false"} className="flex max-h-[calc(100dvh-var(--space-36))] flex-col overflow-y-auto max-[768px]:group-data-[size=lg]/dialog:h-full max-[768px]:group-data-[size=lg]/dialog:max-h-full">
          {children}
        </div>
        {showCloseButton ? (
          <DialogPrimitive.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-[var(--space-padding-medium)] right-[var(--space-padding-small)] max-[768px]:group-data-[size=lg]/dialog:top-[calc(env(safe-area-inset-top,0px)+var(--space-padding-medium))] max-[768px]:group-data-[size=lg]/dialog:right-[calc(env(safe-area-inset-right,0px)+var(--space-padding-small))]"
            >
              <X />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        // 48 on the right keeps the title clear of the close button (12 + 36), and only when there is one. On a
        // coarse pointer the close is 48 (DS-ICON-003), so it is 60 (12 + 48).
        "flex shrink-0 flex-col gap-[var(--space-v-between-text)] pt-[var(--space-padding-medium)] pr-[var(--space-padding-small)] pb-[var(--space-padding-x-small)] pl-[var(--space-padding-medium)] in-data-[close=true]:pr-[var(--space-48)] [@media(any-pointer:coarse)]:in-data-[close=true]:pr-[calc(var(--space-12)+var(--size-action-x-large))]",
        className
      )}
      {...props}
    />
  )
}

function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto px-[var(--space-padding-medium)] py-[var(--space-padding-small)] text-[color:var(--text-primary)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)] [font-weight:var(--font-weight-regular)]",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-wrap items-center justify-end gap-[var(--space-h-between-actions)] p-[var(--space-padding-medium)]",
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-[color:var(--text-primary)] text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)]",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-[color:var(--text-subtle)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-regular)]",
        className
      )}
      {...props}
    />
  )
}

export { Dialog, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogClose, DialogHeader, DialogBody, DialogFooter, DialogTitle, DialogDescription }
