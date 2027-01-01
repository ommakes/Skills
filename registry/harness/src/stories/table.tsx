import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Row, type Story } from "../frame"

const INVOICES = [
  { id: "INV-1042", studio: "Riverside Yoga", due: "Jan 4, 2027", status: "Due", amount: 1240 },
  { id: "INV-1041", studio: "Northside Climbing and Movement", due: "Jan 2, 2027", status: "Due", amount: 860.5 },
  { id: "INV-1038", studio: "Harbor Pilates", due: "Dec 28, 2026", status: "Late", amount: 2015 },
  { id: "INV-1036", studio: "Oak Street Boxing", due: "Dec 20, 2026", status: "Paid", amount: 430 },
]
const TONE = { Due: "info", Late: "negative", Paid: "positive" } as const
const money = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD" })

type SortState = { by: "studio" | "amount" | null; descending: boolean }

function Invoices() {
  const [sort, setSort] = React.useState<SortState>({ by: "amount", descending: true })
  // Ascending, descending, none [PATH-TABLE-SORT].
  const press = (by: "studio" | "amount") => () =>
    setSort(sort.by !== by ? { by, descending: false } : sort.descending ? { by: null, descending: false } : { by, descending: true })
  const direction = (by: "studio" | "amount") => (sort.by !== by ? "none" : sort.descending ? "descending" : "ascending")
  const rows = [...INVOICES]
  const { by } = sort
  if (by) rows.sort((a, b) => (by === "studio" ? a.studio.localeCompare(b.studio) : a.amount - b.amount) * (sort.descending ? -1 : 1))
  return (
    <Table>
      <TableCaption>Open invoices</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-2/5" sort={direction("studio")} onSort={press("studio")}>Studio</TableHead>
          <TableHead>Due date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead align="end" sort={direction("amount")} onSort={press("amount")}>Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell rowHeader>{row.studio}</TableCell>
            <TableCell label="Due">{row.due}</TableCell>
            <TableCell><Badge variant="soft" color={TONE[row.status as keyof typeof TONE]}>{row.status}</Badge></TableCell>
            <TableCell align="end" label="Amount">{money(row.amount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell rowHeader colSpan={3}>Total</TableCell>
          <TableCell align="end">{money(INVOICES.reduce((sum, row) => sum + row.amount, 0))}</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}

function Selectable() {
  const [picked, setPicked] = React.useState(["Card"])
  const methods = ["Card", "Bank transfer"]
  return (
    <Table density="compact" narrow="keep" aria-label="Payment methods">
      <TableHeader>
        <TableRow><TableHead className="w-2/3">Method</TableHead><TableHead align="end">Fee</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {methods.map((method, i) => {
          const on = picked.includes(method)
          return (
            <TableRow key={method} data-state={on ? "selected" : undefined}>
              <TableCell rowHeader leading={<Checkbox aria-label={`Accept ${method}`} checked={on} onCheckedChange={() => setPicked(on ? picked.filter((m) => m !== method) : [...picked, method])} />}>{method}</TableCell>
              <TableCell align="end">{["2.9%", "0.8%"][i]}</TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

function Long() {
  return (
    <Table density="compact" narrow="keep" aria-label="Check-ins">
      <TableHeader sticky>
        <TableRow><TableHead>Time</TableHead><TableHead align="end">Check-ins</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 30 }, (_, i) => (
          <TableRow key={i}><TableCell rowHeader>{`${6 + Math.floor(i / 2)}:${i % 2 ? "30" : "00"}`}</TableCell><TableCell align="end">{(i * 7) % 23}</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

/** The Card is the frame, so the table drops its own and lines up with the Card's text. */
function InCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle id="plans-in-card">Plans</CardTitle>
        <CardDescription>What members pay each month.</CardDescription>
      </CardHeader>
      <Table narrow="keep" aria-labelledby="plans-in-card">
        <TableHeader>
          <TableRow><TableHead>Plan</TableHead><TableHead align="end">Price</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          <TableRow><TableCell rowHeader>Studio</TableCell><TableCell align="end">$148.00</TableCell></TableRow>
          <TableRow><TableCell rowHeader>Starter</TableCell><TableCell align="end">$32.00</TableCell></TableRow>
        </TableBody>
      </Table>
    </Card>
  )
}

export const table: Story = {
  title: "Table",
  items: ["vois-table", "vois-card"],
  states: { sticky: { expect: "[data-slot=table-header][data-sticky]" } },
  render: ({ state }) => state === "sticky" ? <Long /> : (
    <div className="flex min-w-0 flex-col gap-8">
      <Invoices />
      <Selectable />
      <InCard />
      {(["compact", "balanced", "spacious"] as const).map((density) => (
        <Row key={density} label={density}>
          <Table density={density} narrow="keep" striped={density === "compact"} aria-label={`Plans, ${density}`}>
            <TableHeader>
              <TableRow><TableHead>Plan</TableHead><TableHead align="end">Members</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              <TableRow><TableCell rowHeader>Studio</TableCell><TableCell align="end">148</TableCell></TableRow>
              <TableRow><TableCell rowHeader>Starter</TableCell><TableCell align="end">1,032</TableCell></TableRow>
            </TableBody>
          </Table>
        </Row>
      ))}
      <Row label="no frame">
        <Table frame={false} narrow="keep" aria-label="Plans, no frame">
          <TableHeader>
            <TableRow><TableHead>Plan</TableHead><TableHead align="end">Members</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            <TableRow><TableCell rowHeader>Studio</TableCell><TableCell align="end">148</TableCell></TableRow>
            <TableRow><TableCell rowHeader>Starter</TableCell><TableCell align="end">1,032</TableCell></TableRow>
          </TableBody>
        </Table>
      </Row>
    </div>
  ),
}
