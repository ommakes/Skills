// Vois color logic. Hex in, hex out, with HSV between so a color plane can move. Used by ColorPicker and GradientEditor.
// Plain functions, no dependency. Hue is 0 to 360; saturation, value and alpha are 0 to 1; red, green and blue 0 to 255.

export type Hsva = { h: number; s: number; v: number; a: number }
type Rgba = { r: number; g: number; b: number; a: number }

/** The color a control starts from when it gets none. */
export const BLACK = toHex({ r: 0, g: 0, b: 0, a: 1 })
export const WHITE = toHex({ r: 255, g: 255, b: 255, a: 1 })

/** Reads #rgb, #rgba, #rrggbb and #rrggbbaa, with or without the #. Null when it is none of them. */
export function parseHex(text: string): Rgba | null {
  const t = text.trim().replace(/^#/, "").toLowerCase()
  if (!/^(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(t)) return null
  const full = t.length <= 4 ? [...t].map((c) => c + c).join("") : t
  const at = (i: number) => parseInt(full.slice(i, i + 2), 16)
  return { r: at(0), g: at(2), b: at(4), a: full.length === 8 ? at(6) / 255 : 1 }
}

function pair(n: number): string {
  return Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0")
}

/** #rrggbb, or #rrggbbaa when the color is not fully opaque. */
export function toHex({ r, g, b, a }: Rgba): string {
  return `#${pair(r)}${pair(g)}${pair(b)}${pair(a * 255) === "ff" ? "" : pair(a * 255)}`
}

export function rgbaToHsva({ r, g, b, a }: Rgba): Hsva {
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: max === 0 ? 0 : d / max, v: max / 255, a }
}

export function hsvaToRgba({ h, s, v, a }: Hsva): Rgba {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    return 255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))
  }
  return { r: channel(5), g: channel(3), b: channel(1), a }
}

/** The same color as hex text, or the fallback when the text is not a hex color. */
export function normalizeHex(text: string, fallback = BLACK): string {
  const c = parseHex(text)
  return c ? toHex(c) : fallback
}

/**
 * HSV for a hex value, keeping the hue and saturation someone had. Gray has no hue and black no saturation, so reading
 * them back from the hex would send the sliders to 0 in the middle of a drag.
 */
export function hsvaFor(hex: string, before?: Hsva): Hsva {
  const c = parseHex(hex) ?? { r: 0, g: 0, b: 0, a: 1 }
  if (before && toHex(hsvaToRgba(before)) === toHex(c)) return before
  const next = rgbaToHsva(c)
  if (before && next.s === 0) next.h = before.h
  if (before && next.v === 0) next.s = before.s
  return next
}

/** The color `t` of the way from one hex to another, mixed in sRGB as a CSS gradient does. */
export function mixHex(from: string, to: string, t: number): string {
  const a = parseHex(from) ?? { r: 0, g: 0, b: 0, a: 1 }
  const b = parseHex(to) ?? a
  const at = (x: number, y: number) => x + (y - x) * t
  return toHex({ r: at(a.r, b.r), g: at(a.g, b.g), b: at(a.b, b.b), a: at(a.a, b.a) })
}

// ---- Gradients -----------------------------------------------------------------------------

export type GradientStop = { id: string; color: string; position: number }
export type Gradient = { type: "linear" | "radial" | "conic"; angle: number; stops: GradientStop[] }

/** Stops in order along the line. Two at one place keep the order they were given. */
export const sortStops = (stops: readonly GradientStop[]): GradientStop[] => [...stops].sort((a, b) => a.position - b.position)

/** The gradient as a CSS image, for `background`. */
export function gradientToCss({ type, angle, stops }: Gradient): string {
  const list = sortStops(stops).map((s) => `${normalizeHex(s.color)} ${s.position}%`).join(", ")
  if (type === "radial") return `radial-gradient(circle, ${list})`
  return type === "conic" ? `conic-gradient(from ${angle}deg, ${list})` : `linear-gradient(${angle}deg, ${list})`
}

/** The color of the gradient line at a position, for a new stop that changes nothing until it moves. */
export function colorAt(stops: readonly GradientStop[], position: number): string {
  const sorted = sortStops(stops)
  const first = sorted[0]
  const last = sorted[sorted.length - 1]
  if (!first || !last) return BLACK
  if (position <= first.position) return normalizeHex(first.color)
  const next = sorted.findIndex((s) => s.position >= position)
  const b = sorted[next]
  const a = sorted[next - 1]
  if (!a || !b) return normalizeHex(last.color)
  return mixHex(a.color, b.color, b.position === a.position ? 0 : (position - a.position) / (b.position - a.position))
}
