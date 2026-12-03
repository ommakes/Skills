// Vois safe polygon. The hover rule for a pointer that travels toward an open popup: a menu under a bar trigger,
// a submenu, a hover card. It installs as lib/safe-polygon.ts and has no dependency.
//
// The rule, from the UI SDK Menu, Menubar and Hover Card pages ("the pointer can travel diagonally into the submenu
// without accidentally choosing an item it passes over"; "the pointer can cross the gap between the link and the
// card"):
//   - The shape is the hull of the pointer and all 4 corners of the popup. A straight path to anywhere in the popup
//     is inside it, on whichever side the popup opened. (A triangle to the 2 nearest corners is not: a hover card
//     that opens under a wide link has a straight path that leaves it.)
//   - The shape is drawn again from the last pointer position on every move. A move that is inside the shape holds
//     back the item the pointer crosses. A move that is outside it, such as a turn away, lets that item respond at once.
//   - A pointer that stops inside the shape sends no more events, so a timer lets the held item respond after
//     SAFE_POLYGON_SETTLE_MS. Without it the item under a still pointer would never respond.
//   - No fixed close delay. The popup is never kept open by waiting.
//
// The 50 ms is a Vois choice. The UI SDK gives no number. The source of the figure (Deber et al., CHI 2015, a delay is
// first noticed at about 55 ms for a drag and about 96 ms for a tap) was quoted in a design post and not checked here.
//
// Bad input fails closed: a missing, non-finite, empty or inverted rect never holds anything.
export type Point = { x: number; y: number }
export type Rect = { left: number; top: number; right: number; bottom: number }

export const SAFE_POLYGON_SETTLE_MS = 50

const isPoint = (p: Point | null | undefined): p is Point => !!p && Number.isFinite(p.x) && Number.isFinite(p.y)
const isRect = (r: Rect | null | undefined): r is Rect =>
  !!r && [r.left, r.top, r.right, r.bottom].every(Number.isFinite) && r.right > r.left && r.bottom > r.top

function cross(a: Point, b: Point, c: Point) {
  return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
}

// The convex hull of the pointer and the 4 corners (Andrew's monotone chain). Empty when an input is bad.
export function safePolygon(from: Point, rect: Rect): Point[] {
  if (!isPoint(from) || !isRect(rect)) return []
  const pts = [
    from,
    { x: rect.left, y: rect.top },
    { x: rect.right, y: rect.top },
    { x: rect.right, y: rect.bottom },
    { x: rect.left, y: rect.bottom },
  ].sort((a, b) => a.x - b.x || a.y - b.y)
  const lower: Point[] = []
  for (const p of pts) {
    while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop()
    lower.push(p)
  }
  const upper: Point[] = []
  for (const p of pts.slice().reverse()) {
    while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop()
    upper.push(p)
  }
  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

// True when p is inside the polygon or on its edge. A polygon with fewer than 3 corners holds nothing.
export function isInsidePolygon(p: Point, polygon: Point[]): boolean {
  if (!isPoint(p) || !Array.isArray(polygon) || polygon.length < 3) return false
  let negative = false
  let positive = false
  for (let i = 0; i < polygon.length; i++) {
    const d = cross(polygon[i], polygon[(i + 1) % polygon.length], p)
    if (d < 0) negative = true
    if (d > 0) positive = true
  }
  return !(negative && positive)
}

// Is the move from `from` to `to` inside the shape drawn from `from` toward the popup?
export function isHeadingTo(from: Point, to: Point, rect: Rect): boolean {
  return isInsidePolygon(to, safePolygon(from, rect))
}

export type SafePolygonOptions<T> = {
  // The popup the pointer is heading for, in the same coordinates as the points. Null when none is open.
  rect: () => Rect | null
  // The held item may respond now.
  release: (target: T) => void
  settleMs?: number
}

export type SafePolygonController<T> = {
  // The pointer entered an item. True means hold it back (call preventDefault on the enter event).
  enter: (target: T, point: Point) => boolean
  // Every pointer move in the area, with the item the pointer is over now (null when none).
  move: (point: Point, over: T | null) => void
  // The pointer left an item. Nothing is left to release if it was the held one.
  leave: (target: T) => void
  // Forget the held item and its timer, as when the popup closes or the component unmounts.
  cancel: () => void
  // Also forget the last pointer position, as when the pointer leaves the whole area. Without it a pointer that
  // comes back from elsewhere would draw the shape from a stale point.
  reset: () => void
}

export function createSafePolygon<T>({ rect, release, settleMs = SAFE_POLYGON_SETTLE_MS }: SafePolygonOptions<T>): SafePolygonController<T> {
  let last: Point | null = null
  let held: { target: T } | null = null
  let timer: ReturnType<typeof setTimeout> | undefined

  const stop = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }
  const drop = () => {
    stop()
    held = null
  }
  const fire = () => {
    const current = held
    drop()
    if (current) release(current.target)
  }
  const wait = () => {
    stop()
    timer = setTimeout(fire, settleMs)
  }

  return {
    enter(target, point) {
      const r = rect()
      if (!last || !isRect(r) || !isHeadingTo(last, point, r)) {
        drop()
        return false
      }
      held = { target }
      wait()
      return true
    },
    move(point, over) {
      if (!isPoint(point)) return
      const from = last
      last = point
      if (!held) return
      // The pointer left the held item for something else: there is nothing left to hand over.
      if (over !== held.target) return drop()
      // The same position again is no move.
      if (from && point.x === from.x && point.y === from.y) return
      const r = rect()
      if (from && isRect(r) && isHeadingTo(from, point, r)) return wait()
      fire()
    },
    leave(target) {
      if (held && held.target === target) drop()
    },
    cancel: drop,
    reset() {
      drop()
      last = null
    },
  }
}
