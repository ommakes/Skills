"use client"

// Vois Field. shadcn/ui's components/ui/field.tsx parts (Field, FieldLabel, FieldDescription,
// FieldError, FieldGroup, FieldSet, FieldLegend, FieldContent, FieldTitle) on Vois tokens, plus
// FieldControl, which wires the ids so the caller doesn't have to.
//
// Wiring: Field makes one id for its control (or takes `controlId`). FieldLabel gets htmlFor, so a
// click on the label focuses the control. FieldControl puts on its one child: the id,
// aria-describedby listing every FieldDescription and the FieldError that are rendered (descriptions
// first, error last), aria-invalid="true" while the field is invalid, and aria-required when the Field
// is `required`. The field is invalid when Field has `invalid` or a FieldError has something to show.
// FieldControl's values win over the child's own id and aria-invalid, so the label and the error can't
// point at nothing. Use useFieldControl() for a control that can't take the props through a child.
//
// Text, from the Figma Input Label (7614:25930) inside the Input Field (1199:2043) and Dropdown Field
// (3414:6634): the label is 14/20 medium --text-secondary; the description sits right under it (no gap),
// 14/20 regular --text-state-resting (4.5:1 or more on every field fill; --text-subtle has the same value now); the control is 8 below the label block; helper text and the error are
// 8 below the control, 12/16, --text-hint for helper text and --text-negative for the error. Required
// shows the Figma asterisk (16, --base-negative) after the label, hidden from screen readers, which get
// aria-required on the control instead. Figma has no "optional" marker, so there is none here.
//
// The error is announced with role="alert" (shadcn's choice too). FieldError renders nothing while there
// is no error, so the alert element appears with its text and screen readers read it once, at that
// moment, without the user moving focus. A polite live region would wait until the reader is idle, and
// a region inserted together with its text is often not read at all. The error id is also in the
// control's aria-describedby, so it is read again whenever the control gets focus. Validate on blur or
// submit, not on each keystroke, or the alert repeats while the user types.
//
// Error shake (DS-ANIMATION-010): `errorMotionEvent` is a number the caller bumps for a rejected submit. Each change shakes
// the control once, or the InputGroup around it. It is off for reduced motion, a disabled or read-only control and a missing
// shake token, and typing cancels it. See the prop's comment for when to bump it.
//
// It serves vois-components JOB-ACCEPT-TEXT and every form job: one label, helper and error per control.
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Label as LabelPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

type FieldContextValue = {
  controlId: string
  invalid: boolean
  required: boolean
  describedBy: string | undefined
  register: (kind: "description" | "error", id: string) => () => void
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn("flex min-w-0 flex-col gap-[var(--space-v-component-default)] border-0 p-0 m-0", className)}
      {...props}
    />
  )
}

const fieldLegendVariants = cva("mb-[var(--space-v-between-text)] text-[color:var(--text-primary)]", {
  variants: {
    variant: {
      legend: "text-[length:var(--font-size-small)] leading-[var(--line-height-small)] [font-weight:var(--font-weight-semi-bold)]",
      label: "text-[color:var(--text-secondary)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)]",
    },
  },
  defaultVariants: { variant: "legend" },
})

function FieldLegend({ className, variant = "legend", ...props }: React.ComponentProps<"legend"> & VariantProps<typeof fieldLegendVariants>) {
  return <legend data-slot="field-legend" data-variant={variant} className={cn(fieldLegendVariants({ variant }), className)} {...props} />
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn("@container/field-group flex w-full flex-col gap-[var(--space-v-between-inputs)]", className)}
      {...props}
    />
  )
}

const fieldVariants = cva("group/field flex w-full", {
  variants: {
    orientation: {
      // Label block, then 8, then the control, then 8, then helper text or the error (Figma Input Field).
      vertical: "flex-col gap-[var(--space-8)]",
      // A checkbox or switch beside its label: control first or last, label and description in FieldContent.
      horizontal: "flex-row items-start gap-[var(--space-h-horizontal-relaxed)]",
      // Stacked in a narrow FieldGroup, side by side once the group is wide (a container query).
      responsive: "flex-col gap-[var(--space-8)] @md/field-group:flex-row @md/field-group:items-start @md/field-group:gap-[var(--space-h-horizontal-relaxed)]",
    },
  },
  defaultVariants: { orientation: "vertical" },
})

type FieldProps = React.ComponentProps<"div"> &
  VariantProps<typeof fieldVariants> & {
    /** The id the control gets. Defaults to a generated one. Put the id here, not on the control. */
    controlId?: string
    /** Marks the control invalid even when no FieldError is rendered. */
    invalid?: boolean
    /**
     * Shakes the control once each time this number changes (DS-ANIMATION-010). Bump it for a rejected submit or a server
     * rejection of this field, and only the first invalid field, which should also take focus. It runs the same for a
     * pointer or a keyboard submit. Never bump it while the user types, on blur, on first render or for a network failure:
     * Field cannot tell, so nothing else stops a shake there. The field must be invalid in the render the number changes,
     * through `invalid` or a FieldError that shows in the same render. Reduced motion, a disabled or read-only control and
     * a missing --motion-duration-shake or --motion-distance-shake token all mean no shake.
     */
    errorMotionEvent?: number
    /** Shows the required asterisk and sets aria-required on the control. */
    required?: boolean
  }

function Field({ className, orientation = "vertical", controlId, invalid = false, required = false, errorMotionEvent, ref, ...props }: FieldProps) {
  const root = React.useRef<HTMLDivElement | null>(null)
  const previousEvent = React.useRef(errorMotionEvent)
  const pending = React.useRef(false)
  // Field keeps its own ref to the root, and still hands the element to a ref the caller passes.
  const setRoot = React.useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = el
    },
    [ref]
  )
  const generated = React.useId()
  const id = controlId ?? generated
  const [parts, setParts] = React.useState<{ descriptions: string[]; error: string | null }>({ descriptions: [], error: null })

  const register = React.useCallback((kind: "description" | "error", partId: string) => {
    setParts((p) =>
      kind === "error" ? { ...p, error: partId } : p.descriptions.includes(partId) ? p : { ...p, descriptions: [...p.descriptions, partId] }
    )
    return () =>
      setParts((p) =>
        kind === "error" ? (p.error === partId ? { ...p, error: null } : p) : { ...p, descriptions: p.descriptions.filter((d) => d !== partId) }
      )
  }, [])

  const isInvalid = invalid || parts.error !== null
  // The error shake (DS-ANIMATION-010). The caller bumps errorMotionEvent for a rejected submit. A FieldError shows one
  // render later than the bump, because it registers from a layout effect, so a bump that finds the field still valid
  // stays pending for the render that follows in the same task, and no longer. Typing or a later change to invalid
  // therefore never shakes.
  useIsoLayoutEffect(() => {
    if (previousEvent.current !== errorMotionEvent) {
      previousEvent.current = errorMotionEvent
      pending.current = errorMotionEvent != null
      if (pending.current) queueMicrotask(() => { pending.current = false })
    }
    if (!pending.current || !isInvalid || !root.current) return
    pending.current = false
    if (typeof window.matchMedia !== "function") return
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (preference.matches) return
    const control = document.getElementById(id)
    if (!control || !root.current.contains(control) || control.matches(":disabled, [readonly], [aria-disabled=true], [aria-readonly=true]")) return
    // The element that owns the visible border moves, not the label or the message.
    const target = control.closest<HTMLElement>("[data-slot=input-group]") ?? control
    if (!root.current.contains(target) || typeof target.animate !== "function") return
    const styles = getComputedStyle(target)
    const duration = styles.getPropertyValue("--motion-duration-shake").trim()
    const ms = duration.endsWith("ms") ? parseFloat(duration) : duration.endsWith("s") ? parseFloat(duration) * 1000 : 0
    const distance = parseFloat(styles.getPropertyValue("--motion-distance-shake"))
    const ease = styles.getPropertyValue("--motion-ease-emphasized").trim() || "ease-out"
    if (!Number.isFinite(ms) || ms <= 0 || !Number.isFinite(distance) || distance <= 0) return
    // The keyframes of DS-ANIMATION-010: out, back past the start, a short swing out, rest. The easing applies to each leg.
    const swing = (offset: number, factor: number) => ({ offset, translate: `${factor * distance}px 0`, easing: ease })
    const animation = target.animate([swing(0, 0), swing(0.2857, 1), swing(0.5714, -1), swing(0.7857, 2 / 3), { offset: 1, translate: "0px 0" }], { duration: ms })
    const cancel = () => animation.cancel()
    preference.addEventListener("change", cancel)
    control.addEventListener("input", cancel)
    return () => {
      cancel()
      preference.removeEventListener("change", cancel)
      control.removeEventListener("input", cancel)
    }
  }, [errorMotionEvent, isInvalid, id])
  const ids = [...parts.descriptions, ...(parts.error ? [parts.error] : [])]
  const value = React.useMemo<FieldContextValue>(
    () => ({ controlId: id, invalid: isInvalid, required, describedBy: ids.length ? ids.join(" ") : undefined, register }),
    // ids is derived from parts; join keeps the memo stable while the list is unchanged.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [id, isInvalid, required, ids.join(" "), register]
  )

  return (
    <FieldContext.Provider value={value}>
      <div
        ref={setRoot}
        role="group"
        data-slot="field"
        data-orientation={orientation}
        data-invalid={isInvalid ? "true" : undefined}
        className={cn(fieldVariants({ orientation }), className)}
        {...props}
      />
    </FieldContext.Provider>
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-content" className={cn("flex min-w-0 flex-1 flex-col", className)} {...props} />
}

function Asterisk(props: React.ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" {...props}>
      <path d="M12 6v12M6.8 9l10.4 6M17.2 9 6.8 15" />
    </svg>
  )
}

const labelText =
  "text-[color:var(--text-secondary)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-medium)]"

type FieldLabelProps = React.ComponentProps<typeof LabelPrimitive.Root> & {
  /** Show the required marker for a standalone label. Inside a Field, set required on the Field. */
  required?: boolean
  description?: React.ReactNode
  tooltip?: { label: string; content: React.ReactNode }
  trailing?: React.ReactNode
}

function FieldLabel({ className, children, htmlFor, required = false, description, tooltip, trailing, ...props }: FieldLabelProps) {
  const ctx = React.useContext(FieldContext)
  const label = (
    <LabelPrimitive.Root
      data-slot="field-label"
      htmlFor={htmlFor ?? ctx?.controlId}
      className={cn("inline-flex w-fit items-center select-none", labelText, className)}
      {...props}
    >
      {children}
      {(ctx?.required ?? required) ? <Asterisk data-slot="field-required" className="size-[var(--size-16)] shrink-0 text-[color:var(--base-negative)]" /> : null}
    </LabelPrimitive.Root>
  )

  if (description == null && !tooltip && trailing == null) return label

  return (
    <div data-slot="field-label-block" className="min-w-0">
      <div className="flex items-start justify-between gap-[var(--space-4)]">
        <div className="flex min-w-0 items-start gap-[var(--space-4)]">
          {label}
          {tooltip && (
            <Tooltip>
              <TooltipTrigger
                type="button"
                aria-label={tooltip.label}
                className="relative inline-flex size-[var(--size-20)] shrink-0 before:absolute before:inset-[-2px] items-center justify-center rounded-[var(--shape-subtle)] text-[color:var(--icon-state-resting)] hover:text-[color:var(--icon-primary)] focus-visible:outline-2 focus-visible:outline-[color:var(--border-state-focus)]"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-[var(--size-16)]">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5m0-8h.01" />
                </svg>
              </TooltipTrigger>
              <TooltipContent>{tooltip.content}</TooltipContent>
            </Tooltip>
          )}
        </div>
        {trailing != null && <div data-slot="field-label-trailing" className="shrink-0">{trailing}</div>}
      </div>
      {description != null && <FieldDescription className="mt-0">{description}</FieldDescription>}
    </div>
  )
}

// A label-styled title for content that is not one labelable control (a group of choices).
function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="field-title" className={cn("flex w-fit items-center", labelText, className)} {...props} />
}

function usePartId(kind: "description" | "error", active: boolean, explicitId: string | undefined) {
  const ctx = React.useContext(FieldContext)
  const generated = React.useId()
  const id = explicitId ?? generated
  const register = ctx?.register
  useIsoLayoutEffect(() => {
    if (!register || !active) return
    return register(kind, id)
  }, [register, kind, id, active])
  return id
}

const fieldDescriptionVariants = cva("text-pretty", {
  variants: {
    variant: {
      // The Figma Description, right under the label: the Field's 8 gap is taken back when it follows one.
      description:
        "text-[color:var(--text-state-resting)] text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] [font-weight:var(--font-weight-regular)] [[data-slot=field-label]+&]:-mt-[var(--space-8)]",
      // The Figma Helper Text, under the control.
      helper: "text-[color:var(--text-hint)] text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-regular)]",
    },
  },
  defaultVariants: { variant: "description" },
})

function FieldDescription({ className, variant = "description", id, ...props }: React.ComponentProps<"p"> & VariantProps<typeof fieldDescriptionVariants>) {
  const partId = usePartId("description", true, id)
  return <p id={partId} data-slot="field-description" data-variant={variant} className={cn(fieldDescriptionVariants({ variant }), className)} {...props} />
}

type FieldErrorProps = React.ComponentProps<"div"> & {
  /** Messages in the shape most form libraries give (react-hook-form, TanStack Form, Zod issues). */
  errors?: Array<{ message?: string } | undefined>
}

function FieldError({ className, children, errors, id, ...props }: FieldErrorProps) {
  let content: React.ReactNode = children
  if (!content && errors?.length) {
    const messages = [...new Set(errors.map((e) => e?.message).filter((m): m is string => !!m))]
    if (messages.length === 1) content = messages[0]
    else if (messages.length > 1)
      content = (
        <ul className="ml-[var(--space-16)] flex list-disc flex-col gap-[var(--space-4)]">
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )
  }
  const has = content !== null && content !== undefined && content !== false && content !== ""
  const partId = usePartId("error", has, id)
  if (!has) return null
  return (
    <div
      id={partId}
      role="alert"
      data-slot="field-error"
      className={cn(
        "text-[color:var(--text-negative)] text-[length:var(--font-size-tiny)] leading-[var(--line-height-tiny)] [font-weight:var(--font-weight-regular)]",
        className
      )}
      {...props}
    >
      {content}
    </div>
  )
}

/** The props FieldControl puts on its child, for a control that can't be its direct child. */
function useFieldControl(own?: { "aria-describedby"?: string }) {
  const ctx = React.useContext(FieldContext)
  if (!ctx) return {}
  const describedBy = [own?.["aria-describedby"], ctx.describedBy].filter(Boolean).join(" ") || undefined
  return {
    id: ctx.controlId,
    "aria-describedby": describedBy,
    ...(ctx.invalid ? { "aria-invalid": true as const } : {}),
    ...(ctx.required ? { "aria-required": true as const } : {}),
  }
}

function FieldControl({ children }: { children: React.ReactElement<Record<string, unknown>> }) {
  // toArray unwraps a child that a server page sends as a lazy node, which Children.only rejects.
  const only = React.Children.toArray(children)
  const child = React.Children.only(only.length === 1 ? only[0] : children) as typeof children
  const wired = useFieldControl({ "aria-describedby": child.props["aria-describedby"] as string | undefined })
  return React.cloneElement(child, wired)
}

export {
  Field,
  FieldContent,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
  useFieldControl,
  fieldVariants,
}
