// The data table's cell helpers: middle truncation, the hover preview, the sort icon and the one-axis scroll locks.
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

type Sort = "ascending" | "descending" | "none"

// The Figma icons, the same paths as in vois-table.
const SORT_ICONS: Record<Sort, string> = {
  none: "M17.0306 15.9695C17.1003 16.0391 17.1556 16.1218 17.1933 16.2129C17.2311 16.3039 17.2505 16.4015 17.2505 16.5001C17.2505 16.5987 17.2311 16.6963 17.1933 16.7873C17.1556 16.8784 17.1003 16.9611 17.0306 17.0307L12.5306 21.5307C12.4609 21.6005 12.3782 21.6558 12.2871 21.6935C12.1961 21.7313 12.0985 21.7507 11.9999 21.7507C11.9014 21.7507 11.8038 21.7313 11.7127 21.6935C11.6217 21.6558 11.539 21.6005 11.4693 21.5307L6.9693 17.0307C6.82857 16.89 6.74951 16.6991 6.74951 16.5001C6.74951 16.3011 6.82857 16.1102 6.9693 15.9695C7.11003 15.8287 7.30091 15.7497 7.49993 15.7497C7.69895 15.7497 7.88982 15.8287 8.03055 15.9695L11.9999 19.9398L15.9693 15.9695C16.039 15.8997 16.1217 15.8444 16.2127 15.8067C16.3038 15.7689 16.4014 15.7495 16.4999 15.7495C16.5985 15.7495 16.6961 15.7689 16.7871 15.8067C16.8782 15.8444 16.9609 15.8997 17.0306 15.9695ZM8.03055 8.03073L11.9999 4.06041L15.9693 8.03073C16.11 8.17146 16.3009 8.25052 16.4999 8.25052C16.699 8.25052 16.8898 8.17146 17.0306 8.03073C17.1713 7.89 17.2503 7.69912 17.2503 7.5001C17.2503 7.30108 17.1713 7.11021 17.0306 6.96948L12.5306 2.46948C12.4609 2.39974 12.3782 2.34442 12.2871 2.30668C12.1961 2.26894 12.0985 2.24951 11.9999 2.24951C11.9014 2.24951 11.8038 2.26894 11.7127 2.30668C11.6217 2.34442 11.539 2.39974 11.4693 2.46948L6.9693 6.96948C6.82857 7.11021 6.74951 7.30108 6.74951 7.5001C6.74951 7.69912 6.82857 7.89 6.9693 8.03073C7.11003 8.17146 7.30091 8.25052 7.49993 8.25052C7.69895 8.25052 7.88982 8.17146 8.03055 8.03073Z",
  ascending: "M5.29289 10.2929C4.90237 10.6834 4.90237 11.3166 5.29289 11.7071C5.68342 12.0976 6.31658 12.0976 6.70711 11.7071L11 7.41421L11 19.05C11 19.5747 11.4477 20 12 20C12.5523 20 13 19.5747 13 19.05L13 7.41421L17.2929 11.7071C17.6834 12.0976 18.3166 12.0976 18.7071 11.7071C19.0976 11.3166 19.0976 10.6834 18.7071 10.2929L12.7071 4.29289C12.3166 3.90237 11.6834 3.90237 11.2929 4.29289L5.29289 10.2929Z",
  descending: "M18.7071 13.7071C19.0976 13.3166 19.0976 12.6834 18.7071 12.2929C18.3166 11.9024 17.6834 11.9024 17.2929 12.2929L13 16.5858L13 4.95C13 4.42533 12.5523 4 12 4C11.4477 4 11 4.42533 11 4.95L11 16.5858L6.70711 12.2929C6.31658 11.9024 5.68342 11.9024 5.29289 12.2929C4.90237 12.6834 4.90237 13.3166 5.29289 13.7071L11.2929 19.7071C11.6834 20.0976 12.3166 20.0976 12.7071 19.7071L18.7071 13.7071Z",
}

/** Which way a column is sorted, or that it can be. The header's aria-sort says it to a screen reader. */
export function SortIcon({ direction }: { direction: Sort }) {
  return (
    <svg data-sort-icon={direction} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" clipRule="evenodd" aria-hidden="true" className="size-4 shrink-0">
      <path d={SORT_ICONS[direction]} />
    </svg>
  )
}
