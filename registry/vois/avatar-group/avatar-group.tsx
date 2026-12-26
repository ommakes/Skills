// Vois AvatarGroup: an identity summary, not a presence list or an interactive control.
// Each next circle overlaps 25% of the previous circle. A subtractive 2px clearance
// reveals the real surface, including gradients, instead of painting --border-overlap.
import * as React from "react"
import { Avatar, AvatarImage, AvatarFallback, avatarCornerMask } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

type AvatarGroupSize = "xs" | "sm" | "md" | "lg" | "xl"
type AvatarGroupMember = {
  id: string
  name: string
  src?: string
  initials?: string
}

type AvatarGroupProps = Omit<React.ComponentProps<"ul">, "children" | "aria-label"> & {
  members: readonly AvatarGroupMember[]
  /** Accessible name for the list, e.g. "Project members". */
  label: string
  size?: AvatarGroupSize
  /** Maximum number of faces (the overflow circle is additional). Defaults to three. */
  maxVisible?: number
  /** Total count when only part of the roster is loaded. Never lower than members.length. */
  total?: number
  /** Localize the exact overflow description for assistive technology. */
  overflowLabel?: (count: number) => string
}

const sizeTokens: Record<AvatarGroupSize, string> = {
  xs: "var(--size-avatar-x-small)",
  sm: "var(--size-avatar-small)",
  md: "var(--size-avatar-medium)",
  lg: "var(--size-avatar-large)",
  xl: "var(--size-avatar-x-large)",
}

function AvatarGroup({
  members, label, size = "md", maxVisible = 3, total, overflowLabel = (count) => `${count} more ${count === 1 ? "person" : "people"}`,
  className, style, ...props
}: AvatarGroupProps) {
  const limit = Number.isFinite(maxVisible) ? Math.max(1, Math.floor(maxVisible)) : 3
  const visible = members.slice(0, limit)
  const totalCount = typeof total === "number" && Number.isFinite(total) ? Math.max(members.length, Math.floor(total)) : members.length
  const overflow = totalCount - visible.length
  const mask = avatarCornerMask("var(--avatar-group-mask-x)", "50%", "var(--avatar-group-size)")
  const itemStyle = (index: number, hasNext: boolean): React.CSSProperties => ({
    marginInlineStart: index ? "calc(var(--avatar-group-size) * -0.25)" : undefined,
    maskImage: hasNext ? mask : undefined,
  })
  return (
    <ul
      {...props}
      data-slot="avatar-group"
      data-size={size}
      role="list"
      aria-label={label}
      className={cn("flex w-fit list-none items-center p-0 m-0 [--avatar-group-mask-x:125%] rtl:[--avatar-group-mask-x:-25%]", className)}
      style={{ ...style, "--avatar-group-size": sizeTokens[size] } as React.CSSProperties}
    >
      {visible.map((member, index) => (
        <li key={member.id} data-slot="avatar-group-member" className="relative shrink-0" style={itemStyle(index, index < visible.length - 1 || overflow > 0)}>
          <Avatar size={size} aria-hidden="true" className="shadow-none">
            {member.src && <AvatarImage src={member.src} alt="" />}
            <AvatarFallback variant={member.initials ? "initials" : "generic"} style={{ paddingInlineEnd: index < visible.length - 1 || overflow > 0 ? "calc(25% + 2px)" : undefined }}>{member.initials || undefined}</AvatarFallback>
          </Avatar>
          <span className="sr-only">{member.name}</span>
        </li>
      ))}
      {overflow > 0 && (
        <li data-slot="avatar-group-overflow" className="relative shrink-0" style={itemStyle(visible.length, false)}>
          <Avatar size={size} aria-hidden="true" className="shadow-none">
            <AvatarFallback className="bg-[color:var(--text-primary)] text-[color:var(--bg-card)] tabular-nums">{overflow > 99 ? "99+" : `+${overflow}`}</AvatarFallback>
          </Avatar>
          <span className="sr-only">{overflowLabel(overflow)}</span>
        </li>
      )}
    </ul>
  )
}

export { AvatarGroup }
export type { AvatarGroupProps, AvatarGroupMember, AvatarGroupSize }
