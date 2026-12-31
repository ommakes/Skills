"use client"

// Vois Avatar. Replaces shadcn/ui's components/ui/avatar.tsx (Radix Avatar) with the same parts
// (Avatar, AvatarImage, AvatarFallback), plus `size` and optional `status` on Avatar and `variant` on AvatarFallback.
//
// From the Figma Avatar set (Indicators page). A circle (--shape-circle) with a 2px --border-overlap
// ring outside it, so stacked avatars stay apart; the ring does not change the size.
// Sizes come from the --size-avatar-* tokens: xs 24, sm 28, md 40 (the default), lg 56, xl 72.
// The initials follow Figma's type for that size: 12/16 medium at 24, 14/20 semibold at 28, 16/24
// semibold at 40, 20/28 semibold at 56, 24/32 semibold at 72, in --text-secondary.
// Fallback variants:
//   initials (default): --avatar-initials fill.
//   generic: --avatar-generic fill and a person glyph in --icon-subtle, for no name and no photo.
//   invite: --avatar-invite fill (Goldie) with a 1px --avatar-invite-edge inside edge (Goldie-10, 3:1 or more on the page), for someone invited who has
//   not joined yet. Put a short glyph or "+" in it as the child.
// The fallback shows while the image loads and stays if it fails (Radix Avatar), so always pass
// initials or the generic variant. AvatarImage needs an alt; use alt="" when a name sits next to it.
// AvatarImage with loading="lazy" waits to fetch until the avatar is near the viewport (Radix alone fetches every
// photo at once). Changing src keeps the old photo until the new one has loaded, so the initials don't flash.
//
// Serves vois-components JOB-REPRESENT-USER: a profile photo with an initials fallback. A rounded-full
// div with an img or two letters, written by hand, is the lookalike this replaces.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Avatar as AvatarPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const avatarVariants = cva(
  [
    "relative flex shrink-0 overflow-hidden rounded-[var(--shape-circle)] select-none",
    "size-[var(--avatar-size)] shadow-[0_0_0_2px_var(--border-overlap)]",
  ],
  {
    variants: {
      size: {
        xs: "[--avatar-size:var(--size-avatar-x-small)] [--avatar-font-size:var(--font-size-tiny)] [--avatar-line-height:var(--line-height-tiny)] [--avatar-font-weight:var(--font-weight-medium)]",
        sm: "[--avatar-size:var(--size-avatar-small)] [--avatar-font-size:var(--font-size-xsmall)] [--avatar-line-height:var(--line-height-xsmall)] [--avatar-font-weight:var(--font-weight-semi-bold)]",
        md: "[--avatar-size:var(--size-avatar-medium)] [--avatar-font-size:var(--font-size-small)] [--avatar-line-height:var(--line-height-small)] [--avatar-font-weight:var(--font-weight-semi-bold)]",
        lg: "[--avatar-size:var(--size-avatar-large)] [--avatar-font-size:var(--font-size-large)] [--avatar-line-height:var(--line-height-large)] [--avatar-font-weight:var(--font-weight-semi-bold)]",
        xl: "[--avatar-size:var(--size-avatar-x-large)] [--avatar-font-size:var(--font-size-xlarge)] [--avatar-line-height:var(--line-height-xlarge)] [--avatar-font-weight:var(--font-weight-semi-bold)]",
      },
    },
    defaultVariants: { size: "md" },
  }
)

type AvatarStatus = "online" | "offline" | "away" | "busy"

const presence = {
  online: { color: "var(--base-positive)", label: "Online" },
  offline: { color: "var(--text-secondary)", label: "Offline" },
  away: { color: "var(--base-notice)", label: "Away" },
  busy: { color: "var(--base-negative)", label: "Busy" },
} as const

/** Subtract the mark and 2px of clearance from the picture, not from the surrounding surface. */
function avatarCornerMask(x: string, y: string, diameter: string) {
  const radius = `calc(${diameter} / 2 + 2px)`
  return `radial-gradient(circle at ${x} ${y}, transparent ${radius}, var(--base-dark) ${radius})`
}

function Avatar({
  className,
  size = "md",
  status,
  statusLabel,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & VariantProps<typeof avatarVariants> & {
  /** Optional presence, independent of image loading. Omit when presence is unknown or irrelevant. */
  status?: AvatarStatus
  /** Localized text describing the status. Defaults to the English status name. */
  statusLabel?: string
}) {
  if (!status) return <AvatarPrimitive.Root data-slot="avatar" data-size={size} className={cn(avatarVariants({ size }), className)} {...props}>{children}</AvatarPrimitive.Root>
  return (
    <AvatarPrimitive.Root data-slot="avatar" data-size={size} data-status={status} className={cn(avatarVariants({ size }), "overflow-visible shadow-none", className)} {...props}>
      {/* The mask covers the photo, fallback and ordinary overlap ring. The ring's 2px outset shifts the 85% center by 1.4px. */}
      <span className="absolute -inset-[2px] rounded-[inherit]" style={{ maskImage: avatarCornerMask("calc(85% - 1.4px)", "calc(85% - 1.4px)", "var(--size-8)") }}>
        <span className="absolute inset-[2px] flex overflow-hidden rounded-[inherit] shadow-[0_0_0_2px_var(--border-overlap)]">{children}</span>
      </span>
      <span data-slot="avatar-status" aria-hidden="true" className="pointer-events-none absolute left-[85%] top-[85%] size-[var(--size-8)] -translate-x-1/2 -translate-y-1/2 rounded-[var(--shape-circle)]" style={{ backgroundColor: presence[status].color }} />
      <span className="sr-only">{statusLabel || presence[status].label}</span>
    </AvatarPrimitive.Root>
  )
}

/**
 * Keeps the last photo until a new src has loaded too, so swapping photos never flashes the fallback
 * (BHV-AVATAR-005). Radix reads a cached photo as loaded at once, before the page paints, so the swap shows no
 * frame of initials. A src that fails is handed on too, so Radix reports the error and the fallback shows.
 */
function useSteadySrc(src: string | undefined): string | undefined {
  const [shown, setShown] = React.useState(src)
  React.useEffect(() => {
    if (!src) {
      setShown(undefined)
      return
    }
    let live = true
    const img = new Image()
    const settle = () => { if (live) setShown(src) }
    img.onload = settle
    img.onerror = settle
    img.src = src
    return () => { live = false }
  }, [src])
  return shown
}

/**
 * With loading="lazy", true once the avatar is within 200px of the viewport (BHV-AVATAR-004). Radix fetches the
 * photo with new Image(), which has no loading attribute, so the photo's fetch waits here instead. Without
 * IntersectionObserver it is true at once.
 */
function useNearViewport(lazy: boolean): [React.RefCallback<HTMLElement>, boolean] {
  const [near, setNear] = React.useState(!lazy)
  const [node, setNode] = React.useState<HTMLElement | null>(null)
  React.useEffect(() => {
    if (!lazy) return setNear(true)
    if (near || !node) return
    if (typeof IntersectionObserver === "undefined") return setNear(true)
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setNear(true)
    }, { rootMargin: "200px" })
    io.observe(node)
    return () => io.disconnect()
  }, [lazy, near, node])
  return [setNode, near]
}

// src is a string only. Next.js loads React's experimental types, where an img also takes a Blob, and the preload below
// needs an address.
type AvatarImageProps = Omit<React.ComponentProps<typeof AvatarPrimitive.Image>, "src"> & { src?: string }

function AvatarImage({ className, src, loading, ...props }: AvatarImageProps) {
  const [sentinel, near] = useNearViewport(loading === "lazy")
  const shown = useSteadySrc(near ? src : undefined)
  // Until it is near, a hidden mark over the avatar is watched, and the fallback shows (status idle, not error).
  if (!near) return <span ref={sentinel} aria-hidden="true" data-slot="avatar-image-pending" className="pointer-events-none absolute inset-0" />
  // Near, but the first photo is still being fetched: Radix gets it once it has loaded, so it reports no error first.
  if (src && shown === undefined) return null
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      src={shown}
      loading={loading}
      {...props}
    />
  )
}

const avatarFallbackVariants = cva(
  [
    "flex size-full items-center justify-center rounded-[var(--shape-circle)] uppercase",
    "text-[color:var(--text-secondary)] text-[length:var(--avatar-font-size)] leading-[var(--avatar-line-height)] [font-weight:var(--avatar-font-weight)]",
  ],
  {
    variants: {
      variant: {
        initials: "bg-[color:var(--avatar-initials)]",
        generic: "bg-[color:var(--avatar-generic)] text-[color:var(--icon-subtle)]",
        invite: "bg-[color:var(--avatar-invite)] text-[color:var(--text-accent)] shadow-[inset_0_0_0_1px_var(--avatar-invite-edge)]",
      },
    },
    defaultVariants: { variant: "initials" },
  }
)

function PersonGlyph(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <circle cx="12" cy="8" r="4.5" />
      <path d="M3.5 20.5c0-4.2 3.8-7 8.5-7s8.5 2.8 8.5 7c0 .3-.2.5-.5.5H4c-.3 0-.5-.2-.5-.5Z" />
    </svg>
  )
}

function AvatarFallback({
  className,
  variant = "initials",
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & VariantProps<typeof avatarFallbackVariants>) {
  return (
    <AvatarPrimitive.Fallback data-slot="avatar-fallback" data-variant={variant} className={cn(avatarFallbackVariants({ variant }), className)} {...props}>
      {children ?? (variant === "generic" ? <PersonGlyph className="size-[60%]" /> : null)}
    </AvatarPrimitive.Fallback>
  )
}

export { Avatar, AvatarImage, AvatarFallback, avatarVariants, avatarFallbackVariants, useSteadySrc, avatarCornerMask }
export type { AvatarStatus }
