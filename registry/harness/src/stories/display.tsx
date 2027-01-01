import * as React from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AvatarGroup } from "@/components/ui/avatar-group"
import { AvatarUpload } from "@/components/ui/avatar-upload"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Button } from "@/components/ui/button"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Row, type Story } from "../frame"

const SIZES = ["xs", "sm", "md", "lg", "xl"] as const
const COLORS = ["aqua", "blue", "blurple", "cyan", "goldie", "gray", "green", "lawn", "lipstick", "nude", "orange", "rose", "smurf", "tomato"] as const

export const avatar: Story = {
  title: "Avatar",
  items: ["vois-avatar", "vois-avatar-group"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Initials, by size">
        {SIZES.map((s) => (
          <Avatar key={s} size={s}><AvatarFallback>AL</AvatarFallback></Avatar>
        ))}
      </Row>
      <Row label="Presence (8px, 2px transparent gap)">
        {(["online", "offline", "away", "busy"] as const).map((status) => (
          <Avatar key={status} status={status}><AvatarFallback>AL</AvatarFallback></Avatar>
        ))}
      </Row>
      <Row label="Presence, all sizes">
        {SIZES.map((s) => <Avatar key={s} size={s} status="online"><AvatarFallback>AL</AvatarFallback></Avatar>)}
      </Row>
      <Row label="Masked groups and overflow count">
        {SIZES.map((size) => <AvatarGroup key={size} size={size} label="Project members" members={[{ id: "1", name: "Ada Lovelace", initials: "AL" }, { id: "2", name: "Grace Hopper", initials: "GH" }, { id: "3", name: "Katherine Johnson", initials: "KJ" }, { id: "4", name: "Alan Turing", initials: "AT" }]} />)}
      </Row>
      <Row label="Masked group on a gradient, RTL">
        <div className="rounded-lg p-4 bg-gradient-to-r from-[var(--blue-6)] to-[var(--goldie-6)]" dir="rtl"><AvatarGroup label="Project members" members={[{ id: "1", name: "Ada Lovelace", initials: "AL" }, { id: "2", name: "Grace Hopper", initials: "GH" }, { id: "3", name: "Katherine Johnson", initials: "KJ" }]} total={6} /></div>
      </Row>
      <Row label="Generic person">
        {SIZES.map((s) => (
          <Avatar key={s} size={s}><AvatarFallback variant="generic" /></Avatar>
        ))}
      </Row>
      <Row label="Image that fails to load shows the fallback">
        <Avatar><AvatarImage src="/missing.png" alt="Grace Hopper" /><AvatarFallback>GH</AvatarFallback></Avatar>
      </Row>
    </div>
  ),
}

// A picture drawn inline, so the page needs no network: a soft gradient with a circle, like a photo.
const PHOTO = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ec5fe"/><stop offset="1" stop-color="#3d5a80"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="18" fill="#f1d3b3"/><path d="M14 96c4-22 18-32 34-32s30 10 34 32Z" fill="#2f4858"/></svg>')}`

/** A field that works: pick a file, see it upload, remove it and undo. */
function LiveAvatarUpload(props: Omit<React.ComponentProps<typeof AvatarUpload>, "onFileSelect" | "src"> & { initial?: string }) {
  const { initial, ...rest } = props
  const [src, setSrc] = React.useState<string | undefined>(initial)
  const [uploading, setUploading] = React.useState(false)
  return (
    <AvatarUpload
      {...rest}
      src={src}
      uploading={uploading}
      onFileSelect={(file) => {
        setUploading(true)
        const url = URL.createObjectURL(file)
        window.setTimeout(() => { setSrc(url); setUploading(false) }, 1200)
      }}
      onRemove={() => setSrc(undefined)}
      onRestore={(previous) => setSrc(previous)}
    />
  )
}

export const avatarUpload: Story = {
  title: "Avatar upload",
  items: ["vois-avatar-upload"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Profile picture and workspace logo, empty and filled">
        <LiveAvatarUpload label="Profile picture" description="PNG, JPG or WebP, up to 2 MB" />
        <LiveAvatarUpload label="Profile picture" description="PNG, JPG or WebP, up to 2 MB" initial={PHOTO} />
        <LiveAvatarUpload label="Workspace logo" shape="workspace" description="PNG, JPG or WebP, up to 2 MB" />
        <LiveAvatarUpload label="Workspace logo" shape="workspace" description="PNG, JPG or WebP, up to 2 MB" initial={PHOTO} />
      </Row>
      <Row label="Sizes: 48, 64 and 88">
        {(["sm", "md", "lg"] as const).map((s) => (
          <LiveAvatarUpload key={s} size={s} label={`Profile picture, ${s}`} hideLabel initial={PHOTO} />
        ))}
      </Row>
      <Row label="Status marks, with their meaning as text">
        <LiveAvatarUpload label="Verified photo" status="positive" statusLabel="Verified" initial={PHOTO} />
        <LiveAvatarUpload label="Blurry photo" status="warning" statusLabel="This picture is blurry" initial={PHOTO} />
        <LiveAvatarUpload label="Rejected photo" status="critical" statusLabel="This picture was rejected" initial={PHOTO} />
      </Row>
      <Row label="Remove with the corner X, uploading, an error and disabled">
        <LiveAvatarUpload label="Team logo" shape="workspace" removeAction="corner" initial={PHOTO} />
        <AvatarUpload label="Uploading picture" src={PHOTO} uploading onFileSelect={() => {}} />
        <AvatarUpload label="Profile picture" error="The upload failed. Try again." onFileSelect={() => {}} />
        <AvatarUpload label="Locked picture" src={PHOTO} disabled onFileSelect={() => {}} />
      </Row>
    </div>
  ),
}

export const alert: Story = {
  title: "Alert",
  items: ["vois-alert"],
  render: () => (
    <div className="flex max-w-[620px] flex-col gap-3">
      <Alert variant="notice">
        <AlertTitle>Card expires soon</AlertTitle>
        <AlertDescription>Write one or two lines that help the person know what to do here.</AlertDescription>
        <AlertAction><button type="button">Action</button></AlertAction>
      </Alert>
      <Alert variant="info">
        <AlertTitle>Your next bill is due Jan 20</AlertTitle>
        <AlertDescription>Write one or two lines that help the person know what to do here.</AlertDescription>
        <AlertAction><button type="button">Action</button></AlertAction>
      </Alert>
      <Alert variant="negative">
        <AlertTitle>Payment failed</AlertTitle>
        <AlertDescription>Write one or two lines that help the person know what to do here.</AlertDescription>
        <AlertAction><button type="button">Action</button></AlertAction>
      </Alert>
      <Alert variant="positive">
        <AlertTitle>Payment received</AlertTitle>
        <AlertDescription>Write one or two lines that help the person know what to do here.</AlertDescription>
        <AlertAction><button type="button">Action</button></AlertAction>
      </Alert>
      <Alert variant="branded">
        <AlertTitle>New in billing</AlertTitle>
        <AlertDescription>Write one or two lines that help the person know what to do here.</AlertDescription>
        <AlertAction><button type="button">Action</button></AlertAction>
      </Alert>
      <Alert variant="negative"><AlertTitle>Pay by Jan 4 or your policy is cancelled that day.</AlertTitle></Alert>
      <Alert variant="info">
        <AlertTitle>Autopay is off</AlertTitle>
        <AlertAction><button type="button" aria-label="Dismiss"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></AlertAction>
      </Alert>
      <div className="flex flex-col gap-4 rounded-[var(--shape-rounded)] bg-[color:var(--bg-surface)] p-[var(--space-padding-medium)] shadow-[var(--shadow-base)]">
        <Alert variant="negative" placement="top"><AlertTitle>Past due</AlertTitle></Alert>
        <p>Top and bottom strips sit flush with the container.</p>
        <Alert variant="positive" placement="bottom">
          <AlertTitle>Payment scheduled</AlertTitle>
          <AlertAction><button type="button">Change</button></AlertAction>
        </Alert>
      </div>
    </div>
  ),
}

export const badge: Story = {
  title: "Badge",
  items: ["vois-badge"],
  render: () => (
    <div className="flex flex-col gap-6">
      {(["solid", "soft", "outline"] as const).map((v) => (
        <Row key={v} label={`${v}, every color`}>
          {COLORS.map((c) => (
            <Badge key={c} variant={v} color={c}>{c}</Badge>
          ))}
        </Row>
      ))}
      <Row label="shadcn names">
        <Badge>default</Badge>
        <Badge variant="secondary">secondary</Badge>
        <Badge variant="destructive">destructive</Badge>
        <Badge variant="outline">outline</Badge>
      </Row>
      <Row label="solid status">
        {(["info", "positive", "negative"] as const).map((c) => (
          <Badge key={c} variant="solid" color={c}>{c}</Badge>
        ))}
      </Row>
    </div>
  ),
}

export const spinner: Story = {
  title: "Spinner",
  items: ["vois-spinner"],
  render: () => (
    <Row label="Sizes. Each one is a status with a text name.">
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" label="Loading results" />
    </Row>
  ),
}

export const tooltip: Story = {
  title: "Tooltip",
  items: ["vois-tooltip"],
  render: ({ state }) => (
    <TooltipProvider>
      <Tooltip open={state === "open" ? true : undefined}>
        <TooltipTrigger asChild><Button variant="secondary">Hover or focus me</Button></TooltipTrigger>
        <TooltipContent>Saves a draft you can finish later.</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
  states: { open: { expect: "[data-slot=tooltip-content]" } },
}

function ProgressRow({ id, label, value, text }: { id: string; label: string; value?: number | null; text?: string }) {
  return (
    <div className="flex w-80 flex-col gap-2">
      <div className="flex items-center justify-between text-[length:var(--font-size-small)]">
        <span id={id}>{label}</span>
        {text ? <span aria-hidden="true" className="text-[color:var(--text-secondary)]">{text}</span> : null}
      </div>
      <Progress aria-labelledby={id} value={value} />
    </div>
  )
}

export const progress: Story = {
  title: "Progress",
  items: ["vois-progress"],
  render: ({ id }) => (
    <div className="flex flex-col gap-6">
      <ProgressRow id={id("p-empty")} label="Not started" value={0} text="0%" />
      <ProgressRow id={id("p-half")} label="Uploading photos" value={40} text="40%" />
      <ProgressRow id={id("p-full")} label="Upload complete" value={100} text="100%" />
      <ProgressRow id={id("p-over")} label="A value past the maximum is clamped to full" value={140} text="100%" />
      <ProgressRow id={id("p-indet")} label="Working, length unknown" />
    </div>
  ),
}

export const separator: Story = {
  title: "Separator",
  items: ["vois-separator"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Horizontal, between two groups of text">
        <div className="w-80">
          <p className="font-[number:var(--font-weight-medium)]">Billing</p>
          <p className="text-[color:var(--text-secondary)]">Plans, invoices and payment methods.</p>
          <Separator className="my-3" />
          <p className="font-[number:var(--font-weight-medium)]">Team</p>
          <p className="text-[color:var(--text-secondary)]">Members and roles.</p>
        </div>
      </Row>
      <Row label="Vertical, in a row of links">
        <div className="flex h-5 items-center gap-3">
          <span>Docs</span>
          <Separator orientation="vertical" />
          <span>Blog</span>
          <Separator orientation="vertical" />
          <span>Changelog</span>
        </div>
      </Row>
    </div>
  ),
}

const SLIDES = ["Front", "Rear", "Left side", "Right side", "Interior"]

function Slide({ label, index, total, tall }: { label: string; index: number; total: number; tall?: boolean }) {
  return (
    <CarouselItem aria-label={`${index + 1} of ${total}`}>
      <div className={`flex ${tall ? "h-full" : "h-40"} items-center justify-center rounded-[var(--shape-rounded)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-surface)] text-[length:var(--font-size-medium)] text-[color:var(--text-primary)]`}>
        {label}
      </div>
    </CarouselItem>
  )
}

export const carousel: Story = {
  title: "Carousel",
  items: ["vois-carousel", "vois-button"],
  render: ({ id }) => (
    <div className="flex flex-col gap-12 px-12 py-4">
      <Carousel aria-label="Vehicle photos" id={id("horizontal")}>
        <CarouselContent>
          {SLIDES.map((s, i) => <Slide key={s} label={s} index={i} total={SLIDES.length} />)}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <Carousel aria-label="Damage notes" orientation="vertical" id={id("vertical")} className="mx-auto w-64 py-12">
        <CarouselContent className="h-40">
          {SLIDES.slice(0, 3).map((s, i) => <Slide key={s} label={s} index={i} total={3} tall />)}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  ),
}
