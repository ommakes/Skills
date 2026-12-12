import * as React from "react"
import { DataTable } from "@/components/ui/data-table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { Story } from "../frame"

const members = ["Maya Chen", "Julian Brooks", "Amara Davis", "Luca Rossi", "Iris Bennett", "Noah Park"].map((name, i) => ({
  name, email: name.replace(" ", ".").toLowerCase() + "@example.org",
  status: ["Active", "Active", "Trial", "Paused", "Active", "Trial"][i],
  plan: ["Studio", "Pro", "Starter"][i % 3], renewal: 24 - i,
}))

function Members() {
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
  return (
    <div className="min-w-0 w-full">
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Input aria-label="Search members" placeholder="Search members" className="max-w-60" value={query} onChange={e => search(e.target.value)} />
        <select aria-label="Status" value={status} onChange={e => filter(e.target.value)}>
          <option value="">All statuses</option><option>Active</option><option>Trial</option><option>Paused</option>
        </select>
        <button type="button" aria-pressed={relaxed} onClick={() => expand(!relaxed)}>Relaxed rows</button>
      </div>
      <DataTable label="Members" density={relaxed ? "relaxed" : "compact"}
        rows={members.filter(m => (!status || m.status === status) && (m.name + m.email).toLowerCase().includes(query.toLowerCase()))}
        rowId={m => m.email} rowLabel={m => m.name}
        columns={[
          { id: "member", label: "Member", compare: (a,b) => a.name.localeCompare(b.name), cell: m =>
            <div className="flex items-center gap-2">
              <Avatar size="sm"><AvatarFallback>{m.name.split(" ").map(word => word[0]).join("")}</AvatarFallback></Avatar>
              <div><strong>{m.name}</strong>{relaxed && <div>{m.email}</div>}</div>
            </div> },
          { id: "status", label: "Status", cell: m => <Badge variant="soft" color={m.status === "Active" ? "positive" : m.status === "Trial" ? "warning" : "neutral"}>{m.status}</Badge> },
          { id: "plan", label: "Plan", cell: m => m.plan },
          { id: "renewal", label: "Renewal", compare: (a,b) => a.renewal - b.renewal, cell: m => "Dec " + m.renewal + ", 2026" },
        ]}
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
            </DropdownMenuContent>
          </DropdownMenu>,
        })}
        bulkActions={list => <>
          <button type="button" onClick={() => copy(list.map(m => m.email).join(", "))}>Copy emails</button>
          <a download="members.json" href={"data:application/json," + encodeURIComponent(JSON.stringify(list))}>Export</a>
        </>}
      />
      <p role="status">{message}</p>
    </div>
  )
}

export const dataTable: Story = { title: "Data table", items: ["vois-data-table"], render: () => <Members /> }
