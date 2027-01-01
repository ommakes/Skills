"use client"

// Vois Button. Replaces shadcn/ui's components/ui/button.tsx and keeps its variant and size names, so
// shadcn components that call buttonVariants({ variant: "outline" }) or size "icon" keep working.
//
// Colors carry a `color:` type hint (bg-, text-, border-, outline-) so tailwind-merge in cn() merges
// them correctly, and a className override such as bg-[color:var(--bg-surface)] replaces the variant's.
//
// Every value is a Vois token from vois-tokens (registry item vois-tokens). Heights: sm 28, default 36
// (the web default), lg 48 (the native default), circular 56 (vois-tokens DS-COMPONENT-007). Icon-only sizes
// step up on a coarse pointer (DS-ICON-003). The arbitrary [@media(any-pointer:coarse)]: variant works on any
// Tailwind 4 (the named any-pointer-coarse: variant needs 4.1). A className that overrides an icon size
// (size-10) holds on a fine pointer only: tailwind-merge keeps the coarse class, so add its coarse twin too.
// Press: scale 0.96 for a pointer press only, never a keyboard press or under reduced motion, timed by the
// motion tokens (DS-ANIMATION-008, DS-ANIMATION-003, DS-ANIMATION-004, DS-MOTION-001). `static` turns it off.
// Layout follows the Figma Primary Button: container padding (8 at every text size), then a label frame
// holding centered text, with optional leading and trailing icons outside it. The label's inset is 4px at sm
// (--space-padding-2x-small) and 8px at default and lg (--space-padding-x-small), so the icon side is 4 or 8px
// tighter than the text side and the icon sits that far from the text (vois-tokens DS-SURFACE-004).
// `loading` locks the button at once (aria-busy and aria-disabled, presses ignored) but shows nothing for the first
// SPINNER_DELAY (400ms), so a quick action never flashes. After that the Spinner shows over the content without changing
// the width, and once shown it stays at least SPINNER_MIN_DURATION (500ms); the button stays locked while it shows, so
// what you see and what you can press agree (useDelayedLoading from vois-spinner). After about a second of loading, a
// polite live region says `loadingLabel` ("Loading"), so a quick action stays silent and the button's own name never
// changes (DS-A11Y-037). The region is portaled to <body>, outside the button, so it touches neither the name nor the layout.
// `collapsed` is for a committing action whose surface closes next (vois-components motion-context.md section 3): the
// button locks at once like `loading`, eases to its disabled look, and narrows to a circle holding a Spinner over
// --motion-duration-fast with --motion-ease-standard, the label fading out in the same move. It never disables in the
// DOM, so focus stays, and its name becomes `collapsedLabel` ("Confirming…"). Setting it back to false returns the button
// at once (a failure). Reduced motion: no narrowing, the label and the Spinner crossfade in place (DS-ANIMATION-004).
// The narrowing is plain CSS on an inline width, so the Button still installs without Motion. Use it with the default
// and destructive variants; elsewhere use `loading`.
// `type` defaults to "button", so a Button inside a form submits it only when given type="submit".
// registry/FIGMA-TODO.md lists the choices still to check against Figma.
import * as React from "react"
import { createPortal } from "react-dom"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"
import { Spinner, useDelayedLoading } from "@/components/ui/spinner"

// glass.subtle from the vois-glass item (lib/glass.ts), copied here so the Button installs without it;
// check-registry.test.mjs keeps the two equal.
const GLASS_SUBTLE = "border-[color:var(--border-interactive)] bg-[color:var(--elevation-surface-small)] shadow-[inset_0_1px_0_var(--glass-highlight-subtle),var(--glass-shadow-subtle)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:border-[color:var(--glass-stroke-subtle)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:bg-[color:var(--glass-tint-subtle)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-blur-[var(--glass-blur-subtle)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:backdrop-saturate-150 [@media(prefers-reduced-transparency:reduce)]:border-[color:var(--border-interactive)] [@media(prefers-reduced-transparency:reduce)]:bg-[color:var(--elevation-surface-small)] [@media(prefers-reduced-transparency:reduce)]:backdrop-filter-none"

const buttonVariantStyles = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-0 whitespace-nowrap select-none",
    // Label weight from the Figma Typography variables. The font family is inherited from the page, like
    // stock shadcn, so a Button never switches font on its own.
    "[font-weight:var(--font-weight-semi-bold)]",
    // DS-SHAPE-008: tan(atan2(height, default height)) gives a unitless height ratio.
    "rounded-[var(--shape-button-base)] supports-[width:calc(1px*tan(atan2(1px,1px)))]:rounded-[calc(var(--shape-button-base)*tan(atan2(var(--vois-button-size,var(--size-action-large)),var(--size-action-large))))]",
    // Color and press motion come from the motion tokens. A keyboard press does not animate.
    "transition-[scale,color,background-color,border-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] motion-reduce:transition-[color,background-color,border-color]",
    "focus-visible:transition-none",
    // The native outline follows the resolved corners, including when grouped buttons square off a seam.
    "focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
    // Hit area at least --hit-area-min in both directions, without changing the visible size (DS-A11Y-001).
    // On a coarse pointer (any-pointer: coarse, so a touchscreen laptop counts) it is --hit-area-coarse (48).
    "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
    "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]",
    "disabled:pointer-events-none aria-disabled:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    // Loading: everything but the spinner turns transparent and keeps its space, so the width holds.
    "data-[loading=true]:[&>:not([data-slot=button-spinner])]:opacity-0",
    // Collapsed: the width (set inline) and the corners ease to a circle, and the label fades out, all in one token.
    "data-[collapsed=true]:overflow-clip data-[collapsed=true]:rounded-[calc(var(--vois-button-size)/2)]!",
    "data-[collapsed=true]:transition-[color,background-color,border-color,width,border-radius] data-[collapsed=true]:motion-reduce:transition-[color,background-color,border-color]",
    "data-[collapsed=true]:[&>:not([data-slot=button-spinner])]:opacity-0 data-[collapsed=true]:[&>*]:transition-opacity data-[collapsed=true]:[&>*]:duration-[var(--motion-duration-fast)] data-[collapsed=true]:[&>*]:ease-[var(--motion-ease-standard)]",
  ],
  {
    variants: {
      // Colors follow the Figma button sets. Each variant sets its own focus ring color (the base sets only
      // the width and offset), so the color never depends on tailwind-merge. Disabled text is
      // --text-state-disabled, as in Figma.
      variant: {
        default: [
          "bg-[color:var(--action-primary-resting)] text-[color:var(--action-primary-text)] focus-visible:outline-[color:var(--action-primary-focus)]",
          "hover:bg-[color:var(--action-primary-hover)] active:bg-[color:var(--action-primary-pressed)]",
          "disabled:bg-[color:var(--action-primary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
          "data-[collapsed=true]:bg-[color:var(--action-primary-disabled)] data-[collapsed=true]:text-[color:var(--text-state-disabled)]",
        ],
        destructive: [
          "bg-[color:var(--solid-negative-resting)] text-[color:var(--text-on-dark)] focus-visible:outline-[color:var(--solid-negative-focus)]",
          "hover:bg-[color:var(--solid-negative-hover)] active:bg-[color:var(--solid-negative-pressed)]",
          "disabled:bg-[color:var(--action-secondary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
          "data-[collapsed=true]:bg-[color:var(--action-secondary-disabled)] data-[collapsed=true]:text-[color:var(--text-state-disabled)]",
        ],
        // The primary button of a payment action only (DS-COLOR-012). Figma has no solid green set yet, so hover and
        // press darken --base-positive.
        positive: [
          "bg-[color:var(--base-positive)] text-[color:var(--label-on-solid-text-on-dark)] focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:brightness-95 active:brightness-90",
          "disabled:bg-[color:var(--action-secondary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
          "data-[collapsed=true]:bg-[color:var(--action-secondary-disabled)] data-[collapsed=true]:text-[color:var(--text-state-disabled)]",
        ],
        "destructive-soft": [
          "bg-[color:var(--soft-negative-resting)] text-[color:var(--text-negative)] focus-visible:outline-[color:var(--soft-negative-focus)]",
          "hover:bg-[color:var(--soft-negative-hover)] active:bg-[color:var(--soft-negative-pressed)]",
          "disabled:bg-[color:var(--soft-negative-disabled)] disabled:text-[color:var(--soft-negative-disabled-text)]",
        ],
        secondary: [
          "border border-[color:var(--border-interactive)] bg-[color:var(--action-secondary-resting)] text-[color:var(--text-primary)] focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:bg-[color:var(--action-secondary-hover)] active:border-[color:var(--border-transparent)] active:bg-[color:var(--action-secondary-pressed)]",
          "disabled:border-[color:var(--border-state-disabled)] disabled:bg-[color:var(--action-secondary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
        ],
        // Vois has no separate outline component: outline is the Secondary look, so shadcn components that
        // ask for outline get it.
        outline: [
          "border border-[color:var(--border-interactive)] bg-[color:var(--action-secondary-resting)] text-[color:var(--text-primary)] focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:bg-[color:var(--action-secondary-hover)] active:border-[color:var(--border-transparent)] active:bg-[color:var(--action-secondary-pressed)]",
          "disabled:border-[color:var(--border-state-disabled)] disabled:bg-[color:var(--action-secondary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
        ],
        auxiliary: [
          "bg-[color:var(--action-auxiliary-resting)] text-[color:var(--text-auxiliary)] focus-visible:outline-[color:var(--action-auxiliary-focus)]",
          "hover:bg-[color:var(--action-auxiliary-hover)] active:bg-[color:var(--action-auxiliary-pressed)]",
          "disabled:bg-[color:var(--action-auxiliary-disabled)] disabled:text-[color:var(--text-state-disabled)]",
        ],
        ghost: [
          "bg-transparent text-[color:var(--text-state-resting)] focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:bg-[color:var(--bg-hover)] hover:text-[color:var(--text-state-hover)] active:bg-[color:var(--action-ghost-pressed)] active:text-[color:var(--text-primary)]",
          "disabled:text-[color:var(--text-state-disabled)]",
        ],
        // Frosted glass, subtle tier (Figma Icon Button Glass, vois-tokens DS-GLASS): for an icon button floating over an
        // image, video or map only (DS-GLASS-001). Hover steps to the standard tint, pressed to the strong one. Opaque
        // fallback first, no blur under reduced transparency.
        glass: [
          "border",
          GLASS_SUBTLE,
          "text-[color:var(--icon-primary)] focus-visible:outline-[color:var(--border-state-focus)]",
          "supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:hover:bg-[color:var(--glass-tint-standard)] supports-[(backdrop-filter:blur(1px))_or_(-webkit-backdrop-filter:blur(1px))]:active:bg-[color:var(--glass-tint-strong)]",
          "[@media(prefers-reduced-transparency:reduce)]:hover:bg-[color:var(--elevation-surface-small)] [@media(prefers-reduced-transparency:reduce)]:active:bg-[color:var(--elevation-surface-small)]",
          "disabled:text-[color:var(--icon-state-disabled)]",
        ],
        // The light gray icon button (Figma Icon Button Soft, vois-tokens DS-ICON-007): a resting fill one step above the
        // ghost's hover, so a resting Soft never looks like a hovered ghost. Alpha fills, so it reads on a page, a card or
        // an image.
        soft: [
          "bg-[color:var(--action-icon-soft-resting)] text-[color:var(--icon-primary)] focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:bg-[color:var(--action-icon-soft-hover)] active:bg-[color:var(--action-icon-soft-pressed)]",
          "disabled:bg-[color:var(--action-icon-soft-disabled)] disabled:text-[color:var(--icon-state-disabled)]",
        ],
        link: [
          "text-[color:var(--action-link-active)] underline-offset-4 focus-visible:outline-[color:var(--border-state-focus)]",
          "hover:text-[color:var(--action-link-hover)] hover:underline focus-visible:text-[color:var(--action-link-focus)]",
          "disabled:text-[color:var(--action-text-disabled)]",
        ],
      },
      size: {
        // Container padding 8 / 8 / 8, then the label's own inset 4 / 8 / 8 (LABEL_INSET): text sits 12 / 16 / 16
        // from the edge, as in Figma, and an icon sits 8 from it.
        sm: "[--vois-button-size:var(--size-action-medium)] h-[var(--vois-button-size)] px-[var(--space-padding-x-small)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [&_svg:not([class*='size-'])]:size-[var(--size-icon-small)]",
        default: "[--vois-button-size:var(--size-action-large)] h-[var(--vois-button-size)] px-[var(--space-padding-x-small)] text-[length:var(--font-size-small)] leading-[var(--line-height-small)] [&_svg:not([class*='size-'])]:size-[var(--size-20)]",
        lg: "[--vois-button-size:var(--size-action-x-large)] h-[var(--vois-button-size)] px-[var(--space-padding-x-small)] text-[length:var(--font-size-medium)] leading-[var(--line-height-medium)] [&_svg:not([class*='size-'])]:size-[var(--size-20)]",
        // Icon-only sizes (DS-ICON-003): 28 / 36 / 48 with 16 / 20 / 24 glyphs, one step up on a coarse pointer:
        // 36 / 48 / 56 with 20 / 24 / 28 glyphs. Text sizes keep their height on touch; only their hit area grows.
        "icon-sm": "[--vois-button-size:var(--size-action-medium)] size-[var(--vois-button-size)] [&_svg:not([class*='size-'])]:size-[var(--size-icon-small)] [@media(any-pointer:coarse)]:[--vois-button-size:var(--size-action-large)] [@media(any-pointer:coarse)]:[&_svg:not([class*='size-'])]:size-[var(--size-20)]",
        icon: "[--vois-button-size:var(--size-action-large)] size-[var(--vois-button-size)] [&_svg:not([class*='size-'])]:size-[var(--size-20)] [@media(any-pointer:coarse)]:[--vois-button-size:var(--size-action-x-large)] [@media(any-pointer:coarse)]:[&_svg:not([class*='size-'])]:size-[var(--size-icon-medium)]",
        "icon-lg": "[--vois-button-size:var(--size-action-x-large)] size-[var(--vois-button-size)] [&_svg:not([class*='size-'])]:size-[var(--size-icon-medium)] [@media(any-pointer:coarse)]:[--vois-button-size:var(--size-56)] [@media(any-pointer:coarse)]:[&_svg:not([class*='size-'])]:size-[var(--size-icon-large)]",
        circular: "size-[var(--size-action-circular)] rounded-full [&_svg:not([class*='size-'])]:size-[var(--size-icon-medium)]",
      },
      // The press scale. The Button's `static` prop sets this to false.
      press: {
        true: "motion-safe:[&:active:not(:focus-visible)]:scale-[0.96]",
        false: "",
      },
    },
    // Icon sizes keep their own Action Icon color contract. Text buttons using ghost/outline
    // retain their existing component colors. Soft already uses the Action Icon Soft family.
    compoundVariants: [
      {
        variant: "ghost",
        size: ["icon-sm", "icon", "icon-lg", "circular"],
        class: [
          "bg-[color:var(--action-icon-resting)] hover:bg-[color:var(--action-icon-hover)] active:bg-[color:var(--action-icon-pressed)] disabled:bg-[color:var(--action-icon-disabled)]",
        ],
      },
      {
        variant: "outline",
        size: ["icon-sm", "icon", "icon-lg", "circular"],
        class: [
          "border-[color:var(--action-icon-outlined-border)] bg-[color:var(--action-icon-outlined-resting)] text-[color:var(--icon-primary)] focus-visible:outline-[color:var(--action-icon-outlined-focus-ring)]",
          "hover:bg-[color:var(--action-icon-outlined-hover)] active:border-[color:var(--action-icon-outlined-border-pressed)] active:bg-[color:var(--action-icon-outlined-pressed)]",
          "disabled:border-[color:var(--action-icon-outlined-border-disabled)] disabled:bg-[color:var(--action-icon-outlined-disabled)] disabled:text-[color:var(--icon-state-disabled)]",
        ],
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      press: true,
    },
  }
)

// Merge compound variant overrides as well for consumers of the exported helper.
const buttonVariants = (...args: Parameters<typeof buttonVariantStyles>) => cn(buttonVariantStyles(...args))

const ICON_ONLY = new Set(["icon-sm", "icon", "icon-lg", "circular"])
// The label frame's inset on each side: 4 at sm, 8 at default and lg. It is also the gap between an icon and the text.
const LABEL_INSET = { sm: "px-[var(--space-padding-2x-small)]" } as const
const SPINNER_SIZE = { sm: "sm", "icon-sm": "sm", "icon-lg": "lg", circular: "lg" } as const
// How long the button loads before screen readers hear loadingLabel. A quicker action says nothing.
const LOADING_ANNOUNCE_DELAY = 1000

// True once the page is hydrated: a portal cannot render on the server, and rendering one only on the client during
// hydration would not match the server's HTML.
const noopSubscribe = () => () => {}
function useHydrated() {
  return React.useSyncExternalStore(noopSubscribe, () => true, () => false)
}

// The live region for a loading Button. It mounts empty when loading starts and gets its text after the delay, because a
// screen reader announces a change to a region that is already there, not a region that arrives with its text.
function LoadingStatus({ label }: { label: string }) {
  const hydrated = useHydrated()
  const [speak, setSpeak] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setSpeak(true), LOADING_ANNOUNCE_DELAY)
    return () => window.clearTimeout(timer)
  }, [])
  if (!hydrated) return null
  return createPortal(
    <span data-slot="button-loading-status" role="status" className="sr-only">{speak ? label : ""}</span>,
    document.body
  )
}

type ButtonProps = React.ComponentProps<"button"> &
  Omit<VariantProps<typeof buttonVariants>, "press"> & {
    asChild?: boolean
    /** Turns off the press scale, for buttons in a dense list (DS-ANIMATION-008). */
    static?: boolean
    /** An icon before the label. Sized by the Button; decorative (aria-hidden). */
    leadingIcon?: React.ReactNode
    /** An icon after the label, such as a chevron. Sized by the Button; decorative (aria-hidden). */
    trailingIcon?: React.ReactNode
    /** Ignores clicks at once (aria-busy, aria-disabled). After 400ms shows the Spinner over the content, keeping the width. */
    loading?: boolean
    /** What screen readers hear after about a second of loading, in a polite live region. Defaults to "Loading". */
    loadingLabel?: string
    /**
     * Narrows the button into a circle holding a Spinner, for a committing action whose surface closes next (confirming a
     * payment). Presses are ignored while collapsed. Set it back to false on a failure: the button returns at once.
     */
    collapsed?: boolean
    /** The button's name while collapsed, such as "Confirming…". Without it the name stays the label. */
    collapsedLabel?: string
  }

function Button({
  className,
  variant = "default",
  size = "default",
  static: isStatic = false,
  asChild = false,
  leadingIcon,
  trailingIcon,
  loading = false,
  loadingLabel = "Loading",
  collapsed = false,
  collapsedLabel,
  ref,
  type,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const iconOnly = ICON_ONLY.has(size ?? "default")
  // The spinner waits SPINNER_DELAY before it shows and then stays SPINNER_MIN_DURATION. The lock does not wait.
  const showSpinner = useDelayedLoading(loading)
  const busy = loading || showSpinner || collapsed
  const own = React.useRef<HTMLElement | null>(null)
  const setRef = React.useCallback((el: HTMLButtonElement | null) => {
    own.current = el
    if (typeof ref === "function") ref(el)
    else if (ref) ref.current = el
  }, [ref])

  // Collapse: hold the current width inline, then set it to the height, so the CSS transition narrows it to a circle.
  // Coming back clears the width at once. Reduced motion keeps the width and only crossfades.
  React.useLayoutEffect(() => {
    const el = own.current
    if (!el) return
    if (!collapsed) {
      el.style.width = ""
      return
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
    const width = el.offsetWidth
    const height = el.offsetHeight
    if (width <= height) return
    el.style.width = `${width}px`
    void el.offsetWidth // commit the start width before the end width, so the change transitions
    el.style.width = `${height}px`
  }, [collapsed])
  // A loading or aria-disabled Button ignores activation. aria-disabled alone only blocks the pointer, so
  // a keyboard press, a form submit and an asChild child's own handler are stopped here too.
  const inert = busy || props["aria-disabled"] === true || props["aria-disabled"] === "true"
  const stop = (event: React.SyntheticEvent) => { event.preventDefault(); event.stopPropagation() }

  // Icon-only sizes hold just their icon. Every other size gets the label frame and the icon slots.
  const content = (inner: React.ReactNode) =>
    iconOnly ? (
      inner
    ) : (
      <>
        {/* The label frame lays out its children in a row with Figma's 8px gap, so an icon passed as a child
            (shadcn style) still sits beside the text. leadingIcon and trailingIcon are the Vois way. */}
        {leadingIcon ? <span data-slot="button-icon" data-position="leading" aria-hidden="true" className="inline-flex">{leadingIcon}</span> : null}
        <span data-slot="button-label" className={cn("inline-flex items-center justify-center gap-[var(--space-padding-x-small)] text-center", LABEL_INSET[size as keyof typeof LABEL_INSET] ?? "px-[var(--space-padding-x-small)]")}>{inner}</span>
        {trailingIcon ? <span data-slot="button-icon" data-position="trailing" aria-hidden="true" className="inline-flex">{trailingIcon}</span> : null}
      </>
    )

  const spinner = showSpinner || collapsed ? (
    <span
      data-slot="button-spinner"
      className={cn(
        "absolute inset-0 grid place-items-center",
        // A collapse shows the spinner at once and fades it in with the narrowing (the wait is the collapse itself).
        collapsed && !showSpinner && "transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] starting:opacity-0"
      )}
    >
      <Spinner aria-hidden="true" delay={0} size={SPINNER_SIZE[size as keyof typeof SPINNER_SIZE] ?? "default"} />
    </span>
  ) : null

  const shared = {
    "data-slot": "button",
    "data-variant": variant,
    "data-size": size,
    // data-loading is the look (label hidden, spinner shown) and starts after the wait; the lock starts at once.
    "data-loading": showSpinner ? "true" : undefined,
    "data-collapsed": collapsed ? "true" : undefined,
    ...(collapsed && collapsedLabel ? { "aria-label": collapsedLabel } : {}),
    "aria-busy": busy || undefined,
    "aria-disabled": busy || props["aria-disabled"] || undefined,
    className: cn(buttonVariants({ variant, size, press: !isStatic && !busy, className })),
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (inert) return stop(event)
      onClick?.(event)
    },
  }

  // It unmounts when loading ends, so each loading run starts its own delay.
  const status = loading ? <LoadingStatus label={loadingLabel} /> : null

  // From a server page the child can arrive as a lazy node, which isValidElement calls no element. toArray unwraps it.
  const only = asChild ? React.Children.toArray(children) : []
  const child = only.length === 1 ? only[0] : null
  if (React.isValidElement<{ children?: React.ReactNode; onClick?: React.MouseEventHandler; type?: string }>(child)) {
    // Slot runs the child's own onClick before the Button's, so the child's handler is guarded here. The child keeps
    // its own type: it may be a link, which has none. A native <button> child with no type gets "button", like the
    // Button itself.
    const childClick = child.props.onClick
    const childType = type ?? (child.type === "button" && child.props.type === undefined ? "button" : undefined)
    // A disabled link can't be followed and leaves the tab order (BHV-BUTTON-008). A plain <a> loses its href, so a
    // middle-click and "Open in new tab" do nothing too. A router link component keeps its href (it may need one), so
    // its middle-click is stopped here; drop its href yourself if "Open in new tab" from the context menu matters.
    const disabled = props["aria-disabled"] === true || props["aria-disabled"] === "true"
    const disabledLink = disabled
      ? { tabIndex: -1, onAuxClick: stop, ...(child.type === "a" ? { href: undefined } : {}) }
      : {}
    return (
      <>
        <Slot.Root {...props} ref={setRef} {...(childType ? { type: childType } : {})} {...shared}>
          {React.cloneElement(
            child,
            { onClick: (event: React.MouseEvent) => (inert ? stop(event) : childClick?.(event)), ...disabledLink },
            <>{content(child.props.children)}{spinner}</>
          )}
        </Slot.Root>
        {status}
      </>
    )
  }

  return (
    <>
      <button {...props} ref={setRef} type={type ?? "button"} {...shared}>
        {content(children)}
        {spinner}
      </button>
      {status}
    </>
  )
}

export { Button, buttonVariants }
