"use client"

// Vois Combobox. Search a list of options and choose one value, or several with `multiple`. It is built from the
// registry's own Popover and Command (cmdk), so it adds no library: a trigger that looks like the Vois Select opens a
// Popover with a Command search field and list inside, the pattern shadcn/ui's combobox recipe uses.
//
//   <Combobox
//     options={[{ value: "fr", label: "France", group: "Europe" }, ...]}
//     defaultValue="fr"                 // or value + onValueChange. string | null, or string[] with `multiple`
//     placeholder="Choose a country"     // the trigger with nothing chosen
//     searchLabel="Search countries"     // the search field's name (vois-tokens DS-A11Y-030), also its placeholder
//     name="country"                     // the form field it submits
//   />
//
// The trigger is a button with role="combobox" whose popup is a dialog (the ARIA combobox-with-dialog pattern), named by
// searchLabel. The list is named by listLabel ("Options"). The search field points at the active option with
// aria-activedescendant, so a screen reader reads each option as the arrow keys move. In multiple mode each option says
// whether it is chosen with aria-checked. Its name comes from the visible label: put it in a Vois Field
// (FieldControl wires id, aria-describedby and aria-invalid to it) or pass aria-labelledby. It has the Vois Input
// heights (`size`: default 36, native 48, compact 32, vois-tokens DS-COMPONENT-007) and the --input-* states.
//
// Opening it (a click, Enter, Space, or Down or Up Arrow) moves focus to the search field. Typing filters by label,
// ignoring case and accents. The arrow keys, Home and End move through the matches, skipping disabled ones, and Enter
// chooses. In single mode choosing closes the list, and focus returns to the trigger. Tab closes it too, with focus on the trigger. In multiple mode choosing toggles
// the option, keeps the list open and clears the search. Escape, a press outside or focus leaving closes it without a
// change. The trigger shows the chosen label, or the chosen labels joined with commas and cut to one line.
//
// For forms it renders a visually hidden native <select>, as Radix Select does, so the form submits the value (one
// entry per value in multiple mode), `required` blocks an empty submission, a disabled Combobox submits nothing, and a
// form reset brings back `defaultValue`.
//
// Not built yet (the behavior card tags these): chips with their own remove buttons, a clear button, a text field
// that types in place on the trigger, a create option, select-all, and loading results from a server.
//
// Serves vois-components JOB-CHOOSE-FROM-LIST for a long list, or one people search. For a short list use Select.
import * as React from "react"

import { cn } from "@/lib/utils"
import { fieldClasses } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

export type ComboboxOption = {
  /** Unique, not empty, and with no spaces at either end: cmdk trims item values, so such a value can't be found. */
  value: string
  label: string
  /** Options with the same group are listed under it, in the order the groups first appear. */
  group?: string
  disabled?: boolean
  /** More words that should find this option, such as an abbreviation. */
  keywords?: string[]
}

type Shared = {
  options: ComboboxOption[]
  placeholder?: string
  /** The search field's accessible name and placeholder. */
  searchLabel?: string
  /** Shown when nothing matches the search. */
  emptyText?: string
  /** The list's accessible name. cmdk would call it "Suggestions", which is wrong for a list of options. */
  listLabel?: string
  name?: string
  form?: string
  required?: boolean
  disabled?: boolean
  size?: "default" | "native" | "compact"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
  /** Classes for the popup, for example a width other than the trigger's. */
  contentClassName?: string
}
type Single = { multiple?: false; value?: string | null; defaultValue?: string | null; onValueChange?: (value: string | null) => void }
type Multiple = { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
type TriggerProps = Omit<React.ComponentProps<"button">, "value" | "defaultValue" | "onChange" | "children" | "type" | "form" | "name">

export type ComboboxProps = Shared & (Single | Multiple) & TriggerProps

function ChevronDown(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d="m6 9 6 6 6-6" /></svg>
}
function Check(props: React.ComponentProps<"svg">) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d="M20 6 9 17l-5-5" /></svg>
}

/** Lower case, accents removed, so "Zürich" matches "zur" (BHV-COMBOBOX-005). */
export function foldForSearch(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase()
}

const SIZE = {
  default: "h-[var(--size-field-web)]",
  native: "h-[var(--size-field-native)]",
  compact: "h-[var(--size-field-compact)]",
} as const

function toList(value: string | string[] | null | undefined): string[] {
  if (Array.isArray(value)) return value
  return value == null ? [] : [value]
}

// The chosen option starts highlighted and scrolled into view (single mode). cmdk's own `defaultValue` would highlight
// it but never tell the search field (aria-activedescendant), so a screen reader would hear no option until an arrow key.
// cmdk sets that attribute only when the highlight changes. So the list starts on cmdk's default, its first option, and
// once it is in the page this moves the highlight to the chosen option the way a pointer over it does.
function AnnounceChosen({ value }: { value: string | undefined }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useEffect(() => {
    if (value === undefined) return
    const root = ref.current?.closest("[cmdk-root]")
    const item = Array.from(root?.querySelectorAll<HTMLElement>("[data-option-value]") ?? []).find(
      (el) => el.dataset.optionValue === value
    )
    if (!item) return
    item.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }))
    item.scrollIntoView({ block: "nearest" })
  }, [value])
  return <span ref={ref} hidden />
}

function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = "Choose an option",
    searchLabel = "Search",
    emptyText = "No results",
    listLabel = "Options",
    name,
    form,
    required = false,
    disabled = false,
    size = "default",
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    className,
    contentClassName,
    multiple = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    onKeyDown,
    ref: externalRef,
    ...trigger
  } = props

  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const setTriggerRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node
      if (typeof externalRef === "function") return externalRef(node)
      if (externalRef) externalRef.current = node
    },
    [externalRef]
  )

  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const [valueState, setValueState] = React.useState<string[]>(() => toList(defaultValue))
  const chosen = valueProp !== undefined ? toList(valueProp) : valueState
  const commit = (next: string[]) => {
    if (valueProp === undefined) setValueState(next)
    if (multiple) (onValueChange as Multiple["onValueChange"])?.(next)
    else (onValueChange as Single["onValueChange"])?.(next[0] ?? null)
  }

  const [search, setSearch] = React.useState("")
  React.useEffect(() => {
    if (!open) setSearch("")
  }, [open])

  const byValue = React.useMemo(() => new Map(options.map((o) => [o.value, o])), [options])
  const groups = React.useMemo(() => {
    const out: { name: string | undefined; options: ComboboxOption[] }[] = []
    for (const option of options) {
      const group = out.find((g) => g.name === option.group)
      if (group) group.options.push(option)
      else out.push({ name: option.group, options: [option] })
    }
    return out
  }, [options])

  const labels = chosen.map((v) => byValue.get(v)?.label).filter((l): l is string => Boolean(l))

  // A form reset puts the starting value back, the way a native select does. The browser has already reset the hidden
  // select to no option, so React must render again to set it: a fresh array does that even when the value is the same,
  // and a controlled Combobox is asked to change, as Radix Select does.
  const selectRef = React.useRef<HTMLSelectElement>(null)
  const defaultRef = React.useRef(toList(defaultValue))
  const latest = React.useRef({ controlled: valueProp !== undefined, commit: (_: string[]) => {} })
  latest.current = { controlled: valueProp !== undefined, commit }
  const [, rerender] = React.useReducer((n: number) => n + 1, 0)
  React.useEffect(() => {
    const owner = selectRef.current?.form
    if (!owner) return
    const reset = () => {
      if (latest.current.controlled) {
        latest.current.commit([...defaultRef.current])
        rerender()
      } else setValueState([...defaultRef.current])
    }
    owner.addEventListener("reset", reset)
    return () => owner.removeEventListener("reset", reset)
  }, [form, multiple])

  const choose = (value: string) => {
    if (multiple) {
      commit(chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value])
      setSearch("")
    } else {
      commit([value])
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          ref={setTriggerRef}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-required={required || undefined}
          disabled={disabled}
          data-slot="combobox-trigger"
          data-size={size}
          data-placeholder={labels.length === 0 ? "" : undefined}
          className={cn(
            ...fieldClasses,
            SIZE[size],
            "flex items-center justify-between gap-[var(--space-padding-x-small)] whitespace-nowrap text-left",
            "not-data-[placeholder]:bg-[color:var(--input-active)]",
            "data-[placeholder]:not-disabled:text-[color:var(--text-state-instruction)]",
            "data-[state=open]:outline-[length:var(--focus-ring-width)] data-[state=open]:outline-offset-[var(--focus-ring-offset)] data-[state=open]:outline-[color:var(--border-state-focus)] data-[state=open]:not-aria-invalid:border-[color:var(--border-state-active)] data-[state=open]:not-aria-invalid:bg-[color:var(--input-focus)]",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "[&:disabled_[data-slot=combobox-icon]]:text-[color:var(--icon-state-disabled)]",
            className
          )}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (event.defaultPrevented || disabled) return
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault()
              setOpen(true)
            }
          }}
          {...trigger}
        >
          <span data-slot="combobox-value" className="min-w-0 truncate">
            {labels.length ? labels.join(", ") : placeholder}
          </span>
          <ChevronDown data-slot="combobox-icon" className="size-[var(--size-20)] text-[color:var(--icon-secondary)]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        arrow={false}
        align="start"
        sideOffset={4}
        data-slot="combobox-content"
        aria-label={searchLabel}
        className={cn(
          "w-[var(--radix-popover-trigger-width)] min-w-[min(16rem,var(--radix-popover-content-available-width))] p-0",
          contentClassName
        )}
      >
        <Command
          label={searchLabel}
          // The popup sits at the end of the page, so Tab would leave the form. Close it instead: focus returns to the
          // trigger, and the next Tab moves on in the page's order.
          onKeyDown={(event) => {
            if (event.key === "Tab") {
              event.preventDefault()
              setOpen(false)
            }
          }}
          filter={(value, query, keywords) => {
            const option = byValue.get(value)
            const haystack = foldForSearch([option?.label ?? value, ...(keywords ?? [])].join(" "))
            return haystack.includes(foldForSearch(query.trim())) ? 1 : 0
          }}
        >
          <CommandInput placeholder={searchLabel} value={search} onValueChange={setSearch} />
          <CommandList label={listLabel}>
            <CommandEmpty>{emptyText}</CommandEmpty>
            {groups.map((group, index) => (
              <CommandGroup key={group.name ?? `__${index}`} heading={group.name}>
                {group.options.map((option) => {
                  const isChosen = chosen.includes(option.value)
                  return (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      keywords={option.keywords}
                      disabled={option.disabled}
                      onSelect={() => choose(option.value)}
                      aria-checked={multiple ? isChosen : undefined}
                      data-chosen={isChosen || undefined}
                      data-option-value={option.value}
                      className="data-[chosen]:text-[color:var(--text-accent)]"
                    >
                      <span className="min-w-0 flex-1 truncate">{option.label}</span>
                      {!multiple && isChosen ? <span className="sr-only">, chosen</span> : null}
                      <Check className={cn("size-[var(--size-20)]", isChosen ? "opacity-100" : "opacity-0")} />
                    </CommandItem>
                  )
                })}
              </CommandGroup>
            ))}
          </CommandList>
          {multiple ? null : <AnnounceChosen value={chosen[0]} />}
        </Command>
      </PopoverContent>
      {/* The form field. Visually hidden but in the page, so the browser can check `required` and point at it. */}
      <select
        ref={selectRef}
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        form={form}
        required={required}
        disabled={disabled}
        multiple={multiple}
        value={multiple ? chosen : (chosen[0] ?? "")}
        onChange={() => {}}
        onFocus={() => {
          // A failed `required` check focuses this select. Send focus to the trigger the person can use.
          triggerRef.current?.focus()
        }}
        data-slot="combobox-native"
        className="pointer-events-none absolute m-0 h-px w-px overflow-hidden opacity-0"
      >
        {!multiple && <option value="" />}
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Popover>
  )
}

export { Combobox }
