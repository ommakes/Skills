"use client"

// Vois Command. shadcn/ui's components/ui/command.tsx (cmdk) with the same parts: Command, CommandDialog,
// CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut and CommandSeparator.
//
// From the Figma Command Menu (Molecules page, 5256:7993), Cmd Menu Search and Cmd Menu List:
//   Surface: --bg-surface (CommandDialog lets the Dialog fill show), --shape-rounded corners. Command itself has no edge or shadow, so it can sit in a Popover
//     or a Dialog. CommandDialog is the Figma menu: a 460 wide Dialog (--border-pretty edge, --shadow-large).
//   Search row: 56 tall, 16 above and below and 24 at the sides, a 20 search icon in --icon-state-resting, 16/24
//     --text-primary text, --text-hint placeholder, and a 1px --border-pretty line under it.
//   List: 12 padding, up to 320 tall, scrolling inside. A group heading is 14/20 semibold --text-hint (the Figma section
//     helper text, which binds --text-state-instruction. That was gray-6, under 4.5:1, until the change in
//     source/figma-pending.json; the code keeps --text-hint, which always reached it).
//   Item: 40 tall (Figma has 36 and 40), 6 above and below and 16 at the sides, 12 between parts, --shape-subtle
//     corners, 14/20 medium text. cmdk keeps keyboard focus in the input and marks one item selected, so selected is
//     the Figma Hover look: --bg-hover. Pressed is --bg-pressed. Disabled is --text-state-disabled with no fill.
//   Keyboard: the selected item also gets a 2px inside --border-state-focus ring while the input has keyboard focus,
//     because --bg-hover alone is about 1.1:1 and a keyboard user needs a clearer sign of where they are.
// Figma's Active state (--select-soft-active, the current choice) is not built: a command list has no current value.
//
// The search field's accessible name comes from cmdk's `label` (a hidden <label> the input points to). CommandDialog
// passes its title as the label, or `label` when given. A Command on its own needs `label` from the caller, or the field
// falls back to its placeholder (vois-tokens DS-A11Y-030).
//
// cmdk sets its own ids on the input, the list and the items, so a custom `id` on them is ignored. Select them by
// their data-slot, or by the `value` you gave an item (cmdk writes it to data-value).
//
// Serves vois-components JOB-EXPOSE-ACTIONS (a searchable list of actions, a command palette) and JOB-CHOOSE-FROM-LIST
// for a long list. cmdk does the filtering and the arrow keys, Home and End, and Enter. Install vois-dialog with it.
//
// Two keys differ from cmdk on purpose (BHV-COMMAND-010, -013):
//   Up and Down wrap from the last item to the first and back. cmdk stops at the ends unless loop is set, so loop
//     defaults to true here, as in the DropdownMenu and the Menubar. Pass loop={false} to stop at the ends. The
//     Combobox is built on Command, so its list wraps too.
//   The first Escape clears the search when it holds text, and only the next one closes a CommandDialog. cmdk has no
//     Escape handler, and the Dialog closes on the first. The Dialog hears Escape before the input does, so
//     CommandDialog asks the CommandInput (through EscapeContext) whether it had text to clear. A Command in a
//     Popover closes on the first Escape, as the Combobox needs. CommandInput keeps the search itself when no value
//     is passed, so it can clear it; with value, it clears through onValueChange("").
import * as React from "react"
import { Command as CommandPrimitive, useCommandState } from "cmdk"

import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

function SearchIcon(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
}

// CommandDialog puts a slot here and CommandInput fills it with a function that clears the search and says whether
// there was anything to clear.
const EscapeContext = React.createContext<React.RefObject<(() => boolean) | null> | null>(null)

function Command({ className, loop = true, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      loop={loop}
      className={cn(
        "group/command flex h-full w-full flex-col overflow-hidden rounded-[var(--shape-rounded)] bg-[color:var(--bg-surface)] text-[color:var(--text-primary)]",
        className
      )}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command palette",
  description = "Search for a command to run",
  label,
  children,
  className,
  material = "solid",
  ...props
}: React.ComponentProps<typeof Dialog> & {
  title?: string
  description?: string
  /** The search field's accessible name. Defaults to the title. */
  label?: string
  className?: string
  material?: "solid" | "glass"
}) {
  const clearSearch = React.useRef<(() => boolean) | null>(null)
  return (
    <Dialog {...props}>
      <DialogContent
        showCloseButton={false}
        // The Dialog hears Escape first (Radix listens on the document, in the capture phase). With text in the
        // search, the first Escape clears it and keeps the palette open (BHV-COMMAND-013).
        onEscapeKeyDown={(event) => {
          if (event.isComposing) return
          if (clearSearch.current?.()) event.preventDefault()
        }}
        material={material}
        className={cn("w-[460px] max-w-[calc(100vw-var(--space-32))] overflow-hidden border p-0 [--command-input-top-radius:max(0px,calc(var(--shape-rounded)_-_1px))] [&_[data-slot=command]]:bg-transparent", material !== "glass" && "border-[color:var(--border-pretty)]", className)}>
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <EscapeContext.Provider value={clearSearch}>
          <Command label={label ?? title}>{children}</Command>
        </EscapeContext.Provider>
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({ className, value, onValueChange, onKeyDown, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  // Uncontrolled, the input keeps its own search (cmdk offers no way to clear its own), and hands it to cmdk as value.
  const [own, setOwn] = React.useState("")
  const search = value ?? own
  const setSearch = (next: string) => {
    if (value === undefined) setOwn(next)
    onValueChange?.(next)
  }
  const clear = () => {
    if (search === "") return false
    setSearch("")
    return true
  }
  const clearRef = React.useRef(clear)
  clearRef.current = clear
  const slot = React.useContext(EscapeContext)
  React.useEffect(() => {
    if (!slot) return
    const fn = () => clearRef.current()
    slot.current = fn
    return () => {
      if (slot.current === fn) slot.current = null
    }
  }, [slot])
  return (
    <div
      data-slot="command-input-wrapper"
      className={cn(
        // The command dialog's 1px border shifts the inner corners in by 1px.
        "flex h-[var(--size-56)] items-center gap-[var(--space-padding-x-small)] rounded-t-[var(--command-input-top-radius,0px)] border-b border-[color:var(--border-pretty)] px-[var(--space-padding-large)]",
        "has-[[cmdk-input]:focus-visible]:outline-[length:var(--focus-ring-width)] has-[[cmdk-input]:focus-visible]:-outline-offset-[var(--focus-ring-width)] has-[[cmdk-input]:focus-visible]:outline-[color:var(--border-state-focus)]"
      )}
    >
      <SearchIcon className="size-[var(--size-20)] shrink-0 text-[color:var(--icon-state-resting)]" />
      <CommandPrimitive.Input
        data-slot="command-input"
        value={search}
        onValueChange={setSearch}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // Outside a CommandDialog (a Command on the page), clear the search on Escape here. Inside a Dialog or a
          // Popover, the layer has already handled this Escape and marked it.
          if (event.key !== "Escape" || event.defaultPrevented || event.nativeEvent.isComposing || slot) return
          if (clear()) event.preventDefault()
        }}
        className={cn(
          "flex h-full w-full bg-transparent text-[color:var(--text-primary)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)] outline-hidden",
          "placeholder:text-[color:var(--text-hint)] disabled:cursor-not-allowed disabled:text-[color:var(--text-state-disabled)]",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn("max-h-[320px] scroll-py-[var(--space-padding-small)] overflow-x-hidden overflow-y-auto p-[var(--space-padding-small)]", className)}
      {...props}
    />
  )
}

function CommandEmpty(props: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-[var(--space-padding-large)] text-center text-[color:var(--text-secondary)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]"
      {...props}
    />
  )
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-[color:var(--text-primary)]",
        "[&_[cmdk-group-heading]]:px-[var(--space-padding-medium)] [&_[cmdk-group-heading]]:py-[var(--space-padding-x-small)] [&_[cmdk-group-heading]]:text-[color:var(--text-hint)] [&_[cmdk-group-heading]]:text-[length:var(--font-size-xsmall)] [&_[cmdk-group-heading]]:leading-[var(--line-height-xsmall)] [&_[cmdk-group-heading]]:[font-weight:var(--font-weight-semi-bold)]",
        className
      )}
      {...props}
    />
  )
}

// A divider between groups. cmdk's own Separator is role="separator", and a listbox may own only options and groups,
// so axe reports aria-required-children for it. This is a plain div that assistive technology skips. It keeps cmdk's
// behavior: hidden while the user is filtering, unless `alwaysRender` is set. role and aria-hidden come after the
// props on purpose, so a caller cannot put the separator role back.
function CommandSeparator({ className, alwaysRender = false, ...props }: Omit<React.ComponentProps<"div">, "role" | "aria-hidden"> & { alwaysRender?: boolean }) {
  const filtering = useCommandState((state) => state.search.length > 0)
  if (filtering && !alwaysRender) return null
  return (
    <div
      data-slot="command-separator"
      className={cn("-mx-[var(--space-padding-small)] my-[var(--space-padding-x-small)] h-px bg-[color:var(--border-pretty)]", className)}
      {...props}
      role="presentation"
      aria-hidden="true"
    />
  )
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      data-slot="command-item"
      className={cn(
        "relative flex min-h-[var(--size-40)] cursor-default items-center gap-[var(--space-padding-small)] rounded-[var(--shape-subtle)] px-[var(--space-padding-medium)] py-[var(--space-padding-2x-small)] select-none",
        "text-[color:var(--text-primary)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)]",
        // data-* comes after active in the stylesheet, so pressed is written with both, to win over selected.
        "data-[selected=true]:bg-[color:var(--bg-hover)] active:bg-[color:var(--bg-pressed)] data-[selected=true]:active:bg-[color:var(--bg-pressed)]",
        // The input keeps keyboard focus, so the selected item shows where the keyboard is with a ring.
        "group-has-[[cmdk-input]:focus-visible]/command:data-[selected=true]:outline-2 group-has-[[cmdk-input]:focus-visible]/command:data-[selected=true]:-outline-offset-2 group-has-[[cmdk-input]:focus-visible]/command:data-[selected=true]:outline-[color:var(--border-state-focus)]",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:text-[color:var(--text-state-disabled)]",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--size-20)]",
        className
      )}
      {...props}
    />
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="command-shortcut"
      className={cn("ml-auto text-[color:var(--text-hint)] text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-medium)]", className)}
      {...props}
    />
  )
}

export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator }
