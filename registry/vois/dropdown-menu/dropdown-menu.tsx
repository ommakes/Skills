"use client"

// Vois DropdownMenu. shadcn/ui's components/ui/dropdown-menu.tsx (Radix DropdownMenu) with the same parts:
// DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel,
// DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
// DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger,
// DropdownMenuSubContent and DropdownMenuPortal.
//
// From the Figma Dropdown Menu (Selectors page, 6609:8499) and Menu Item (2812:5192) sets, the same list as the
// Vois Select:
//   Surface: --elevation-surface-popup (the same white as --bg-surface in light, the lightest step in dark, so a menu over a Dialog shows against it), a 1px --border-pretty edge, --shape-rounded corners, --shadow-medium, 8 padding, on
//     --z-dropdown. It fades and grows from the trigger in --motion-duration-fast, and fades out in
//     --motion-duration-instant; under reduced motion it only fades, in place, on the same tokens.
//   Item: 40 tall (size="sm" is 32), 12 padding on the left and 8 on the right, 8 between parts, --shape-subtle
//     corners, 14/20 text. A leading icon is 20. A DropdownMenuShortcut is 12/16 medium at the end.
//   States: resting --select-resting with --text-state-resting. Highlighted (pointer hover or arrow keys) is
//     --select-hover. Keyboard focus adds a 2px inside --border-state-focus ring. A checked item is
//     --select-soft-active with --text-accent and a check mark. Disabled has no fill and --text-state-disabled.
//     variant="destructive" is the Figma Error state: --text-negative, and --select-negative when highlighted.
//   Label: 14/20 semibold, the Figma section helper text. Separator: the Figma Menu List Divider, a 1px
//     --border-pretty line inset 24 with 12 above and below.
// Gaps in Figma, with the choice made here: the shortcut and the label are bound to --text-state-instruction, which was
// gray-6, under 4.5:1 on a card, until the change in source/figma-pending.json. They use --text-hint, which always reached it. Figma's Solid Active and Aux item
// states are not built: nothing in a menu needs them yet.
//
// Which state wins: disabled, then highlighted, then checked, then resting. A checked item that is also highlighted
// shows the hover fill and keeps its accent text and check mark.
//
// Inside a Dialog: Radix puts the menu on the page, outside the dialog, so it relies on --z-dropdown (1400) being
// above --z-modal (1300). The Select, the HoverCard and the Tooltip rely on the same order.
//
// Submenus (UI SDK Menu: "the pointer can travel diagonally into the submenu without accidentally choosing an item it
// passes over"). Radix draws a shape once, when the pointer leaves the submenu trigger, and drops it after 300 ms.
// Here each menu level uses lib/safe-polygon.ts, as the Menubar does: the shape is the hull of the last pointer
// position and all 4 corners of the open submenu, drawn again on every move. An item or submenu trigger the pointer
// crosses on the way is held back (its pointermove is prevented, so Radix does not focus it). A move outside the shape
// lets it respond at once, and a pointer that stops inside it lets it respond after 50 ms. There is no fixed window.
// Radix's own 300 ms shape stays on. The release focuses the item itself, so that shape does not delay it. Mouse only.
//
// Arrow keys wrap from the last item to the first and back, in the menu and in every submenu (BHV-DROPDOWN-MENU-014).
// Radix stops at the ends unless loop is set, so loop defaults to true here, as in the Menubar's menus and the Command.
// Pass loop={false} to stop at the ends. Checkbox and radio items keep the menu open (see keepOpen below).
//
// Escape inside a submenu closes only that submenu and puts focus on its trigger. Radix closes the whole menu. A second
// Escape closes the menu, even one pressed while the submenu is still fading. DropdownMenuSub is controlled inside for
// this, and still takes open, defaultOpen and onOpenChange as before.
//
// Phones: under 640px every menu, and every submenu, opens as a tray along the bottom edge over a scrim, with 48 tall
// items. It is CSS only, so focus, keys and dismissal are the same as on a wide screen.
//
// Serves vois-components JOB-EXPOSE-ACTIONS (a set of actions behind one trigger). For choosing a value for a field,
// use the Select.
import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { createSafePolygon, type SafePolygonController } from "@/lib/safe-polygon"

function Check(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d="M20 6 9 17l-5-5" /></svg>
}
function Dot(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><circle cx="12" cy="12" r="5" /></svg>
}
function ChevronRight(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d="m9 18 6-6-6-6" /></svg>
}

// Radix waits for the close animation before it unmounts the menu, so the fade needs keyframes.
const menuKeyframes =
  "@keyframes vois-menu-in{from{opacity:0;transform:scale(0.96)}}@keyframes vois-menu-out{to{opacity:0;transform:scale(0.96)}}@keyframes vois-menu-fade-in{from{opacity:0}}@keyframes vois-menu-fade-out{to{opacity:0}}" +
  // Under 640px a menu is a tray at the bottom of the screen [PATH-D]. Radix places the menu in a fixed wrapper with
  // inline styles. A filling animation ranks above inline styles, so it moves the wrapper without an override flag. The
  // rules for the menu are unlayered, so they beat its utility classes. The shadow spread is the scrim.
  "@media (max-width:39.9375em){[data-radix-popper-content-wrapper]:has(>[data-slot^=dropdown-menu]){animation:vois-menu-tray-place var(--motion-duration-instant) both}" +
  "[data-radix-popper-content-wrapper]>[data-slot^=dropdown-menu]{width:100%;max-width:none;max-height:80dvh;border-width:1px 0 0;border-radius:var(--shape-rounded) var(--shape-rounded) 0 0;padding-bottom:calc(var(--space-padding-x-small) + env(safe-area-inset-bottom));box-shadow:0 0 0 100vmax var(--bg-overlay-dark)}" +
  "[data-radix-popper-content-wrapper]>[data-slot^=dropdown-menu] [role^=menuitem]{min-height:48px}}" +
  "@media (max-width:39.9375em) and (prefers-reduced-motion:no-preference){[data-radix-popper-content-wrapper]>[data-slot^=dropdown-menu][data-state=open]{animation:vois-menu-tray-in var(--motion-duration-base) var(--motion-ease-standard)}}" +
  "@keyframes vois-menu-tray-place{from,to{transform:none;top:auto;right:0;bottom:0;left:0;min-width:0}}" +
  "@keyframes vois-menu-tray-in{from{transform:translateY(100%)}}"

const surface = [
  "z-[var(--z-dropdown)] min-w-[8rem] overflow-x-hidden overflow-y-auto p-[var(--space-padding-x-small)]",
  "rounded-[var(--shape-rounded)] border text-[color:var(--text-primary)]",
  "motion-safe:data-[state=open]:animate-[vois-menu-in_var(--motion-duration-fast)_var(--motion-ease-standard)]",
  "motion-safe:data-[state=closed]:animate-[vois-menu-out_var(--motion-duration-instant)_var(--motion-ease-standard)_forwards]",
  "motion-reduce:data-[state=open]:animate-[vois-menu-fade-in_var(--motion-duration-fast)_var(--motion-ease-standard)]",
  "motion-reduce:data-[state=closed]:animate-[vois-menu-fade-out_var(--motion-duration-instant)_var(--motion-ease-standard)_forwards]",
]

// The fill. Solid is the default. material="glass" is the standard glass tier (vois-tokens DS-GLASS): its own fill,
// edge, highlight and shadow, an opaque fallback, and no blur under reduced transparency. The string is glass.standard
// from the vois-glass item (lib/glass.ts), copied here so the menu installs without it; check-registry.test.mjs keeps
// the two equal.
type Material = "solid" | "glass"
const GLASS_STANDARD = "border-[color:var(--border-pretty)] bg-[color:var(--elevation-surface-popup)] shadow-[inset_0_1px_0_var(--glass-highlight-standard),var(--glass-shadow-standard)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:border-[color:var(--glass-stroke-standard)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:bg-[color:var(--glass-tint-standard)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-blur-[var(--glass-blur-standard)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-saturate-[1.6] [@media(prefers-reduced-transparency:reduce)]:border-[color:var(--border-pretty)] [@media(prefers-reduced-transparency:reduce)]:bg-[color:var(--elevation-surface-popup)] [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none"
const fill = (material: Material) =>
  material === "glass"
    ? GLASS_STANDARD
    : "border-[color:var(--border-pretty)] bg-[color:var(--elevation-surface-popup)] shadow-[var(--shadow-medium)]"

// Every item shares this. data-* variants come after hover and focus, so each is guarded.
const itemBase = [
  "relative flex w-full cursor-default items-center gap-[var(--space-padding-x-small)] rounded-[var(--shape-subtle)] select-none",
  "py-[var(--space-padding-2x-small)] pr-[var(--space-padding-x-small)] pl-[var(--space-padding-small)]",
  "bg-[color:var(--select-resting)] text-[color:var(--text-state-resting)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]",
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
  "data-[highlighted]:bg-[color:var(--select-hover)] data-[highlighted]:text-[color:var(--text-state-hover)]",
  "data-[disabled]:pointer-events-none data-[disabled]:bg-transparent data-[disabled]:text-[color:var(--text-state-disabled)]",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[var(--size-20)]",
]

// One level is the root menu or one submenu. It holds the controller for the items in it, and which of its submenus is open.
type OpenSub = { trigger: React.RefObject<HTMLElement | null>; content: React.RefObject<HTMLElement | null> }
type Level = { safe: SafePolygonController<HTMLElement>; open: { current: OpenSub | null } }
type SubState = { open: boolean; setOpen: (open: boolean) => void; trigger: React.RefObject<HTMLElement | null>; content: React.RefObject<HTMLElement | null> }
const LevelContext = React.createContext<Level | null>(null)
const SubContext = React.createContext<SubState | null>(null)

function useLevel(): Level {
  const [level] = React.useState<Level>(() => {
    const open: Level["open"] = { current: null }
    const safe = createSafePolygon<HTMLElement>({
      rect: () => {
        const r = open.current?.content.current?.getBoundingClientRect()
        return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom } : null
      },
      // The held item may respond. A submenu trigger responds by opening its submenu, as it does after Radix's own hover wait.
      release: (item) => {
        if (!item.isConnected || item.hasAttribute("data-disabled")) return
        item.focus({ preventScroll: true })
        if (item.dataset.slot === "dropdown-menu-sub-trigger") item.click()
      },
    })
    return { safe, open }
  })
  React.useEffect(() => level.safe.cancel, [level])
  return level
}

// The pointer handlers of a menu level's content. Every mouse move redraws the shape from the last point. The submenu is
// inside its parent's content, so its moves reach the parent's handler too, with a target that is not the held item.
function levelPointer<E extends HTMLElement>(level: Level, onPointerMove?: React.PointerEventHandler<E>, onPointerLeave?: React.PointerEventHandler<E>) {
  return {
    onPointerMove: (event: React.PointerEvent<E>) => {
      onPointerMove?.(event)
      if (event.pointerType !== "mouse") return
      const over = event.target instanceof Element ? event.target.closest<HTMLElement>('[role^="menuitem"]') : null
      level.safe.move({ x: event.clientX, y: event.clientY }, over)
    },
    onPointerLeave: (event: React.PointerEvent<E>) => {
      onPointerLeave?.(event)
      if (event.pointerType === "mouse") level.safe.reset()
    },
  }
}

// The pointer handlers of an item (or submenu trigger) in a level. Radix focuses an item on every pointer move, so a held
// item is prevented on every move, not only on the first.
function useHold<E extends HTMLElement>(onPointerMove?: React.PointerEventHandler<E>, onPointerLeave?: React.PointerEventHandler<E>) {
  const level = React.useContext(LevelContext)
  const held = React.useRef(false)
  return {
    onPointerMove: (event: React.PointerEvent<E>) => {
      onPointerMove?.(event)
      held.current = false
      const item = event.currentTarget
      if (!level || event.defaultPrevented || event.pointerType !== "mouse" || item.hasAttribute("data-disabled")) return
      // The trigger of the open submenu is where the pointer starts from. It is never held.
      if (level.open.current?.trigger.current === item) return
      if (level.safe.enter(item, { x: event.clientX, y: event.clientY })) {
        held.current = true
        event.preventDefault()
      }
    },
    onPointerLeave: (event: React.PointerEvent<E>) => {
      onPointerLeave?.(event)
      const item = event.currentTarget
      const wasHeld = held.current && document.activeElement !== item
      held.current = false
      level?.safe.leave(item)
      // Radix answers a pointer that leaves an item by focusing the menu itself, and that focus move closes the open
      // submenu. A pointer that leaves a held item is on its way to the submenu, so Radix is not told.
      if (event.pointerType === "mouse" && wasHeld) event.preventDefault()
    },
  }
}

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value
}

function DropdownMenu(props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal(props: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger(props: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  collisionPadding = 8,
  loop = true,
  material = "solid",
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content> & { material?: Material }) {
  const level = useLevel()
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-material={material}
        loop={loop}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(
          surface,
          fill(material),
          "max-h-(--radix-dropdown-menu-content-available-height) origin-(--radix-dropdown-menu-content-transform-origin)",
          className
        )}
        {...props}
        {...levelPointer(level, onPointerMove, onPointerLeave)}
      >
        <style href="vois-menu-keyframes" precedence="default">
          {menuKeyframes}
        </style>
        <LevelContext.Provider value={level}>{children}</LevelContext.Provider>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuItem({
  className,
  inset,
  size = "default",
  variant = "default",
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & { inset?: boolean; size?: "default" | "sm"; variant?: "default" | "destructive" }) {
  const hold = useHold<HTMLDivElement>(onPointerMove, onPointerLeave)
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset ? "" : undefined}
      data-variant={variant}
      data-size={size}
      className={cn(
        itemBase,
        size === "sm" ? "min-h-[var(--size-32)]" : "min-h-[var(--size-40)]",
        inset && "pl-[var(--space-40)]",
        variant === "destructive" &&
          "text-[color:var(--text-negative)] data-[highlighted]:bg-[color:var(--select-negative)] data-[highlighted]:text-[color:var(--text-negative)] data-[disabled]:text-[color:var(--text-state-disabled)]",
        className
      )}
      {...props}
      {...hold}
    />
  )
}

// Checkbox and radio items keep the menu open when chosen, so several settings can be changed in one visit
// (BHV-DROPDOWN-MENU-003). Radix closes the menu on every item unless onSelect calls preventDefault, so this does that
// after the caller's onSelect. Pass closeOnSelect to close the menu as a plain item does. A caller's own
// preventDefault still keeps it open. Radix toggles the value either way.
function keepOpen<E extends Event>(closeOnSelect: boolean, onSelect: ((event: E) => void) | undefined) {
  return (event: E) => {
    onSelect?.(event)
    if (!closeOnSelect) event.preventDefault()
  }
}

// Checked items show their mark at the start, in a 20 box, so labels line up with plain items that have an icon.
function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  closeOnSelect = false,
  onSelect,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & { closeOnSelect?: boolean }) {
  const hold = useHold<HTMLDivElement>(onPointerMove, onPointerLeave)
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      checked={checked}
      onSelect={keepOpen(closeOnSelect, onSelect)}
      className={cn(
        itemBase,
        "min-h-[var(--size-40)]",
        "data-[state=checked]:not-data-[highlighted]:not-data-[disabled]:bg-[color:var(--select-soft-active)] data-[state=checked]:not-data-[highlighted]:not-data-[disabled]:[&_[data-slot$=-shortcut]]:text-[color:var(--text-secondary)] data-[state=checked]:not-data-[disabled]:text-[color:var(--text-accent)]",
        className
      )}
      {...props}
      {...hold}
    >
      <span className="flex size-[var(--size-20)] items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Check />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup(props: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  closeOnSelect = false,
  onSelect,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & { closeOnSelect?: boolean }) {
  const hold = useHold<HTMLDivElement>(onPointerMove, onPointerLeave)
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      onSelect={keepOpen(closeOnSelect, onSelect)}
      className={cn(
        itemBase,
        "min-h-[var(--size-40)]",
        "data-[state=checked]:not-data-[highlighted]:not-data-[disabled]:bg-[color:var(--select-soft-active)] data-[state=checked]:not-data-[highlighted]:not-data-[disabled]:[&_[data-slot$=-shortcut]]:text-[color:var(--text-secondary)] data-[state=checked]:not-data-[disabled]:text-[color:var(--text-accent)]",
        className
      )}
      {...props}
      {...hold}
    >
      <span className="flex size-[var(--size-20)] items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <Dot />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({ className, inset, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & { inset?: boolean }) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset ? "" : undefined}
      className={cn(
        "px-[var(--space-padding-small)] py-[var(--space-padding-2x-small)] text-[color:var(--text-hint)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-semi-bold)]",
        inset && "pl-[var(--space-40)]",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("mx-[var(--space-24)] my-[var(--space-12)] h-px bg-[color:var(--border-pretty)]", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn("ml-auto text-[color:var(--text-hint)] text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-medium)]", className)}
      {...props}
    />
  )
}

// Controlled inside, so that Escape in the submenu can close it alone. open, defaultOpen and onOpenChange work as they do in Radix.
function DropdownMenuSub({ open: openProp, defaultOpen = false, onOpenChange, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  const level = React.useContext(LevelContext)
  const [inner, setInner] = React.useState(defaultOpen)
  const open = openProp ?? inner
  const trigger = React.useRef<HTMLElement | null>(null)
  const content = React.useRef<HTMLElement | null>(null)
  const setOpen = React.useCallback(
    (next: boolean) => {
      setInner(next)
      onOpenChange?.(next)
    },
    [onOpenChange]
  )
  // While this submenu is open, its level holds items for the pointer that is heading to it. Closing ends the hold.
  React.useEffect(() => {
    if (!level || !open) return
    const mine: OpenSub = { trigger, content }
    level.open.current = mine
    return () => {
      if (level.open.current === mine) level.open.current = null
      level.safe.cancel()
    }
  }, [level, open])
  const state = React.useMemo(() => ({ open, setOpen, trigger, content }), [open, setOpen])
  return (
    <SubContext.Provider value={state}>
      <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" open={open} onOpenChange={setOpen} {...props} />
    </SubContext.Provider>
  )
}

function DropdownMenuSubTrigger({ className, inset, children, ref, onPointerMove, onPointerLeave, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean }) {
  const sub = React.useContext(SubContext)
  const hold = useHold<HTMLDivElement>(onPointerMove, onPointerLeave)
  const setTrigger = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (sub) sub.trigger.current = el
      setRef(ref, el)
    },
    [sub, ref]
  )
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset ? "" : undefined}
      className={cn(itemBase, "min-h-[var(--size-40)]", "data-[state=open]:bg-[color:var(--select-hover)]", inset && "pl-[var(--space-40)]", className)}
      {...props}
      {...hold}
      ref={setTrigger}
    >
      {children}
      <ChevronRight className="ml-auto" />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({ className, collisionPadding = 8, loop = true, material = "solid", children, ref, onEscapeKeyDown, onPointerMove, onPointerLeave, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent> & { material?: Material }) {
  const level = useLevel()
  const sub = React.useContext(SubContext)
  const setContent = React.useCallback(
    (el: HTMLDivElement | null) => {
      if (sub) sub.content.current = el
      setRef(ref, el)
    },
    [sub, ref]
  )
  const content = (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      data-material={material}
      loop={loop}
      collisionPadding={collisionPadding}
      className={cn(surface, fill(material), "origin-(--radix-dropdown-menu-content-transform-origin)", className)}
      {...props}
      {...levelPointer(level, onPointerMove, onPointerLeave)}
      ref={setContent}
      // Radix closes the whole menu on Escape here. Close this submenu alone, and leave focus on its trigger.
      onEscapeKeyDown={(event) => {
        onEscapeKeyDown?.(event)
        if (event.defaultPrevented || !sub) return
        // A submenu that is already closing is still mounted for its exit animation, and is still the top layer. An Escape
        // that reaches it now is the second one, so let Radix close the menu.
        if (!sub.open) return
        event.preventDefault()
        sub.setOpen(false)
        sub.trigger.current?.focus()
      }}
    >
      <style href="vois-menu-keyframes" precedence="default">
        {menuKeyframes}
      </style>
      <LevelContext.Provider value={level}>{children}</LevelContext.Provider>
    </DropdownMenuPrimitive.SubContent>
  )
  // A glass menu's backdrop-filter clips anything fixed inside it, and a glass submenu inside it would be glass on glass
  // (DS-GLASS-006). So a glass submenu always renders in a portal, next to its parent, not inside it.
  return material === "glass" ? <DropdownMenuPrimitive.Portal>{content}</DropdownMenuPrimitive.Portal> : content
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
