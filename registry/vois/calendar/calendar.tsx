"use client"

// Vois Calendar. shadcn/ui's components/ui/calendar.tsx (react-day-picker) with the same parts: Calendar and
// CalendarDayButton. It takes DayPicker's props (mode, selected, onSelect, disabled, and the rest). Drawn as the
// Figma Calendar Picker (`4646:6331`) and its Date Picker Dates set (`2719:4635`) in the Vois Figma file.
//
// From Figma:
//   Card: --bg-surface fill, 1px --border-pretty edge, --shape-subtle corners, 12 padding, 8 between the header,
//     the weekday row and the dates, --shadow-medium.
//   Header: the month and year on the left, a previous and a next chevron on the right.
//   Weekday row: two letters ("Su"), medium, one cell wide each.
//   Date cell: --shape-subtle corners, medium text.
//     Resting --text-state-resting. Hover --bg-hover fill with --text-state-active. Selected --icon-accent
//     fill with --label-on-solid-text-on-dark (white on the accent in light, dark text on a lighter step of it in dark,
//     as on the solid accent Badge; Figma has white on the mid blue in both). Disabled --text-state-disabled. In Figma a day from the next or last month looks
//     disabled but can still be chosen. Here it is --calendar-text-outside, a step darker, so it can be read
//     (DS-A11Y-004).
//
// Gaps in Figma, with the choice made here:
//   - Today has no look in Figma. It gets a 1px --border-interactive edge, so it is not told apart by color alone.
//   - Focus has no look. A 2px --border-state-focus outline is drawn inside the cell.
//   - Range start, middle and end have no look. A selected range uses the Selected look on its ends and
//     a continuous --select-soft-active band with --text-accent in the middle of each week.
//   - The month caption opens a native month picker. Pass `captionLayout="dropdown"` for separate
//     month and year menus or `captionLayout="label"` for a static caption.
//
// Sized up from Figma on purpose. Figma draws 19 by 24 cells with 10px text, which fails DS-A11Y-001 (hit area under
// 44) and is too small to read. Here every date and both nav buttons are --hit-area-min (44) square with no gap, so
// the hit areas never overlap (48 on a coarse pointer, --hit-area-coarse). The visible fill is a 36 square inside the
// hit area, text is 14/20. The
// card is 7 cells plus padding wide (332). Figma's own sizes are listed in FIGMA-TODO.md.
//
// Keyboard (react-day-picker): one tab stop on the grid (the selected day, or today, or the first day). Arrow keys
// move a day or a week, Home and End go to the start and end of the week, PageUp and PageDown change the month
// (with Shift, the year), Enter and Space choose the day.
//
// Use it to choose a date or a range on its own, or inside a Popover for a date field. A date field the person
// can type in is a DateField, not a Calendar.
import * as React from "react"
import { DayPicker, labelDayButton, type DayButton } from "react-day-picker"

import { cn } from "@/lib/utils"

function Chevron({ orientation = "left", className, ...props }: { orientation?: string; className?: string } & Omit<React.ComponentProps<"svg">, "orientation" | "className">) {
  const paths: Record<string, string> = { left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6", up: "m18 15-6-6-6 6", down: "m6 9 6 6 6-6" }
  const d = paths[orientation] ?? paths.left
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", className)} {...props}>
      <path d={d} />
    </svg>
  )
}

const monthNavButton = cn(
  "relative inline-flex size-[var(--cal-cell)] cursor-pointer items-center justify-center text-[color:var(--text-state-resting)] focus-visible:outline-hidden aria-disabled:pointer-events-none aria-disabled:text-[color:var(--text-state-disabled)]",
  "before:pointer-events-none before:absolute before:size-[calc(var(--line-height-xsmall)+2*var(--space-4))] before:rounded-[var(--shape-subtle)] before:[corner-shape:superellipse(1.32)] [&_svg]:relative",
  "not-aria-disabled:hover:before:bg-[color:var(--bg-hover)] not-aria-disabled:hover:text-[color:var(--text-state-hover)]",
  "focus-visible:before:outline-2 focus-visible:before:outline-[color:var(--border-state-focus)]",
)

// A day button shows "26", so its name has to hold "26" as its own word: react-day-picker says "May 26th". Voice
// control users say what they see (WCAG 2.5.3, label in name). Other locales keep their own wording.
const dayButtonName: typeof labelDayButton = (...args) => labelDayButton(...args).replace(/(\d+)(?:st|nd|rd|th)\b/, "$1")

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "dropdown-months",
  formatters,
  components,
  labels,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      formatters={formatters}
      labels={{ labelDayButton: dayButtonName, ...labels }}
      data-slot="calendar"
      className={cn(
        "relative w-fit [--cal-cell:var(--hit-area-min)] [@media(any-pointer:coarse)]:[--cal-cell:var(--hit-area-coarse)] rounded-[var(--shape-subtle)] [corner-shape:superellipse(1.32)] border border-[color:var(--border-pretty)] bg-[color:var(--bg-surface)] p-[var(--space-12)] shadow-[var(--shadow-medium)]",
        className,
      )}
      classNames={{
        root: "w-fit",
        months: "flex flex-col gap-[var(--space-8)]",
        month: "flex flex-col gap-[var(--space-8)]",
        nav: "absolute top-[var(--space-12)] right-[var(--space-12)] flex items-center",
        button_previous: monthNavButton,
        button_next: monthNavButton,
        month_caption: "flex h-[var(--cal-cell)] items-center",
        dropdowns: cn(
          "flex items-center gap-[var(--space-4)]",
          captionLayout === "dropdown-months" && "relative rounded-[var(--shape-subtle)] [corner-shape:superellipse(1.32)] py-[var(--space-4)] ps-[var(--space-4)] pe-[calc(var(--space-4)*2+1rem)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)] has-[:enabled:hover]:bg-[color:var(--bg-hover)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[color:var(--border-state-focus)] [&_svg]:pointer-events-none [&_svg]:absolute [&_svg]:end-[var(--space-4)]",
        ),
        dropdown_root: captionLayout === "dropdown-months" ? "inline-flex items-center" : "relative",
        dropdown: cn(
          "absolute z-10 w-full cursor-pointer opacity-0 disabled:cursor-default",
          captionLayout === "dropdown-months"
            ? "inset-x-0 top-1/2 h-[var(--cal-cell)] -translate-y-1/2"
            : "inset-0 h-full",
        ),
        caption_label: "inline-flex items-center text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-semi-bold)] text-[color:var(--text-primary)]",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "flex w-[var(--cal-cell)] items-center justify-center text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-hint)]",
        weeks: "mt-[var(--space-8)] flex flex-col",
        week: "flex",
        day: "group/day relative w-[var(--cal-cell)] p-0 text-center select-none",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className }) => <Chevron orientation={orientation} className={className} />,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({ className, day, modifiers, ...props }: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const rangeMiddle = Boolean((modifiers as Record<string, boolean>).range_middle)
  const rangeStart = Boolean(modifiers.range_start)
  const rangeEnd = Boolean(modifiers.range_end)
  const rangeEdge = rangeStart || rangeEnd
  const rangeBand = rangeMiddle || rangeStart !== rangeEnd
  const selectedSingle = modifiers.selected && !rangeMiddle

  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-day"
      aria-current={modifiers.today ? "date" : undefined}
      data-day={day.date.toLocaleDateString()}
      data-selected-single={selectedSingle && !rangeEdge ? "true" : undefined}
      data-range-edge={rangeEdge ? "true" : undefined}
      data-range-middle={rangeMiddle ? "true" : undefined}
      className={cn(
        "group/btn relative flex h-[var(--cal-cell)] w-full min-w-0 cursor-pointer items-center justify-center rounded-[var(--shape-subtle)] [corner-shape:superellipse(1.32)] bg-transparent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]",
        "disabled:pointer-events-none",
        rangeBand && "before:pointer-events-none before:absolute before:top-1/2 before:h-9 before:-translate-y-1/2 before:bg-[color:var(--select-soft-active)]",
        rangeMiddle && "before:inset-x-0",
        rangeStart && !rangeEnd && "before:start-1/2 before:end-0",
        rangeEnd && !rangeStart && "before:start-0 before:end-1/2",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "pointer-events-none relative flex h-9 w-9 items-center justify-center rounded-[var(--shape-subtle)] [corner-shape:superellipse(1.32)]",
          "text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)] text-[color:var(--text-state-resting)]",
          "transition-[background-color,color] duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-standard)]",
          !rangeMiddle && "group-hover/btn:bg-[color:var(--bg-hover)] group-hover/btn:text-[color:var(--text-state-active)]",
          "group-data-[today]/day:border group-data-[today]/day:border-[color:var(--border-interactive)]",
          "group-data-[outside]/day:text-[color:var(--calendar-text-outside)]",
          "group-data-[range-middle=true]/btn:text-[color:var(--text-accent)]",
          "group-data-[selected-single=true]/btn:bg-[color:var(--icon-accent)] group-data-[selected-single=true]/btn:text-[color:var(--label-on-solid-text-on-dark)]",
          "group-data-[range-edge=true]/btn:bg-[color:var(--icon-accent)] group-data-[range-edge=true]/btn:text-[color:var(--label-on-solid-text-on-dark)]",
          "group-disabled/btn:text-[color:var(--text-state-disabled)]",
        )}
      >
        {props.children}
      </span>
    </button>
  )
}

export { Calendar, CalendarDayButton }
