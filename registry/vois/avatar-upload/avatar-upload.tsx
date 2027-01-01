"use client"

// Vois AvatarUpload. A field for setting or changing a profile picture or a workspace logo, built on Vois Avatar
// (AvatarImage, AvatarFallback) and Vois DropdownMenu.
//
// From the Figma "Upload Profile and Logo" set (Indicators page, Upload Profile frame):
//   shape: profile is a circle (--shape-circle); workspace is a rounded square (--radii-12 at sm, --radii-16 above).
//   size: sm 48 (the Figma set), md 64, lg 88 (the Upload Profile light-mode sheet). Every size is at least
//     --hit-area-min, so the picture itself is the touch target.
//   Resting, empty: the generic person glyph (profile) or a building glyph (workspace) on a quiet fill with a 1px
//     --border-interactive inside edge, and a green "+" in the bottom-right corner (--base-positive, 2px transparent mask clearance).
//   Hover and press: --bg-overlay-dark over the picture (Figma's Hover and Change states).
//   Focus: the Vois focus ring, 2px --border-state-focus with a 2px gap (Figma's Focus state).
//   Filled: the picture with a white "..." edit mark in the corner (--icon-auxiliary, 1px --border-interactive).
//   The "..." opens the Figma Profile Edit Dropdown: "Upload picture" and "Remove current picture" (destructive).
// Added for Om's request, not in the Figma set yet (see registry/FIGMA-TODO.md):
//   status: positive | warning | critical puts a status mark in the bottom-right corner instead of the action mark,
//     in --base-positive, --base-notice or --base-negative, each with its own glyph (check, "!", bar) so color is not the
//     only cue, and `statusLabel` as text for screen readers. The picture is still the button.
//   removeAction="corner": an X button in the top-right corner removes the picture in one press, instead of the menu.
//
// Behavior (vois-components/behaviors/avatar-upload.json):
//   - The picture is one real <button>. Empty, it opens the file picker. Filled, it opens the menu when onRemove is
//     given and removeAction is "menu" (the default); otherwise it opens the file picker.
//   - The file input is in the DOM (sr-only, out of the tab order) with `accept`. A picked file is checked against
//     `accept` and `maxSize` here too, because a picker's filter is only a hint. A rejected file never reaches
//     onFileSelect: the reason shows under the label and is announced. The input is cleared after each pick, so
//     picking the same file again still fires.
//   - While `uploading`, the picked file shows as a preview under a spinner, the button is aria-busy and disabled, and
//     "Uploading" is announced once. The preview's object URL is revoked when it is replaced or unmounted.
//   - Remove calls onRemove, moves focus back to the picture and announces "Picture removed". With onRestore, an Undo
//     button sits in the message line until the next pick, and calls onRestore with the removed src.
//   - Swapping src keeps the old picture until the new one has loaded (no fallback flash), and the fallback waits
//     `fallbackDelayMs` (300 by default) before it shows, so a cached picture never flashes the glyph (Avatar's
//     BHV-AVATAR-003 gap). The picture is not lazy: one field needs it at once (BHV-AVATAR-004 is about long lists).
//   - The image inside the button has alt="", because the button's name is the action and the label.
//
// Serves vois-components JOB-REPRESENT-USER (the person sets their own picture or a workspace logo) and vois-fields
// (file is a field type: label, accepted types and size in the description, error under the field).
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage, useSteadySrc, avatarCornerMask } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Spinner } from "@/components/ui/spinner"

type AvatarUploadStatus = "positive" | "warning" | "critical"

type AvatarUploadMessages = {
  /** Hidden verb before the label on an empty field: "Upload Profile picture". */
  upload: string
  /** Hidden verb before the label when the picture opens the file picker: "Change Profile picture". */
  change: string
  /** Hidden verb before the label when the picture opens the menu: "Edit Profile picture". */
  edit: string
  /** Menu item that opens the file picker. */
  menuUpload: string
  /** Menu item and corner button that remove the picture. */
  remove: string
  uploading: string
  removed: string
  undo: string
  /** A picked file whose type is not in `accept`. */
  wrongType: string
  /** A picked file over `maxSize`. Receives the limit already written for people, such as "2 MB". */
  tooBig: (limit: string) => string
}

const defaultMessages: AvatarUploadMessages = {
  upload: "Upload",
  change: "Change",
  edit: "Edit",
  menuUpload: "Upload picture",
  remove: "Remove current picture",
  uploading: "Uploading",
  removed: "Picture removed",
  undo: "Undo",
  wrongType: "That file type isn't supported. Use a PNG, JPG or WebP image.",
  tooBig: (limit) => `That file is too big. Use one under ${limit}.`,
}

const DEFAULT_ACCEPT = "image/png,image/jpeg,image/webp"

const pictureVariants = cva(
  [
    "group/avatar-upload relative block shrink-0 cursor-pointer rounded-[var(--avatar-upload-radius)]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
    "disabled:cursor-not-allowed aria-busy:cursor-progress",
  ],
  {
    variants: {
      shape: {
        profile: "[--avatar-upload-radius:var(--shape-circle)]",
        workspace: "",
      },
      size: {
        sm: "[--avatar-upload-size:var(--size-48)] [--avatar-upload-mark:var(--size-16)] [--avatar-upload-glyph:var(--size-12)]",
        md: "[--avatar-upload-size:var(--size-64)] [--avatar-upload-mark:var(--size-20)] [--avatar-upload-glyph:var(--size-16)]",
        lg: "[--avatar-upload-size:calc(var(--size-48)+var(--size-40))] [--avatar-upload-mark:var(--size-24)] [--avatar-upload-glyph:var(--size-16)]",
      },
    },
    compoundVariants: [
      { shape: "workspace", size: "sm", className: "[--avatar-upload-radius:var(--radii-12)]" },
      { shape: "workspace", size: "md", className: "[--avatar-upload-radius:var(--radii-16)]" },
      { shape: "workspace", size: "lg", className: "[--avatar-upload-radius:var(--radii-16)]" },
    ],
    defaultVariants: { shape: "profile", size: "sm" },
  }
)

// A corner mark's spot. On a circle it sits on the edge at 45 degrees; on a square it overhangs the corner by an eighth.
const cornerBottom = {
  profile: "left-[85%] top-[85%] -translate-x-1/2 -translate-y-1/2",
  workspace: "right-0 bottom-0 translate-x-1/4 translate-y-1/4",
} as const
const cornerTop = {
  profile: "left-[85%] top-[15%] -translate-x-1/2 -translate-y-1/2",
  workspace: "right-0 top-0 translate-x-1/4 -translate-y-1/4",
} as const

const markBase =
  "pointer-events-none absolute z-[1] flex size-[var(--avatar-upload-mark)] items-center justify-center rounded-[var(--shape-circle)] [&>svg]:size-[var(--avatar-upload-glyph)]"

const statusMark: Record<AvatarUploadStatus, string> = {
  positive: "bg-[color:var(--base-positive)] text-[color:var(--icon-on-dark)]",
  warning: "bg-[color:var(--base-notice)] text-[color:var(--icon-on-light)]",
  critical: "bg-[color:var(--base-negative)] text-[color:var(--icon-on-dark)]",
}

const svgProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const
// Glyph paths after lucide (ISC): plus, ellipsis, x, check, building-2, cloud-upload, trash-2.
const PlusGlyph = () => <svg {...svgProps}><path d="M5 12h14" /><path d="M12 5v14" /></svg>
const EllipsisGlyph = () => <svg {...svgProps}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></svg>
const XGlyph = () => <svg {...svgProps}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
const CheckGlyph = () => <svg {...svgProps}><path d="M20 6 9 17l-5-5" /></svg>
const BangGlyph = () => <svg {...svgProps}><path d="M12 5v9" /><path d="M12 19h.01" /></svg>
const BarGlyph = () => <svg {...svgProps}><path d="M6 12h12" /></svg>
const BuildingGlyph = (props: React.ComponentProps<"svg">) => (
  <svg {...svgProps} strokeWidth={1.75} {...props}>
    <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" />
  </svg>
)
const UploadGlyph = () => <svg {...svgProps} strokeWidth={2}><path d="M12 13v8" /><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2" /><path d="m8 17 4-4 4 4" /></svg>
const TrashGlyph = () => <svg {...svgProps} strokeWidth={2}><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
const statusGlyph: Record<AvatarUploadStatus, () => React.JSX.Element> = { positive: CheckGlyph, warning: BangGlyph, critical: BarGlyph }

/** Writes a byte count the way people read it: 2 MB, 500 KB. */
function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`
  return `${bytes} bytes`
}

/**
 * Whether a file matches an `accept` string: MIME types (image/png), wildcards (image/*) and extensions (.png).
 * An empty accept takes anything. A file with no type is checked by extension only.
 */
function fileMatchesAccept(file: Pick<File, "name" | "type">, accept: string): boolean {
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
  if (tokens.length === 0) return true
  const type = file.type.toLowerCase()
  const name = file.name.toLowerCase()
  return tokens.some((t) => {
    if (t.startsWith(".")) return name.endsWith(t)
    if (!type) return false
    if (t.endsWith("/*")) return type.startsWith(t.slice(0, -1))
    return type === t
  })
}

type AvatarUploadProps = Omit<React.ComponentProps<"div">, "onError"> &
  VariantProps<typeof pictureVariants> & {
    /** What the picture is, shown next to it: "Profile picture", "Workspace logo". Also the button's name. */
    label: string
    /** Hide the label visually; it stays the button's name. */
    hideLabel?: boolean
    /** A line under the label, such as the accepted types and size: "PNG, JPG or WebP, up to 2 MB". */
    description?: React.ReactNode
    /** The current picture. Leave it out for the empty state. */
    src?: string
    /** Called with a file that passed `accept` and `maxSize`. Upload it, then set `src`. */
    onFileSelect: (file: File) => void
    /** Called with the reason when a picked file is turned away. The message also shows under the label. */
    onFileReject?: (file: File, reason: "type" | "size") => void
    /** Removes the picture. Without it there is no remove action. */
    onRemove?: () => void
    /** Puts the picture back after a remove. With it, an Undo button follows "Picture removed". */
    onRestore?: (src: string) => void
    /** "menu" (the Figma default): the filled picture opens Upload and Remove. "corner": an X in the top-right corner. */
    removeAction?: "menu" | "corner"
    /** A status mark in the bottom-right corner, in place of the action mark. Needs `statusLabel`. */
    status?: AvatarUploadStatus
    /** What the status means, in words: "Verified", "Picture is blurry", "Picture was rejected". */
    statusLabel?: string
    /** Shows the picked file under a spinner and blocks the button until it is done. */
    uploading?: boolean
    /** An error from your side, such as a failed upload. Shown and announced under the label. */
    error?: string
    /** File types the picker offers and the field accepts. Default PNG, JPG and WebP. */
    accept?: string
    /** Largest file in bytes. Default 2 MB. */
    maxSize?: number
    disabled?: boolean
    /** How long the glyph waits before it shows while a picture loads. Default 300ms. */
    fallbackDelayMs?: number
    /** Words for the hidden verbs, menu, messages and errors. */
    messages?: Partial<AvatarUploadMessages>
    /** The input's name, for a form that posts the file itself. */
    name?: string
  }

function AvatarUpload({
  label,
  hideLabel = false,
  description,
  src,
  onFileSelect,
  onFileReject,
  onRemove,
  onRestore,
  removeAction = "menu",
  status,
  statusLabel,
  uploading = false,
  error,
  accept = DEFAULT_ACCEPT,
  maxSize = 2 * 1024 * 1024,
  disabled = false,
  fallbackDelayMs = 300,
  messages: messagesProp,
  name,
  shape: shapeProp,
  size: sizeProp,
  className,
  ...props
}: AvatarUploadProps) {
  const shape = shapeProp ?? "profile"
  const size = sizeProp ?? "sm"
  const t = { ...defaultMessages, ...messagesProp }
  const id = React.useId()
  const ids = { label: `${id}-label`, verb: `${id}-verb`, description: `${id}-description`, status: `${id}-status`, message: `${id}-message` }

  const inputRef = React.useRef<HTMLInputElement>(null)
  // The input a form reads. The picker is cleared after every pick so that the same file can be picked again, so the
  // accepted file is held here and in an input of its own.
  const namedRef = React.useRef<HTMLInputElement>(null)
  const kept = React.useRef<File | undefined>(undefined)
  const removedFile = React.useRef<File | undefined>(undefined)
  const keep = React.useCallback((file: File | undefined) => {
    kept.current = file
    const input = namedRef.current
    if (!input) return
    if (!file) {
      input.value = ""
      return
    }
    // jsdom has no DataTransfer. A consumer's unit test should not fail on that.
    if (typeof DataTransfer === "undefined") return
    const transfer = new DataTransfer()
    transfer.items.add(file)
    input.files = transfer.files
  }, [])
  React.useEffect(() => {
    const form = namedRef.current?.form
    if (!form) return
    // The reset clears the input by itself; this forgets the file behind it.
    const forget = (event: Event) => window.setTimeout(() => {
      if (event.defaultPrevented) return
      kept.current = undefined
      removedFile.current = undefined
    })
    form.addEventListener("reset", forget)
    return () => form.removeEventListener("reset", forget)
  }, [name])
  const pictureRef = React.useRef<HTMLButtonElement>(null)
  const [preview, setPreview] = React.useState<string | undefined>()
  const [notice, setNotice] = React.useState<{ kind: "error" | "info"; text: string } | null>(null)
  const [removedSrc, setRemovedSrc] = React.useState<string | undefined>()

  React.useEffect(() => {
    if (status && !statusLabel) console.error("AvatarUpload: `status` needs a `statusLabel`, so the status is not shown by color alone.")
  }, [status, statusLabel])

  const steadySrc = useSteadySrc(src)
  // The preview shows while uploading and until the new src has loaded, so the glyph never shows in between. Its object
  // URL is revoked whenever it is replaced or the field unmounts.
  const previewing = Boolean(preview) && (uploading || steadySrc !== src)
  React.useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])
  React.useEffect(() => { if (preview && !previewing) setPreview(undefined) }, [preview, previewing])
  const shownSrc = previewing ? preview : steadySrc
  const filled = Boolean(src)
  const busy = uploading
  const menu = filled && Boolean(onRemove) && removeAction === "menu"
  const corner = filled && Boolean(onRemove) && removeAction === "corner"
  const verb = !filled ? t.upload : menu ? t.edit : t.change

  // Uploading is announced once; an error from the caller wins over our own notice.
  const message = error ? { kind: "error" as const, text: error } : busy ? { kind: "info" as const, text: t.uploading } : notice
  const describedBy = [description ? ids.description : null, status && statusLabel ? ids.status : null, message ? ids.message : null].filter(Boolean).join(" ") || undefined

  function openPicker() {
    if (disabled || busy) return
    inputRef.current?.click()
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Clear the input, so picking the same file again still fires a change.
    event.target.value = ""
    if (!file) return
    setRemovedSrc(undefined)
    if (!fileMatchesAccept(file, accept)) {
      setNotice({ kind: "error", text: t.wrongType })
      onFileReject?.(file, "type")
      return
    }
    if (file.size > maxSize) {
      setNotice({ kind: "error", text: t.tooBig(formatBytes(maxSize)) })
      onFileReject?.(file, "size")
      return
    }
    setNotice(null)
    keep(file)
    setPreview(URL.createObjectURL(file))
    onFileSelect(file)
  }

  function handleRemove() {
    if (!onRemove || disabled || busy) return
    const previous = src
    removedFile.current = kept.current
    keep(undefined)
    onRemove()
    setRemovedSrc(onRestore ? previous : undefined)
    setNotice({ kind: "info", text: t.removed })
    // The corner button goes away with the picture, so focus moves to the picture. The menu returns focus there itself.
    requestAnimationFrame(() => pictureRef.current?.focus())
  }

  function handleUndo() {
    if (!onRestore || removedSrc === undefined) return
    onRestore(removedSrc)
    keep(removedFile.current)
    setRemovedSrc(undefined)
    setNotice(null)
    pictureRef.current?.focus()
  }

  const Status = status ? statusGlyph[status] : null
  // Match the actual centers in cornerBottom/cornerTop. Only cut the picture when a mark is visible.
  const markX = shape === "profile" ? "85%" : "calc(100% - var(--avatar-upload-mark) / 4)"
  const bottomY = markX
  const topY = shape === "profile" ? "15%" : "calc(var(--avatar-upload-mark) / 4)"
  const pictureMask = !disabled && !busy
    ? [avatarCornerMask(markX, bottomY, "var(--avatar-upload-mark)"), ...(corner ? [avatarCornerMask(markX, topY, "var(--avatar-upload-mark)")] : [])].join(", ")
    : undefined

  const picture = (
    <button
      ref={pictureRef}
      type="button"
      data-slot="avatar-upload-picture"
      data-state={busy ? "uploading" : filled ? "filled" : "empty"}
      aria-labelledby={`${ids.verb} ${ids.label}`}
      aria-describedby={describedBy}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      onClick={menu ? undefined : openPicker}
      className={pictureVariants({ shape, size })}
    >
      <span id={ids.verb} className="sr-only">{verb}</span>
      <Avatar
        aria-hidden="true"
        style={pictureMask ? { maskImage: pictureMask, maskComposite: "intersect" } : undefined}
        className={cn(
          "size-[var(--avatar-upload-size)] rounded-[var(--avatar-upload-radius)]",
          "shadow-[inset_0_0_0_1px_var(--border-interactive)]",
          shape === "workspace" && "bg-[color:var(--bg-overlay-aux)]"
        )}
      >
        {shownSrc && <AvatarImage src={shownSrc} alt="" className="rounded-[var(--avatar-upload-radius)]" />}
        {shape === "profile" ? (
          <AvatarFallback delayMs={shownSrc ? fallbackDelayMs : undefined} variant="generic" className="rounded-[var(--avatar-upload-radius)]" />
        ) : (
          <AvatarFallback delayMs={shownSrc ? fallbackDelayMs : undefined} className="rounded-[var(--avatar-upload-radius)] bg-transparent text-[color:var(--icon-subtle)]">
            <BuildingGlyph className="size-[42%]" />
          </AvatarFallback>
        )}
        {/* Figma's Hover and Change states: a dark layer over the picture, on hover and press. Above the 1px edge. */}
        <span
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[var(--avatar-upload-radius)] bg-transparent",
            "transition-[background-color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
            "group-hover/avatar-upload:group-enabled/avatar-upload:bg-[color:var(--bg-overlay-dark)] group-active/avatar-upload:group-enabled/avatar-upload:bg-[color:var(--bg-overlay-dark)]",
            busy && "bg-[color:var(--bg-overlay-dark)]"
          )}
        />
        {busy && (
          <span className="absolute inset-0 flex items-center justify-center text-[color:var(--icon-on-dark)]">
            <Spinner aria-hidden size={size === "sm" ? "sm" : "lg"} />
          </span>
        )}
      </Avatar>
      {!disabled && !busy && (Status ? (
        <span data-slot="avatar-upload-status" data-status={status} className={cn(markBase, cornerBottom[shape], statusMark[status!])}>
          <Status />
        </span>
      ) : filled ? (
        <span
          data-slot="avatar-upload-mark"
          data-mark="edit"
          className={cn(markBase, cornerBottom[shape], "bg-[color:var(--icon-auxiliary)] text-[color:var(--icon-secondary)] shadow-[inset_0_0_0_1px_var(--border-interactive)]")}
        >
          <EllipsisGlyph />
        </span>
      ) : (
        <span
          data-slot="avatar-upload-mark"
          data-mark="add"
          className={cn(markBase, cornerBottom[shape], "bg-[color:var(--base-positive)] text-[color:var(--icon-on-dark)]")}
        >
          <PlusGlyph />
        </span>
      ))}
    </button>
  )

  return (
    <div data-slot="avatar-upload" data-shape={shape} data-size={size} className={cn("flex items-center gap-[var(--space-padding-small)]", className)} {...props}>
      <div className="relative shrink-0">
        {menu ? (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild disabled={disabled || busy}>{picture}</DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem onSelect={openPicker}>
                <UploadGlyph />
                {t.menuUpload}
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onSelect={handleRemove}>
                <TrashGlyph />
                {t.remove}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          picture
        )}
        {corner && !disabled && !busy && (
          <button
            type="button"
            data-slot="avatar-upload-remove"
            aria-label={`${t.remove}: ${label}`}
            onClick={handleRemove}
            className={cn(
              markBase,
              cornerTop[shape],
              "pointer-events-auto z-[2] cursor-pointer bg-[color:var(--icon-auxiliary)] text-[color:var(--icon-secondary)] shadow-[inset_0_0_0_1px_var(--border-interactive)]",
              "hover:text-[color:var(--text-negative)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
              // The mark is small; its hit area is --hit-area-min, and --hit-area-coarse on a coarse pointer, centred on it.
              "after:absolute after:top-1/2 after:left-1/2 after:size-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
              "[@media(any-pointer:coarse)]:after:size-[var(--hit-area-coarse)]"
            )}
          >
            <XGlyph />
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          disabled={disabled}
          onChange={handleChange}
        />
        {name && <input ref={namedRef} type="file" name={name} data-slot="avatar-upload-value" tabIndex={-1} aria-hidden="true" hidden disabled={disabled} />}
      </div>
      <div className="flex min-w-0 flex-col gap-[var(--space-4)]">
        <span id={ids.label} className={cn("text-[length:var(--font-size-small)] leading-[var(--line-height-small)] text-[color:var(--text-primary)] [font-weight:var(--font-weight-medium)]", hideLabel && "sr-only")}>
          {label}
        </span>
        {description && (
          <span id={ids.description} className="text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] text-[color:var(--text-secondary)]">
            {description}
          </span>
        )}
        {status && statusLabel && <span id={ids.status} className="sr-only">{statusLabel}</span>}
        {/* Always mounted, so a message that appears later is announced. */}
        <span
          id={ids.message}
          role="status"
          data-kind={message?.kind}
          className={cn(
            "flex items-center gap-[var(--space-8)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)]",
            message?.kind === "error" ? "text-[color:var(--text-negative)]" : "text-[color:var(--text-secondary)]",
            !message && "sr-only"
          )}
        >
          {message?.text}
          {message === notice && removedSrc !== undefined && onRestore && (
            <button
              type="button"
              onClick={handleUndo}
              className={cn(
                "relative cursor-pointer text-[color:var(--text-accent)] underline underline-offset-2 [font-weight:var(--font-weight-medium)]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
                "after:absolute after:top-1/2 after:left-1/2 after:size-full after:min-h-[var(--hit-area-min)] after:min-w-[var(--hit-area-min)] after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
                "[@media(any-pointer:coarse)]:after:min-h-[var(--hit-area-coarse)] [@media(any-pointer:coarse)]:after:min-w-[var(--hit-area-coarse)]"
              )}
            >
              {t.undo}
            </button>
          )}
        </span>
      </div>
    </div>
  )
}

export { AvatarUpload, pictureVariants as avatarUploadVariants, fileMatchesAccept, formatBytes }
export type { AvatarUploadProps, AvatarUploadStatus, AvatarUploadMessages }
