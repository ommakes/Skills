import * as React from "react"
import { AmountField } from "@/components/ui/amount-field"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { NumberRoll } from "@/components/ui/number-roll"
import { TextMorph } from "@/components/ui/text-morph"
import { Row, type Story } from "../frame"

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
      <div className="flex gap-2">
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

// A sample rate for the converted line, not live data.
const EUR_PER_USD = 0.92
const BALANCE = 2450
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)

function SendScreen({ id }: { id: (name: string) => string }) {
  const [amount, setAmount] = React.useState("")
  const value = amount === "" ? 0 : Number(amount)
  const over = value > BALANCE
  const ready = value > 0 && !over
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
      <Button disabled={!ready} className="w-full">Continue</Button>
    </div>
  )
}

export const sendFlow: Story = {
  title: "Send flow",
  items: ["vois-amount-field", "vois-number-roll"],
  render: ({ id }) => <SendScreen id={id} />,
}
