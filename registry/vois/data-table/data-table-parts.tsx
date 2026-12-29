// The data table's cell helpers: middle truncation, the hover preview and the one-axis scroll locks.
"use client"

import * as React from "react"
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card"

const useLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

// Every truncated string shares one observer and one canvas. A table has hundreds of them, so each batch reads
// all the sizes first and writes all the text after. Reading and writing in turn lays the page out again each time.
type Fit = (room: number) => () => void
const fitters = new Map<Element, Fit>()
let watcher: ResizeObserver | undefined
let pen: CanvasRenderingContext2D | undefined

function watch(element: Element, fit: Fit) {
  if (!watcher) {
    watcher = new ResizeObserver(entries => {
      const writes = entries.map(entry => fitters.get(entry.target)?.(entry.contentRect.width))
      writes.forEach(write => write?.())
    })
    // A web font that arrives late changes every width. Observing again reports each box afresh.
    document.fonts.addEventListener("loadingdone", () => fitters.forEach((_, box) => {
      watcher!.unobserve(box)
      watcher!.observe(box)
    }))
  }
  fitters.set(element, fit)
  // The first report comes after layout and before paint, so the cut text is what first appears.
  watcher.observe(element)
  return () => {
    fitters.delete(element)
    watcher!.unobserve(element)
  }
}

/** Keeps the start and the end of a string and cuts the middle. Screen readers get the whole string. */
export function MiddleTruncate({ text }: { text: string }) {
  const box = React.useRef<HTMLSpanElement>(null)
  const visible = React.useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const element = box.current!
    let graphemes: string[] | undefined
    const cut = (keep: number) =>
      graphemes!.slice(0, Math.ceil(keep / 2)).join("") + "…" + graphemes!.slice(graphemes!.length - Math.floor(keep / 2)).join("")
    // Changes the text node React made, so React can still update it.
    const show = (value: string) => () => {
      visible.current!.firstChild!.nodeValue = value
      if (value === text) element.removeAttribute("title")
      else element.title = text
    }
    return watch(element, room => {
      const style = getComputedStyle(element)
      const context = (pen ??= document.createElement("canvas").getContext("2d")!)
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      context.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing
      const fits = (value: string) => context.measureText(value).width <= room + 0.5
      if (!room || fits(text)) return show(text)
      // Split only the strings that need cutting.
      graphemes ??= typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter().segment(text), part => part.segment)
        : Array.from(text)
      let low = 0
      let high = graphemes.length - 1
      while (low < high) {
        const middle = Math.ceil((low + high) / 2)
        if (fits(cut(middle))) low = middle
        else high = middle - 1
      }
      return show(cut(low))
    })
  }, [text])

  return (
    <span ref={box} data-slot="middle-truncate"
      className="relative block min-w-0 overflow-hidden whitespace-nowrap">
      <span className="sr-only">{text}</span>
      {/* The full string, unseen, keeps the box as wide as the text wants, so it can grow back. */}
      <span aria-hidden className="invisible">{text}</span>
      <span ref={visible} aria-hidden data-slot="middle-truncate-text" className="absolute inset-0">{text}</span>
    </span>
  )
}

/**
 * One swipe, one axis (DS-TABLE-014). Phones let a slanted swipe move both, so the browser pans up and down only
 * (`touch-action: pan-y`) and a sideways swipe is moved here, with its own glide.
 */
export function useTouchLock(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    let startX = 0, startY = 0, startLeft = 0, lastX = 0, lastTime = 0, speed = 0, frame = 0, caught = false
    let axis: "" | "x" | "y" = ""
    // A zoomed page must still pan both ways, so the lock steps aside.
    const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01
    const arm = () => { element.style.touchAction = zoomed() ? "" : "pan-y pinch-zoom" }
    const stop = () => { cancelAnimationFrame(frame); frame = 0 }
    function start(event: TouchEvent) {
      // A tap that catches a gliding table only stops it.
      caught = frame !== 0
      stop()
      const touch = event.touches[0]!
      axis = event.touches.length > 1 || zoomed() ? "y" : ""
      startX = lastX = touch.clientX
      startY = touch.clientY
      startLeft = element!.scrollLeft
      lastTime = event.timeStamp
      speed = 0
    }
    function move(event: TouchEvent) {
      if (event.touches.length > 1) axis = "y"
      const touch = event.touches[0]!
      const x = touch.clientX - startX
      const y = touch.clientY - startY
      if (!axis) {
        if (Math.max(Math.abs(x), Math.abs(y)) < 6) return
        axis = event.cancelable && Math.abs(x) > Math.abs(y) && element!.scrollWidth > element!.clientWidth ? "x" : "y"
      }
      if (axis !== "x") return
      if (event.cancelable) event.preventDefault()
      element!.scrollLeft = startLeft - x
      const time = event.timeStamp - lastTime
      if (time > 0) speed = (lastX - touch.clientX) / time
      lastX = touch.clientX
      lastTime = event.timeStamp
    }
    function end(event: TouchEvent) {
      if (caught && !axis && event.cancelable) event.preventDefault()
      if (axis !== "x" || event.timeStamp - lastTime > 80) return
      let position = element!.scrollLeft
      let before = performance.now()
      const glide = (now: number) => {
        const time = Math.max(0, now - before)
        before = now
        position += speed * time
        element!.scrollLeft = position
        speed *= Math.pow(0.995, time)
        const room = element!.scrollWidth - element!.clientWidth
        frame = Math.abs(speed) > 0.05 && position > 0 && position < room ? requestAnimationFrame(glide) : 0
      }
      frame = requestAnimationFrame(glide)
    }
    arm()
    window.visualViewport?.addEventListener("resize", arm)
    element.addEventListener("touchstart", start, { passive: true })
    element.addEventListener("touchmove", move, { passive: false })
    element.addEventListener("touchend", end, { passive: false })
    return () => {
      stop()
      element.style.touchAction = ""
      window.visualViewport?.removeEventListener("resize", arm)
      element.removeEventListener("touchstart", start)
      element.removeEventListener("touchmove", move)
      element.removeEventListener("touchend", end)
    }
  }, [ref, enabled])
}

/** One wheel gesture, one axis (DS-TABLE-014). */
export function useAxisLock(ref: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  React.useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented) return
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element!.clientHeight : 1
      let x = event.deltaX * unit
      let y = event.deltaY * unit
      if (event.shiftKey && !x) [x, y] = [y, 0]
      if (Math.abs(x) > Math.abs(y)) {
        if (element!.scrollWidth <= element!.clientWidth) return
        event.preventDefault()
        element!.scrollLeft += x
        return
      }
      const room = element!.scrollHeight - element!.clientHeight
      const canMove = y < 0 ? element!.scrollTop > 0 : element!.scrollTop < room - 1
      // At the top or bottom the page takes over, so the table never traps the wheel.
      if (canMove) element!.scrollTop += y
      else if (!x) return
      else window.scrollBy(0, y)
      event.preventDefault()
    }
    element.addEventListener("wheel", wheel, { passive: false })
    return () => element.removeEventListener("wheel", wheel)
  }, [ref, enabled])
}

/** A cell's hover card. It gets out of the way once the cell is pressed or the row's record is open. */
export function CellPreview({ card, blocked, children }: { card: React.ReactNode, blocked: boolean, children: React.ReactElement }) {
  const [open, setOpen] = React.useState(false)
  const pressed = React.useRef(false)
  React.useEffect(() => { if (blocked) setOpen(false) }, [blocked])
  return (
    <HoverCard open={open && !blocked} onOpenChange={next => setOpen(next && !pressed.current && !blocked)}>
      <HoverCardTrigger asChild
        onClick={() => { pressed.current = true; setOpen(false) }}
        // Only keyboard focus opens it, not focus handed back after a click.
        onFocus={event => { if (!event.currentTarget.matches(":focus-visible")) event.preventDefault() }}
        onPointerEnter={() => { pressed.current = false }}
        // The record panel takes focus while the row is open, and that must not clear the press.
        onBlur={() => { if (!blocked) pressed.current = false }}>
        {children}
      </HoverCardTrigger>
      {/* Keys and clicks in the card stay in the card. */}
      <HoverCardContent align="start" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>{card}</HoverCardContent>
    </HoverCard>
  )
}
