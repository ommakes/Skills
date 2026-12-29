// The tray's DOM motion: the clip, the shadow plate and the moving button. No React state lives here.

/**
 * A plate under the sheet, while a clip moves its top edge, that draws the shadow and the top edge the clip cuts off.
 * It has no fill: an outer shadow paints only outside its box, and the sheet covers the rest. Same stacking context and
 * z-index as the sheet, placed just before it, so it sits under the sheet and over the backdrop.
 */
export function shadowPlate(el: HTMLElement) {
  const cs = getComputedStyle(el)
  const edge = parseFloat(cs.borderTopWidth) || 0
  const plate = document.createElement("div")
  plate.setAttribute("aria-hidden", "true")
  plate.dataset.slot = "tray-shadow"
  const r = el.getBoundingClientRect()
  Object.assign(plate.style, {
    position: "fixed",
    pointerEvents: "none",
    zIndex: cs.zIndex,
    left: `${r.left}px`,
    width: `${r.width}px`,
    bottom: `${window.innerHeight - r.bottom}px`,
    boxSizing: "border-box",
    boxShadow: cs.boxShadow,
    borderTop: edge ? `${edge}px solid ${cs.borderTopColor}` : "",
  })
  el.parentElement?.insertBefore(plate, el)
  return {
    /** The sheet shows `visible` px above its bottom edge, with top corners of `radius` px. */
    update(visible: number, radius: number) {
      plate.style.height = `${Math.max(visible, 0) + edge}px`
      plate.style.borderRadius = `${radius}px ${radius}px 0 0`
    },
    remove() { plate.remove() },
  }
}

export const px = (value: string) => {
  const n = parseFloat(value)
  return Number.isFinite(n) ? n : 0
}
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const onScreen = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth
/** --shape-rounded as pixels, for a clip radius that moves. */
export const roundedPx = () => px(getComputedStyle(document.documentElement).getPropertyValue("--shape-rounded"))

// `lift`: how far the button's top sits above the sheet's. The sheet then holds itself that much taller (its content
// pushed down by the same padding, so nothing in it moves) and its top edge travels down to its own place as it grows.
export type Grow = { inset: [number, number, number, number]; radius: number; fill: string; lift: number }

// A button moving between the screen and the tray's footer: the footer's button, drawn at the screen button's box and
// look at t = 0 and at its own at t = 1, and what fades in around it.
export type Move = {
  target: HTMLElement
  from: DOMRect
  to: DOMRect
  radius: [number, number]
  faded: HTMLElement[]
}

const sameLabel = (a: Element, b: Element) => (a.textContent ?? "").trim() === (b.textContent ?? "").trim()

/** A button's top left corner in pixels. A percentage is read as a full round. */
const cornerRadius = (style: CSSStyleDeclaration, box: DOMRect) => {
  const half = Math.min(box.width, box.height) / 2
  return style.borderTopLeftRadius.endsWith("%") ? half : Math.min(px(style.borderTopLeftRadius), half)
}

/** The tray footer's button with the same label as the button on screen. */
export const footerButton = (el: HTMLElement, button: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLElement>("[data-slot=tray-footer] button")).find((b) => sameLabel(b, button))

/**
 * Gets the sheet ready to move a button between the screen and the footer, in either direction. It holds the sheet's
 * size, so the button changing size inside it cannot move the sheet's top edge.
 */
export const prepareMove = (el: HTMLDivElement, button: HTMLElement, target: HTMLElement) => {
  const o = button.getBoundingClientRect()
  const s = el.getBoundingClientRect()
  const lift = Math.max(0, s.top - o.top)
  const grow: Grow = { inset: [o.top - s.top + lift, 0, 0, 0], radius: 0, fill: "transparent", lift }
  el.style.height = `${el.offsetHeight + lift}px`
  el.style.maxHeight = "none"
  if (lift > 0) {
    el.style.paddingTop = `${lift}px`
    el.style.borderTopColor = "transparent"
  }
  const to = target.getBoundingClientRect()
  const from = getComputedStyle(button)
  const own = getComputedStyle(target)
  const move: Move = { target, from: o, to, radius: [cornerRadius(from, o), cornerRadius(own, to)], faded: around(el, target) }
  return { grow, move, from, own }
}

// The clip that makes the sheet look like its origin at t = 0 and like itself at t = 1.
export const paint = (el: HTMLDivElement, g: Grow, t: number, radius: number, move: Move | null) => {
  if (move) {
    paintMove(el, g, move, t, radius)
    return
  }
  const [top, right, bottom, left] = g.inset
  const r = lerp(g.radius, radius, t)
  const rb = lerp(g.radius, 0, t)
  el.style.clipPath = `inset(${lerp(top, g.lift, t)}px ${lerp(right, 0, t)}px ${lerp(bottom, 0, t)}px ${lerp(left, 0, t)}px round ${r}px ${r}px ${rb}px ${rb}px)`
  const frame = el.querySelector<HTMLElement>("[data-slot=drawer-frame]")
  if (frame) frame.style.opacity = String(Math.max(0, Math.min(1, (t - 0.5) / 0.5)))
}
// Hold the sheet `lift` taller, upward from its bottom edge, with its content where it was.
export const hold = (el: HTMLDivElement, g: Grow, height: number) => {
  if (g.lift <= 0) return
  el.style.height = `${height + g.lift}px`
  el.style.maxHeight = "none"
  el.style.paddingTop = `${g.lift}px`
  el.style.borderTopColor = "transparent"
}
/** Takes every painted style off the sheet, and off the moving button when there is one. */
export const clearPaint = (el: HTMLDivElement, m: Move | null) => {
  if (m) {
    for (const key of ["width", "height", "transform", "transformOrigin", "borderRadius", "backgroundColor", "color"] as const) m.target.style[key] = ""
    for (const f of m.faded) f.style.opacity = ""
  }
  el.style.height = ""
  el.style.maxHeight = ""
  el.style.paddingTop = ""
  el.style.borderTopColor = ""
  el.style.clipPath = ""
  el.style.backgroundColor = ""
  const frame = el.querySelector<HTMLElement>("[data-slot=drawer-frame]")
  if (frame) frame.style.opacity = ""
}
// The moving button: its box eases from the screen button's to its own, and its corners with it. The sheet's top
// edge rises from the button's row, the sheet's fill comes in over the first half and the rest over the second.
const paintMove = (el: HTMLDivElement, g: Grow, m: Move, t: number, radius: number) => {
  const r = lerp(0, radius, t)
  el.style.clipPath = `inset(${lerp(g.inset[0], g.lift, t)}px 0px 0px 0px round ${r}px ${r}px 0px 0px)`
  const w = lerp(m.from.width, m.to.width, t)
  const h = lerp(m.from.height, m.to.height, t)
  m.target.style.width = `${w}px`
  m.target.style.height = `${h}px`
  m.target.style.borderRadius = `${lerp(m.radius[0], m.radius[1], t)}px`
  m.target.style.transform = ""
  const at = m.target.getBoundingClientRect()
  m.target.style.transform = `translate(${lerp(m.from.left, m.to.left, t) - at.left}px, ${lerp(m.from.top, m.to.top, t) - at.top}px)`
  const rest = String(Math.max(0, Math.min(1, (t - 0.5) / 0.5)))
  for (const f of m.faded) f.style.opacity = rest
}
// Everything in the tray but the moving button and the boxes that hold it: those fade in around it.
const around = (el: HTMLDivElement, target: HTMLElement) => {
  const out: HTMLElement[] = []
  for (let node: HTMLElement | null = target; node && node !== el; node = node.parentElement) {
    for (const sibling of Array.from(node.parentElement?.children ?? [])) {
      if (sibling !== node && sibling instanceof HTMLElement) out.push(sibling)
    }
  }
  return out
}

// Measure the origin against the sheet. Null when there is nothing to grow from.
export const measureGrow = (el: HTMLDivElement, button: HTMLElement): Grow | null => {
  const o = button.getBoundingClientRect()
  const s = el.getBoundingClientRect()
  if (!onScreen(o) || s.height <= 0) return null
  // A button above the sheet's top edge is fine: the sheet holds itself taller while it grows (see `hold`).
  const lift = Math.max(0, s.top - o.top)
  const inset: Grow["inset"] = [o.top - s.top + lift, s.right - o.right, s.bottom - o.bottom, o.left - s.left]
  // Otherwise the button has to sit inside the area the tray covers, or the sheet could not start as it.
  if (inset.some((v) => v < 0)) return null
  const style = getComputedStyle(button)
  const radius = cornerRadius(style, o)
  return { inset, radius, fill: style.backgroundColor, lift }
}
