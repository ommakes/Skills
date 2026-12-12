import * as React from "react"
import { DataTable, MiddleTruncate, type DataColumn, type DataSort } from "@/components/ui/data-table"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody } from "@/components/ui/drawer"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Story } from "../frame"

const names = ["Maya Chen", "Julian Brooks", "Amara Davis", "Luca Rossi", "Iris Bennett", "Noah Park"]
// Enough for three pages. The 24th has the earliest renewal.
const everyone = Array.from({ length: 60 }, (_, i) => {
  const name = names[i % 6] + (i < 18 ? " " + ["Montgomery-Vale", "Oduya", "Lindqvist"][Math.floor(i / 6)] : i < 24 ? "" : " " + (i + 1))
  return {
    name, email: name.replace(/ /g, ".").toLowerCase() + "@members.example.org",
    status: ["Active", "Active", "Trial", "Paused", "Active", "Trial"][i % 6],
    plan: ["Studio annual, two locations", "Pro monthly", "Starter"][i % 3], renewal: i < 24 ? 29 - i : 29,
    visits: (i * 37) % 140,
  }
})

type Member = (typeof everyone)[number]

const compare: Record<string, (a: Member, b: Member) => number> = {
  member: (a, b) => a.name.localeCompare(b.name),
  visits: (a, b) => a.visits - b.visits,
  renewal: (a, b) => a.renewal - b.renewal,
}

function Members() {
  const [members, setMembers] = React.useState(everyone)
  const [sort, setSort] = React.useState<DataSort>({ id: "", descending: false })
  const [page, turn] = React.useState(1)
  const [pageSize, resize] = React.useState(25)
  const [state, simulate] = React.useState("")
  const [few, trim] = React.useState(false)
  const [striped, stripe] = React.useState(true)
  const [open, show] = React.useState<Member | null>(null)
  const [query, search] = React.useState("")
  const [status, filter] = React.useState("")
  const [relaxed, expand] = React.useState(false)
  const [stars, favorite] = React.useState<string[]>([])
  const [message, announce] = React.useState("")
  const toggleStar = (email: string) => favorite(stars.includes(email) ? stars.filter(s => s !== email) : [...stars, email])
  async function copy(value: string) {
    try { await navigator.clipboard.writeText(value); announce("Copied") }
    catch { announce("Could not copy. Select this text manually — " + value) }
  }
  // Stands in for a server: filter, sort, then cut out the page.
  const matches = members.filter(m => (!status || m.status === status) && (m.name + m.email).toLowerCase().includes(query.toLowerCase()))
  const order = compare[sort.id]
  if (order) matches.sort((a, b) => sort.descending ? order(b, a) : order(a, b))
  const rows = state === "loading" || state === "error" ? [] : matches.slice((page - 1) * pageSize, page * pageSize)
  return (
    <div className="min-w-0 w-full">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Input aria-label="Search members" placeholder="Search members" className="max-w-60" value={query} onChange={e => { search(e.target.value); turn(1) }} />
        <select aria-label="Status" value={status} onChange={e => { filter(e.target.value); turn(1) }}>
          <option value="">All statuses</option><option>Active</option><option>Trial</option><option>Paused</option>
        </select>
        <button type="button" aria-pressed={relaxed} onClick={() => expand(!relaxed)}>Relaxed rows</button>
        <button type="button" aria-pressed={few} onClick={() => trim(!few)}>Four columns</button>
        <button type="button" aria-pressed={striped} onClick={() => stripe(!striped)}>Stripes</button>
        <select aria-label="Demo state" value={state} onChange={e => simulate(e.target.value)}>
          <option value="">Ready</option><option value="loading">Loading</option><option value="updating">Updating</option><option value="error">Load error</option>
        </select>
      </div>
      <DataTable label="Members" density={relaxed ? "relaxed" : "compact"} striped={striped}
        rows={rows}
        sort={sort} onSortChange={next => { setSort(next); turn(1) }}
        loading={state === "loading" || state === "updating"}
        error={state === "error" ? { message: "The members did not load. The server did not answer.", onRetry: () => simulate("") } : undefined}
        pagination={{ page, pageSize, total: state === "loading" ? 0 : matches.length, onPageChange: turn, onPageSizeChange: size => { resize(size); turn(1) } }}
        onRowOpen={show} openId={open?.email}
        empty="No members match. Clear the search or the status filter."
        rowId={m => m.email} rowLabel={m => m.name}
        columns={([
          { id: "member", label: "Member", compare: compare.member, cell: m =>
            <span className="flex min-w-0 items-center gap-2">
              <Avatar size="sm" aria-hidden><AvatarFallback>{m.name.split(" ").slice(0, 2).map(word => word[0]).join("")}</AvatarFallback></Avatar>
              <span className="block min-w-0 flex-1">
                <strong><MiddleTruncate text={m.name} /></strong>
                {relaxed && <MiddleTruncate text={m.email} />}
              </span>
            </span>, minWidth: 180, preview: m => <>
              <p className="[font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)]">{m.name}</p>
              <p>{m.email}</p>
              <p>{m.visits} visits. Renews Dec {m.renewal}, 2026.</p>
            </> },
          { id: "status", label: "Status", minWidth: 100, cell: m => <Badge variant="soft" color={m.status === "Active" ? "positive" : m.status === "Trial" ? "warning" : "neutral"}>{m.status}</Badge> },
          { id: "plan", label: "Plan", cell: m => m.plan, minWidth: 130, preview: m => m.plan === "Starter" ? null : <>
            <p className="[font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)]">{m.plan}</p>
            <p>{m.plan === "Pro monthly" ? "Billed each month." : "Billed once a year."} Renews Dec {m.renewal}, 2026.</p>
          </> },
          { id: "email", label: "Email", cell: m => m.email, minWidth: 140 },
          { id: "visits", label: "Visits", align: "end", cell: m => String(m.visits), compare: compare.visits, minWidth: 80 },
          { id: "renewal", label: "Renewal", compare: compare.renewal, cell: m => "Dec " + m.renewal + ", 2026", minWidth: 120 },
        ] satisfies DataColumn<Member>[]).filter(column => !few || ["member", "status", "plan", "visits"].includes(column.id))
          .map(column => column.id === "visits" ? { ...column, trailing: true } : column)}
        actions={m => ({
          quick: [
            { label: "Favorite", "aria-pressed": stars.includes(m.email), icon: <span>{stars.includes(m.email) ? "★" : "☆"}</span>,
              onClick: () => toggleStar(m.email) },
            { label: "Copy email", icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 9H20V21H9Z M15 6V3H4V12H6"/></svg>, onClick: () => copy(m.email) },
          ],
          more: <DropdownMenu>
            <DropdownMenuTrigger asChild><IconButton label={"More actions for " + m.name} size="icon-sm" icon={<span>•••</span>} /></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => toggleStar(m.email)}>{stars.includes(m.email) ? "Remove favorite" : "Favorite"}</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => copy(m.email)}>Copy email</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => copy(m.name)}>Copy name</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setMembers(list => list.filter(one => one.email !== m.email))}>Remove</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>,
        })}
        bulkActions={list => <>
          <button type="button" onClick={() => copy(list.map(m => m.email).join(", "))}>Copy emails</button>
          <a download="members.json" href={"data:application/json," + encodeURIComponent(JSON.stringify(list))}>Export</a>
        </>}
      />
      <p role="status">{message}</p>
      {/* The record shows every value in full, for anyone who cannot hover a cut one [PATH-B-ROW-OPEN]. */}
      <Drawer direction="right" open={!!open} onOpenChange={next => { if (!next) show(null) }}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{open?.name}</DrawerTitle>
            <DrawerDescription>{open?.email}</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>{open && <p>{open.status}. {open.plan}. {open.visits} visits. Renews Dec {open.renewal}, 2026.</p>}</DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export const dataTable: Story = { title: "Data table", items: ["vois-data-table"], render: () => <Members /> }
