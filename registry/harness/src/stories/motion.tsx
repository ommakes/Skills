import * as React from "react"
import { createPortal } from "react-dom"
import { animate, useReducedMotion } from "motion/react"
import { AmountField } from "@/components/ui/amount-field"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { CardStack, CardStackHeader, type CardStackCard } from "@/components/ui/card-stack"
import { IconMorph } from "@/components/ui/icon-morph"
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control"
import { SharedElement, SharedElementContent, SharedElementGroup } from "@/components/ui/shared-element"
import { Tray, TrayFooter, TrayStep } from "@/components/ui/tray"
import { NumberRoll } from "@/components/ui/number-roll"
import { TextMorph } from "@/components/ui/text-morph"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { motionDuration, motionEase } from "@/lib/motion-tokens"
import { cn } from "@/lib/utils"
import { PlusIcon, Row, type Story } from "../frame"

const PAIRS = [
  ["Save", "Saved"],
  ["Review order", "Submit order"],
  ["Continue", "Pay $42"],
] as const

function MorphButton({ pair }: { pair: readonly [string, string] }) {
  const [on, setOn] = React.useState(false)
  return (
    <Button variant="secondary" onClick={() => setOn((v) => !v)}>
      <TextMorph>{on ? pair[1] : pair[0]}</TextMorph>
    </Button>
  )
}

export const textMorph: Story = {
  title: "Text morph",
  items: ["vois-text-morph"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Press to change the label. Shared letters travel; Continue to Pay $42 shares too little, so it crossfades">
        {PAIRS.map((p) => <MorphButton key={p[0]} pair={p} />)}
      </Row>
    </div>
  ),
}

function Balance({ id }: { id: (name: string) => string }) {
  const [value, setValue] = React.useState(1240)
  return (
    <div className="flex flex-col gap-3">
      <p id={id("balance-label")} className="text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">Balance</p>
      <NumberRoll
        aria-labelledby={id("balance-label")}
        data-testid="balance"
        className="text-[length:var(--font-size-4xl)] leading-[var(--line-height-4xl)] [font-weight:var(--font-weight-semi-bold)]"
        value={value}
        format={{ style: "currency", currency: "USD" }}
      />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setValue((v) => v + 70)}>Add $70</Button>
        <Button variant="secondary" onClick={() => setValue((v) => Math.max(0, v - 70))}>Take out $70</Button>
        <Button variant="secondary" onClick={() => setValue((v) => (v < 1000 ? 1000 : 999))}>Cross 1,000</Button>
      </div>
    </div>
  )
}

export const numberRoll: Story = {
  title: "Number roll",
  items: ["vois-number-roll"],
  render: ({ id }) => <Balance id={id} />,
}

export const amountField: Story = {
  title: "Amount field",
  items: ["vois-amount-field"],
  render: ({ id }) => (
    <div className="flex max-w-[360px] flex-col gap-2">
      <label htmlFor={id("amount")} className="text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">Amount</label>
      <AmountField id={id("amount")} data-testid="amount" max={2450} />
    </div>
  ),
}

const COPY = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
)
const CHECK = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
)

function IconToggle({ a, b, label, icons }: { a: string; b: string; label: [string, string]; icons?: Record<string, React.ReactNode> }) {
  const [on, setOn] = React.useState(false)
  return (
    <Button variant="secondary" size="icon" aria-label={on ? label[1] : label[0]} data-testid={`toggle-${a}`} onClick={() => setOn((v) => !v)}>
      <IconMorph icon={on ? b : a} icons={icons} />
    </Button>
  )
}

export const iconMorph: Story = {
  title: "Icon morph",
  items: ["vois-icon-morph"],
  render: () => (
    <div className="flex flex-col gap-6">
      <Row label="Declared pairs turn: close to back, menu to close">
        <IconToggle a="close" b="back" label={["Close", "Back"]} />
        <IconToggle a="menu" b="close" label={["Open menu", "Close menu"]} />
      </Row>
      <Row label="Any other pair crossfades: copy to copied">
        <IconToggle a="copy" b="check" label={["Copy", "Copied"]} icons={{ copy: COPY, check: CHECK }} />
      </Row>
    </div>
  ),
}

function CollapseDemo() {
  const [collapsed, setCollapsed] = React.useState(false)
  const [presses, setPresses] = React.useState(0)
  return (
    <div className="flex max-w-[360px] flex-col gap-3">
      <Button
        data-testid="collapse-confirm"
        className="w-full"
        collapsed={collapsed}
        collapsedLabel="Confirming…"
        onClick={() => { setPresses((n) => n + 1); setCollapsed(true) }}
      >
        Confirm
      </Button>
      <div className="flex gap-2">
        <Button variant="secondary" data-testid="collapse-fail" onClick={() => setCollapsed(false)}>Fail it</Button>
        <span data-testid="collapse-presses" className="tabular-nums text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">Presses: {presses}</span>
      </div>
    </div>
  )
}

export const buttonCollapse: Story = {
  title: "Button collapse",
  items: ["vois-button"],
  render: () => (
    <Row label="Confirm narrows into a circle with a spinner; Fail it brings the button back at once">
      <CollapseDemo />
    </Row>
  ),
}

// vois-shared-element (motion-morphs.md section 2): a contact row becomes the header of its detail. The same element
// changes position, size, corner radius and content, and Back carries it home. One copy in every frame.
const CONTACTS = [
  { id: "alex", name: "Alex Rivera", initials: "AR", note: "Sent $42.00 on Friday" },
  { id: "sam", name: "Sam Okafor", initials: "SO", note: "Requested $18.50 yesterday" },
  { id: "priya", name: "Priya Nair", initials: "PN", note: "Paid you $120.00 last week" },
] as const

function SharedElementDemo({ id }: { id: (name: string) => string }) {
  const [open, setOpen] = React.useState<string | null>(null)
  const heading = React.useRef<HTMLHeadingElement | null>(null)
  const rows = React.useRef<Record<string, HTMLButtonElement | null>>({})
  const back = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (open) heading.current?.focus()
    else if (back.current) { rows.current[back.current]?.focus(); back.current = null }
  }, [open])
  const contact = CONTACTS.find((c) => c.id === open)
  return (
    <SharedElementGroup id={id("contacts")}>
      <div data-testid="shared-demo" className="flex w-full max-w-[390px] flex-col gap-3">
        {contact ? (
          <div className="flex flex-col gap-4">
            <Button variant="secondary" className="self-start" onClick={() => { back.current = contact.id; setOpen(null) }}>Back</Button>
            <SharedElement
              id={`contact-${contact.id}`}
              travel="large"
              radius="radii-24"
              data-testid="shared-header"
              className="flex flex-col items-start gap-3 bg-[color:var(--bg-subtle)] p-[var(--space-padding-large)]"
            >
              <SharedElementContent state="open" className="w-full">
                <div className="flex flex-col gap-3">
                  <Avatar size="lg"><AvatarFallback>{contact.initials}</AvatarFallback></Avatar>
                  <h2 ref={heading} tabIndex={-1} className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)] outline-none">{contact.name}</h2>
                  <p className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">{contact.note}</p>
                </div>
              </SharedElementContent>
            </SharedElement>
            <p data-testid="shared-detail-rows" className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Three payments this month.</p>
          </div>
        ) : (
          <ul aria-label="Contacts" className="flex flex-col gap-2">
            {CONTACTS.map((c) => (
              <li key={c.id}>
                <SharedElement id={`contact-${c.id}`} radius="radii-12" data-testid={`shared-row-${c.id}`} className="bg-[color:var(--bg-subtle)]">
                  <button
                    ref={(el) => { rows.current[c.id] = el }}
                    type="button"
                    className="flex w-full items-center gap-3 p-[var(--space-padding-small)] text-left outline-none focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-[color:var(--border-state-focus)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
                    onClick={() => setOpen(c.id)}
                  >
                    <SharedElementContent state="row">
                      <span className="flex items-center gap-3">
                        <Avatar size="sm"><AvatarFallback>{c.initials}</AvatarFallback></Avatar>
                        <span className="[font-weight:var(--font-weight-medium)]">{c.name}</span>
                      </span>
                    </SharedElementContent>
                  </button>
                </SharedElement>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SharedElementGroup>
  )
}

export const sharedElementStory: Story = {
  title: "Shared element",
  items: ["vois-shared-element", "vois-button"],
  render: ({ id }) => <SharedElementDemo id={id} />,
}

// vois-card-stack (motion-morphs.md section 7, with section 2): a wallet. Cards peek out above each other, a press
// brings one to the front, and the front card opens into the header of its detail as one element. Back or Escape
// carries it home. The cards behind dim and drop back while it is open. In the detail, Send grows its tray out of the
// Send button, and Remove card asks in an AlertDialog (JOB-CONFIRM-DESTRUCTIVE); confirming folds the card away.
const WALLET = [
  { value: "travel", label: "Travel", last4: "7310", balance: "$860.25", activity: ["Hotel, $214.00", "Train, $48.50"] },
  { value: "savings", label: "Savings", last4: "5502", balance: "$12,400.00", activity: ["Transfer in, $500.00", "Interest, $18.20"] },
  { value: "everyday", label: "Everyday", last4: "4821", balance: "$1,284.60", activity: ["Groceries, $62.10", "Coffee, $4.75", "Rent, $1,450.00"] },
] as const

const walletCard = (c: CardStackCard) => cn(
  "aspect-[1.586/1] w-full p-[var(--space-padding-large)]",
  c.value === "everyday" && "bg-[color:var(--bg-always-dark)] text-[color:var(--text-on-dark)]",
  c.value === "savings" && "bg-[color:var(--bg-subtle)] text-[color:var(--text-primary)]",
  c.value === "travel" && "border border-[color:var(--border-default)] bg-[color:var(--bg-card)] text-[color:var(--text-primary)]",
)

function WalletFace({ card }: { card: CardStackCard }) {
  const w = WALLET.find((x) => x.value === card.value)
  return (
    <span className="flex flex-col gap-1">
      <span className="text-[length:var(--font-size-small)] leading-[var(--line-height-small)] [font-weight:var(--font-weight-semi-bold)]">{card.label}</span>
      <span className="text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] opacity-80">•••• {w?.last4}</span>
    </span>
  )
}

function WalletDemo({ id }: { id: (name: string) => string }) {
  const stack = id("wallet")
  const [order, setOrder] = React.useState<string[]>(WALLET.map((c) => c.value))
  const [open, setOpen] = React.useState<string | null>(null)
  const [sending, setSending] = React.useState(false)
  const [confirming, setConfirming] = React.useState(false)
  const [removing, setRemoving] = React.useState(false)
  const heading = React.useRef<HTMLHeadingElement | null>(null)
  const sendButton = React.useRef<HTMLButtonElement | null>(null)
  React.useEffect(() => {
    if (open) heading.current?.focus({ preventScroll: true })
  }, [open])
  // Escape closes the detail, but not while a tray is up: the tray takes that Escape for itself. The tray closes
  // during that same key press, so also skip an Escape the tray already handled or that started inside it.
  const trayUp = sending || confirming || removing
  React.useEffect(() => {
    if (!open || trayUp) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return
      if (e.target instanceof Element && e.target.closest("[data-slot=tray], [role=alertdialog]")) return
      setOpen(null)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, trayUp])
  const confirmRemove = () => {
    setConfirming(false)
    // The card folds once the dialog has closed.
    window.setTimeout(() => setRemoving(true), motionDuration.base * 1000 + 50)
  }
  const removed = () => {
    setOrder((o) => o.filter((v) => v !== open))
    setRemoving(false)
    setOpen(null)
  }
  const cards = order.map((v) => WALLET.find((c) => c.value === v)!).map((c) => ({ value: c.value, label: c.label }))
  const detail = WALLET.find((c) => c.value === open)
  return (
    <div data-testid="wallet" className="flex w-full max-w-[390px] flex-col gap-4">
      {detail ? (
        <section aria-labelledby={id("wallet-heading")} className="flex flex-col gap-4">
          <Button variant="secondary" className="self-start" onClick={() => setOpen(null)}>Back</Button>
          <CardStackHeader stack={stack} value={detail.value} removing={removing} onRemoved={removed} data-testid="wallet-header" className={walletCard(detail)}>
            <WalletFace card={detail} />
          </CardStackHeader>
          <div data-testid="wallet-detail" className="flex flex-col gap-2">
            <h2 ref={heading} id={id("wallet-heading")} tabIndex={-1} className="rounded-[var(--radii-4)] text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)] focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:outline-[color:var(--border-state-focus)] focus-visible:outline-offset-[var(--focus-ring-offset)]">{detail.label}</h2>
            <p className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Balance {detail.balance}</p>
            <ul aria-label="Recent activity" className="flex flex-col gap-1 text-[length:var(--font-size-small)]">
              {detail.activity.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
          <div className="flex gap-3">
            <Button ref={sendButton} data-testid="wallet-send" disabled={removing} onClick={() => setSending(true)}>Send</Button>
            {/* The trigger is what the dialog gives focus back to when it closes. */}
            <AlertDialog open={confirming} onOpenChange={setConfirming}>
              <AlertDialogTrigger asChild>
                <Button variant="destructive-soft" data-testid="wallet-remove" disabled={removing}>Remove card</Button>
              </AlertDialogTrigger>
              <AlertDialogContent data-testid="wallet-remove-dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle>Remove {detail.label}?</AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogDescription>It leaves this wallet. You can add it again later from your bank.</AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep card</AlertDialogCancel>
                  <AlertDialogAction variant="destructive-soft" onClick={confirmRemove}>Remove card</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          <Tray open={sending} onOpenChange={setSending} origin={sendButton} step="send">
            <TrayStep value="send" title={`Send from ${detail.label}`}>
              <dl data-testid="wallet-send-tray" className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
                <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">To</dt><dd>Alex Rivera</dd></div>
                <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Amount</dt><dd>$50.00</dd></div>
              </dl>
              <TrayFooter>
                <Button onClick={() => setSending(false)}>Send $50.00</Button>
              </TrayFooter>
            </TrayStep>
          </Tray>

        </section>
      ) : null}
      <CardStack
        id={stack}
        label="Cards"
        cards={cards}
        cardClassName={walletCard}
        renderCard={(c) => <WalletFace card={c} />}
        onOrderChange={setOrder}
        open={open}
        onOpenChange={setOpen}
        data-testid="wallet-stack"
      />
    </div>
  )
}

export const cardStack: Story = {
  title: "Card stack",
  items: ["vois-card-stack", "vois-tray", "vois-alert-dialog", "vois-button"],
  render: ({ id }) => <WalletDemo id={id} />,
}

// vois-tray's lifecycle (motion-tray.md, Tray lifecycle items 2 and 4): a tray that grows out of the button that opens
// it, a floating action button or a Continue button, and a step that expands the tray to a full screen.
function TrayGrowDemo() {
  const fab = React.useRef<HTMLButtonElement | null>(null)
  const cont = React.useRef<HTMLButtonElement | null>(null)
  const [actions, setActions] = React.useState(false)
  const [actionStep, setActionStep] = React.useState("actions")
  const [review, setReview] = React.useState(false)
  const [note, setNote] = React.useState("")
  return (
    <div data-testid="tray-grow-demo" className="relative h-[480px] w-full max-w-[390px] overflow-hidden rounded-[var(--radii-16)] border border-[color:var(--border-default)]">
      <div className="flex flex-col gap-2 p-[var(--space-padding-large)]">
        <h2 className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)]">Activity</h2>
        <p className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Alex Rivera · $42.00 · Sent</p>
        <p className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Sam Okafor · $18.50 · Requested</p>
      </div>
      <Button ref={cont} data-testid="tray-grow-continue" className="absolute bottom-[var(--space-24)] left-[var(--space-24)]" onClick={() => setReview(true)}>Continue</Button>
      <Button
        ref={fab}
        size="circular"
        data-testid="tray-grow-fab"
        aria-label="Quick actions"
        className="absolute right-[var(--space-24)] bottom-[var(--space-24)]"
        onClick={() => { setActionStep("actions"); setActions(true) }}
      >
        <PlusIcon />
      </Button>
      <Tray open={actions} onOpenChange={setActions} origin={fab} step={actionStep} onBack={() => setActionStep("actions")}>
        <TrayStep value="actions" title="Quick actions">
          <div data-testid="tray-grow-actions" className="flex flex-col gap-2 px-[var(--space-padding-medium)] pb-[var(--space-padding-medium)]">
            <Button variant="secondary" onClick={() => setActions(false)}>Send money</Button>
            <Button variant="secondary" onClick={() => setActions(false)}>Request money</Button>
            <Button variant="secondary" onClick={() => setActionStep("note")}>Add a note</Button>
          </div>
        </TrayStep>
        <TrayStep value="note" title="Add a note" full>
          <div data-testid="tray-grow-note" className="flex flex-1 flex-col gap-3 px-[var(--space-padding-medium)] pb-[var(--space-padding-medium)]">
            <label htmlFor="tray-grow-note-text" className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Note for Alex Rivera</label>
            <Textarea id="tray-grow-note-text" value={note} onChange={(e) => setNote(e.target.value)} rows={6} />
          </div>
          <TrayFooter>
            <Button onClick={() => setActions(false)}>Save note</Button>
          </TrayFooter>
        </TrayStep>
      </Tray>
      <Tray open={review} onOpenChange={setReview} origin={cont} step="review">
        <TrayStep value="review" title="Review">
          <dl className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">To</dt><dd>Alex Rivera</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Amount</dt><dd>$42.00</dd></div>
          </dl>
          <TrayFooter>
            <Button onClick={() => setReview(false)}>Send $42.00</Button>
          </TrayFooter>
        </TrayStep>
      </Tray>
    </div>
  )
}

export const trayGrow: Story = {
  title: "Tray grow and expand",
  items: ["vois-tray", "vois-button", "vois-textarea"],
  render: () => <TrayGrowDemo />,
}

// Button move (motion-tray.md, Tray lifecycle item 5): the screen's Send button travels into the Review tray's footer,
// where the same action waits, and the Edit action fades in beside it. Close brings it back to its place.
function TrayMoveDemo() {
  const send = React.useRef<HTMLButtonElement | null>(null)
  const [open, setOpen] = React.useState(false)
  return (
    <div data-testid="tray-move-demo" className="relative h-[480px] w-full max-w-[390px] overflow-hidden rounded-[var(--radii-16)] border border-[color:var(--border-default)]">
      <div className="flex flex-col gap-2 p-[var(--space-padding-large)]">
        <h2 className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)]">Send to Alex Rivera</h2>
        <p className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">$42.00 from Everyday</p>
      </div>
      <Button ref={send} data-testid="tray-move-send" className="absolute inset-x-[var(--space-24)] bottom-[var(--space-24)]" onClick={() => setOpen(true)}>
        Send $42.00
      </Button>
      <Tray open={open} onOpenChange={setOpen} relocate={send} step="review">
        <TrayStep value="review" title="Review">
          <dl className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">To</dt><dd>Alex Rivera</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">From</dt><dd>Everyday</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Amount</dt><dd>$42.00</dd></div>
          </dl>
          <TrayFooter>
            <Button variant="secondary" data-testid="tray-move-edit" onClick={() => setOpen(false)}>Edit</Button>
            <Button data-testid="tray-move-target" onClick={() => setOpen(false)}>Send $42.00</Button>
          </TrayFooter>
        </TrayStep>
      </Tray>
    </div>
  )
}

export const trayMove: Story = {
  title: "Tray button move",
  items: ["vois-tray", "vois-button"],
  render: () => <TrayMoveDemo />,
}

// The send journey (step 3 of the persistent-element plan): one flow that shows the five motion priorities in order.
//   1. The floating button grows the Quick actions tray out of itself (Tray `origin`, lifecycle item 2).
//   2. Send money swaps to Choose who in the same sheet, its top edge moving (Tray steps).
//   3. Picking a contact shrinks the tray back into the button, then the contact's row travels to the Send screen's
//      header and changes size and state there (SharedElement).
//   4. Continue grows the Review tray out of itself (Tray `origin`).
//   5. Add a note expands Review to the full screen, and Done brings it back (TrayStep `full`, lifecycle item 4).
function SendJourney({ id }: { id: (name: string) => string }) {
  const fab = React.useRef<HTMLButtonElement | null>(null)
  const cont = React.useRef<HTMLButtonElement | null>(null)
  const heading = React.useRef<HTMLHeadingElement | null>(null)
  const reduced = useReducedMotion() === true
  const [screen, setScreen] = React.useState<"home" | "send">("home")
  const [picked, setPicked] = React.useState<(typeof CONTACTS)[number]>(CONTACTS[0])
  const [actions, setActions] = React.useState(false)
  const [actionStep, setActionStep] = React.useState("actions")
  const [review, setReview] = React.useState(false)
  const [reviewStep, setReviewStep] = React.useState("review")
  const [amount, setAmount] = React.useState("")
  const [note, setNote] = React.useState("")
  const [sent, setSent] = React.useState(false)
  const value = amount === "" ? 0 : Number(amount)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => { window.clearTimeout(timer.current) }, [])
  React.useEffect(() => { if (screen === "send") heading.current?.focus({ preventScroll: true }) }, [screen])

  // The tray shrinks back into the floating button first; the screen changes once it has, so each move reads alone.
  const pick = (c: (typeof CONTACTS)[number]) => {
    setPicked(c)
    setActions(false)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setScreen("send"), reduced ? 0 : motionDuration.base * 1000 + 50)
  }
  const back = () => {
    setScreen("home")
    setAmount("")
    setNote("")
    setSent(false)
  }
  const row = (c: (typeof CONTACTS)[number]) => (
    <SharedElement id={`journey-${c.id}`} radius="radii-12" data-testid={`journey-row-${c.id}`} className="bg-[color:var(--bg-subtle)]">
      <SharedElementContent state="row">
        <span className="flex items-center gap-3 p-[var(--space-padding-small)]">
          <Avatar size="sm"><AvatarFallback>{c.initials}</AvatarFallback></Avatar>
          <span className="flex flex-col">
            <span className="[font-weight:var(--font-weight-medium)]">{c.name}</span>
            <span className="text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">{c.note}</span>
          </span>
        </span>
      </SharedElementContent>
    </SharedElement>
  )

  return (
    <SharedElementGroup id={id("journey")}>
      <div data-testid="journey" className="relative h-[560px] w-full max-w-[390px] overflow-hidden rounded-[var(--radii-16)] border border-[color:var(--border-default)]">
        {screen === "home" ? (
          <div data-testid="journey-home" className="flex flex-col gap-3 p-[var(--space-padding-large)]">
            <h2 className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)]">Activity</h2>
            <ul aria-label="Recent" className="flex flex-col gap-2">
              {CONTACTS.map((c) => <li key={c.id}>{row(c)}</li>)}
            </ul>
            <Button
              ref={fab}
              size="circular"
              data-testid="journey-fab"
              aria-label="Quick actions"
              className="absolute right-[var(--space-24)] bottom-[var(--space-24)]"
              onClick={() => { setActionStep("actions"); setActions(true) }}
            >
              <PlusIcon />
            </Button>
          </div>
        ) : (
          <div data-testid="journey-send" className="flex h-full flex-col gap-4 p-[var(--space-padding-large)]">
            <Button variant="secondary" className="self-start" onClick={back}>Back to Activity</Button>
            <SharedElement
              id={`journey-${picked.id}`}
              travel="large"
              radius="radii-24"
              data-testid="journey-header"
              className="bg-[color:var(--bg-subtle)] p-[var(--space-padding-large)]"
            >
              <SharedElementContent state="header">
                <div className="flex flex-col gap-3">
                  <Avatar size="lg"><AvatarFallback>{picked.initials}</AvatarFallback></Avatar>
                  <h2 ref={heading} tabIndex={-1} className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)] outline-none">{picked.name}</h2>
                </div>
              </SharedElementContent>
            </SharedElement>
            <label htmlFor={id("journey-amount")} className="sr-only">Amount to send</label>
            <AmountField id={id("journey-amount")} data-testid="journey-amount" value={amount} onValueChange={setAmount} max={BALANCE} />
            {sent ? (
              <p role="status" data-testid="journey-sent" className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Sent {money(value)} to {picked.name}</p>
            ) : null}
            <Button ref={cont} data-testid="journey-continue" disabled={!(value > 0 && value <= BALANCE)} className="mt-auto w-full" onClick={() => { setReviewStep("review"); setReview(true) }}>
              Continue
            </Button>
          </div>
        )}
        <Tray open={actions} onOpenChange={setActions} origin={fab} step={actionStep} onBack={() => setActionStep("actions")}>
          <TrayStep value="actions" title="Quick actions">
            <div className="flex flex-col gap-2 px-[var(--space-padding-medium)] pb-[var(--space-padding-medium)]">
              <Button variant="secondary" onClick={() => setActionStep("who")}>Send money</Button>
              <Button variant="secondary" onClick={() => setActions(false)}>Request money</Button>
            </div>
          </TrayStep>
          <TrayStep value="who" title="Send to">
            <ul aria-label="Contacts" className="flex flex-col gap-2 px-[var(--space-padding-medium)] pb-[var(--space-padding-medium)]">
              {CONTACTS.map((c) => (
                <li key={c.id}>
                  <Button variant="ghost" data-testid={`journey-pick-${c.id}`} className="w-full justify-start" onClick={() => pick(c)}>
                    <Avatar size="sm"><AvatarFallback>{c.initials}</AvatarFallback></Avatar>
                    {c.name}
                  </Button>
                </li>
              ))}
            </ul>
          </TrayStep>
        </Tray>
        <Tray open={review} onOpenChange={setReview} origin={cont} step={reviewStep} onBack={() => setReviewStep("review")}>
          <TrayStep value="review" title="Review">
            <dl className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
              <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">To</dt><dd>{picked.name}</dd></div>
              <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Amount</dt><dd>{money(value)}</dd></div>
              <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Note</dt><dd>{note === "" ? "None" : note}</dd></div>
            </dl>
            <TrayFooter>
              <Button variant="secondary" data-testid="journey-add-note" onClick={() => setReviewStep("note")}>Add a note</Button>
              <Button data-testid="journey-confirm" onClick={() => { setSent(true); setReview(false) }}>Send {money(value)}</Button>
            </TrayFooter>
          </TrayStep>
          <TrayStep value="note" title="Add a note" full>
            <div className="flex flex-1 flex-col gap-3 px-[var(--space-padding-medium)] pb-[var(--space-padding-medium)]">
              <label htmlFor={id("journey-note")} className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]">Note for {picked.name}</label>
              <Textarea id={id("journey-note")} value={note} onChange={(e) => setNote(e.target.value)} rows={6} />
            </div>
            <TrayFooter>
              <Button data-testid="journey-note-done" onClick={() => setReviewStep("review")}>Done</Button>
            </TrayFooter>
          </TrayStep>
        </Tray>
      </div>
    </SharedElementGroup>
  )
}

export const sendJourney: Story = {
  title: "Send journey",
  items: ["vois-tray", "vois-shared-element", "vois-amount-field", "vois-button", "vois-textarea"],
  render: ({ id }) => <SendJourney id={id} />,
}

// The indicator hand-off (motion-context.md sections 1 and 3): the collapsed button's spinner travels from where the
// tray was to the Activity tab, keeping one identity, over --motion-duration-base. It lives in this flow, not the
// registry, for now. Off screen or under reduced motion it does not travel: it fades in at the destination.
function Handoff({ from, to, onLanded }: { from: DOMRect; to: DOMRect; onLanded: () => void }) {
  const ref = React.useRef<HTMLDivElement | null>(null)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const dx = to.left + to.width / 2 - (from.left + from.width / 2)
    const dy = to.top + to.height / 2 - (from.top + from.height / 2)
    const controls = animate(el, { x: [0, dx], y: [0, dy] }, { duration: motionDuration.base, ease: motionEase.standard })
    controls.then(onLanded)
    return () => controls.stop()
  }, [from, to, onLanded])
  return createPortal(
    <div
      ref={ref}
      data-testid="handoff-spinner"
      aria-hidden="true"
      className="pointer-events-none fixed z-[var(--z-modal)] grid place-items-center text-[color:var(--text-secondary)]"
      style={{ left: from.left, top: from.top, width: from.width, height: from.height }}
    >
      <Spinner delay={0} size="sm" />
    </div>,
    document.body
  )
}

const onScreen = (r: DOMRect) => r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth

// A sample rate for the converted line, not live data.
const EUR_PER_USD = 0.92
const BALANCE = 2450
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

function SendScreen({ id }: { id: (name: string) => string }) {
  const [amount, setAmount] = React.useState("")
  const value = amount === "" ? 0 : Number(amount)
  const over = value > BALANCE
  const ready = value > 0 && !over
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState("review")
  const [speed, setSpeed] = React.useState("standard")
  const fee = speed === "instant" ? Math.round(value * 1.5) / 100 : 0
  const reduced = useReducedMotion() === true
  // idle, then confirming (the button collapses), then sending (the tray has closed), then sent.
  const [phase, setPhase] = React.useState<"idle" | "confirming" | "sending" | "sent">("idle")
  const [handoff, setHandoff] = React.useState<{ from: DOMRect; to: DOMRect } | null>(null)
  const [landed, setLanded] = React.useState(false)
  const slot = React.useRef<HTMLSpanElement | null>(null)
  const sent = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => { window.clearTimeout(sent.current) }, [])

  // Whether the indicator travelled: if it did, it lands as itself; if not, it fades in at the destination.
  const handoffRan = React.useRef(false)
  const settle = React.useCallback(() => {
    setHandoff(null)
    setLanded(true)
    sent.current = window.setTimeout(() => setPhase("sent"), 1200)
  }, [])

  const confirm = () => {
    setPhase("confirming")
    // The wait is the collapse alone. Then the tray closes and the indicator travels over the screen underneath.
    window.setTimeout(() => {
      const from = document.querySelector("[data-slot=tray] [data-slot=button-spinner]")?.getBoundingClientRect()
      const to = slot.current?.getBoundingClientRect()
      setPhase("sending")
      setOpen(false)
      handoffRan.current = !reduced && !!from && !!to && onScreen(from) && onScreen(to)
      if (handoffRan.current) setHandoff({ from: from!, to: to! })
      else settle()
    }, motionDuration.fast * 1000)
  }
  return (
    <div data-testid="send-screen" className="mx-auto flex w-full max-w-[390px] flex-col gap-6 rounded-[var(--radii-16)] border border-[color:var(--border-default)] p-[var(--space-padding-large)]">
      <h2 className="text-[length:var(--font-size-large)] leading-[var(--line-height-large)] [font-weight:var(--font-weight-semi-bold)]">Send money</h2>
      <div className="flex items-center gap-3">
        <Avatar size="md"><AvatarFallback>AR</AvatarFallback></Avatar>
        <div className="flex flex-col">
          <span className="[font-weight:var(--font-weight-medium)]">Alex Rivera</span>
          <span className="text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">@alexrivera</span>
        </div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <label htmlFor={id("send-amount")} className="sr-only">Amount to send</label>
        <AmountField
          id={id("send-amount")}
          data-testid="send-amount"
          value={amount}
          onValueChange={setAmount}
          max={BALANCE}
          aria-describedby={id("send-help")}
        />
        <NumberRoll
          live={false}
          className="text-[length:var(--font-size-small)] text-[color:var(--text-secondary)]"
          value={Math.round(value * EUR_PER_USD * 100) / 100}
          format={{ style: "currency", currency: "EUR" }}
        />
        <p
          id={id("send-help")}
          data-testid="send-help"
          className={over ? "text-[length:var(--font-size-tiny)] text-[color:var(--text-negative)]" : "text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]"}
        >
          {over ? `That's more than your ${money(BALANCE)} balance` : `${money(BALANCE)} available`}
        </p>
      </div>
      <Button disabled={!ready} className="w-full" onClick={() => { setStep("review"); setPhase("idle"); setLanded(false); setOpen(true) }}>Continue</Button>
      <Tray open={open} onOpenChange={setOpen} step={step} onBack={() => setStep("review")}>
        <TrayStep value="review" title="Review">
          <dl data-testid="review-rows" className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">To</dt><dd>Alex Rivera</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Amount</dt><dd>{money(value)}</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Speed</dt><dd>{speed === "instant" ? "Instant" : "Standard"}</dd></div>
            <div className="flex justify-between"><dt className="text-[color:var(--text-secondary)]">Fee</dt><dd>{money(fee)}</dd></div>
            <div className="flex justify-between [font-weight:var(--font-weight-semi-bold)]"><dt>Total</dt><dd>{money(value + fee)}</dd></div>
          </dl>
          <TrayFooter>
            <Button variant="secondary" onClick={() => setStep("speed")}>Change speed</Button>
            <Button
              data-testid="send-confirm"
              collapsed={phase !== "idle"}
              collapsedLabel="Sending…"
              // Once the indicator starts its trip, the copy left in the closing tray hides, so there is only one.
              className={handoff || landed ? "[&_[data-slot=button-spinner]]:opacity-0! [&_[data-slot=button-spinner]]:transition-none!" : undefined}
              onClick={confirm}
            >
              Send {money(value)}
            </Button>
          </TrayFooter>
        </TrayStep>
        <TrayStep value="speed" title="Choose speed">
          <div className="flex flex-col gap-3 px-[var(--space-padding-medium)] py-[var(--space-padding-small)]">
            <SegmentedControl aria-label="Speed" value={speed} onValueChange={(v: string) => v && setSpeed(v)}>
              <SegmentedControlItem value="standard">Standard</SegmentedControlItem>
              <SegmentedControlItem value="instant">Instant</SegmentedControlItem>
            </SegmentedControl>
            <p className="text-[length:var(--font-size-tiny)] text-[color:var(--text-secondary)]">
              {speed === "instant" ? "Arrives in minutes. 1.5% fee." : "Arrives in 1 to 3 business days. No fee."}
            </p>
          </div>
          <TrayFooter>
            <Button onClick={() => setStep("review")}>Done</Button>
          </TrayFooter>
        </TrayStep>
      </Tray>
      {phase === "sending" || phase === "sent" ? (
        <p data-testid="activity-status" role="status" className="flex items-center justify-between text-[length:var(--font-size-small)]">
          <span>Alex Rivera · {money(value + fee)}</span>
          <span className="text-[color:var(--text-secondary)]"><TextMorph>{phase === "sent" ? "Sent" : "Sending"}</TextMorph></span>
        </p>
      ) : null}
      <nav aria-label="Sections" className="flex justify-around border-t border-[color:var(--border-default)] pt-[var(--space-padding-small)] text-[length:var(--font-size-tiny)]">
        <span aria-current="page" className="[font-weight:var(--font-weight-semi-bold)]">Send</span>
        <span data-testid="activity-tab" className="inline-flex items-center gap-[var(--space-4)] text-[color:var(--text-secondary)]">
          Activity
          <span ref={slot} data-testid="activity-slot" aria-hidden="true" className="inline-grid size-[var(--size-icon-small)] place-items-center">
            {landed && phase === "sending" ? (
              <span data-testid="activity-indicator" className={reduced || !handoffRan.current ? "transition-opacity duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)] starting:opacity-0" : undefined}>
                <Spinner delay={0} size="sm" />
              </span>
            ) : null}
          </span>
        </span>
      </nav>
      {handoff ? <Handoff from={handoff.from} to={handoff.to} onLanded={settle} /> : null}
    </div>
  )
}

export const sendFlow: Story = {
  title: "Send flow",
  items: ["vois-amount-field", "vois-number-roll", "vois-tray", "vois-button"],
  render: ({ id }) => <SendScreen id={id} />,
}
