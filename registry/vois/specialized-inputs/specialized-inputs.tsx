// Inputs for the field types in vois-fields. Each sets the keyboard and autofill, checks when the person leaves the field
// (never while they are still typing), rechecks as they fix an error, formats on blur and never blocks a paste.
// Errors: the component sets aria-invalid and reports the result through onCheck. Show result.error in a FieldError.
// A required check belongs to the form's submit. Run the same functions from field-formats there and on the server.
"use client"

import * as React from "react"

import { useControllable } from "@/lib/control-logic"
import {
  checkEmail, checkLicense, checkMoney, checkPercent, checkPersonName, checkPhone, checkSsn, checkUrl, checkUsZip, checkVin,
  cleanLicense, cleanSsn, cleanVin, formatSsn, maskSsn, maskTail, type FieldCheck, type NumberRules,
} from "@/lib/field-formats"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

type SpecializedInputProps = Omit<React.ComponentProps<typeof Input>, "type" | "inputMode"> & {
  /** Called on blur, and on each change while the field shows an error. */
  onCheck?: (result: FieldCheck) => void
  /** Also post the stored form (E.164, a plain decimal) under this name. The visible box posts what it shows. */
  storedName?: string
}

type CheckedInputProps = SpecializedInputProps & {
  check: (typed: string) => FieldCheck
  /** Applied as the person types or pastes, for values with one spelling such as a VIN. */
  clean?: (typed: string) => string
  type?: string
  inputMode?: React.ComponentProps<"input">["inputMode"]
}

// Set the value the way typing does, so controlled, uncontrolled and form-library fields all see the formatted text.
function writeValue(input: HTMLInputElement, next: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set
  setter?.call(input, next)
  input.dispatchEvent(new Event("input", { bubbles: true }))
}

// Clean in place before the caller's onChange reads the value, and keep the caret after the same characters.
function cleanInPlace(input: HTMLInputElement, clean: (typed: string) => string) {
  const next = clean(input.value)
  if (next === input.value) return
  const caret = input.selectionStart
  const before = caret === null ? null : clean(input.value.slice(0, caret)).length
  input.value = next
  if (before !== null) input.setSelectionRange(before, before)
}

// Keep our own handle on an element and still hand it to the caller's ref, so a form library can focus an error.
function useMergedRef<T>(ref: React.Ref<T> | undefined) {
  const own = React.useRef<T | null>(null)
  const attach = React.useCallback(
    (node: T | null) => {
      own.current = node
      if (typeof ref === "function") return ref(node)
      if (ref) ref.current = node
    },
    [ref]
  )
  return [own, attach] as const
}

// Run `reset` after the form really resets. It waits a tick, so a caller's preventDefault is honored.
function useFormReset(input: React.RefObject<HTMLInputElement | null>, reset: () => void) {
  const latest = React.useRef(reset)
  React.useEffect(() => {
    latest.current = reset
  })
  React.useEffect(() => {
    const form = input.current?.form
    if (!form) return
    const listen = (event: Event) => window.setTimeout(() => !event.defaultPrevented && latest.current())
    form.addEventListener("reset", listen)
    return () => form.removeEventListener("reset", listen)
  }, [input])
}

function CheckedInput({ check, clean, onCheck, onBlur, onChange, onKeyDown, ref, storedName, "aria-invalid": ariaInvalid, ...props }: CheckedInputProps) {
  const [invalid, setInvalid] = React.useState(false)
  const [inputRef, attach] = useMergedRef<HTMLInputElement>(ref)
  const hiddenRef = React.useRef<HTMLInputElement>(null)
  const sync = () => {
    if (hiddenRef.current && inputRef.current) hiddenRef.current.value = check(inputRef.current.value).stored
  }
  React.useEffect(sync)
  useFormReset(inputRef, () => {
    setInvalid(false)
    sync()
  })
  const run = (typed: string) => {
    const result = check(typed)
    setInvalid(Boolean(result.error))
    onCheck?.(result)
    return result
  }
  const commit = (input: HTMLInputElement) => {
    if (input.readOnly || input.disabled) return
    const result = run(input.value)
    if (!result.error && result.shown !== input.value) writeValue(input, result.shown)
  }
  const field = (
    <Input
      {...props}
      ref={attach}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        // Enter submits without a blur, so format first. This also lets "example.com" pass the browser's url check.
        if (event.key === "Enter" && !event.defaultPrevented && !event.nativeEvent.isComposing) commit(event.currentTarget)
      }}
      aria-invalid={ariaInvalid ?? (invalid || undefined)}
      onChange={(event) => {
        if (clean && !(event.nativeEvent as InputEvent).isComposing) cleanInPlace(event.currentTarget, clean)
        onChange?.(event)
        sync()
        if (invalid) run(event.currentTarget.value)
      }}
      onBlur={(event) => {
        commit(event.currentTarget)
        onBlur?.(event)
      }}
    />
  )
  if (!storedName) return field
  return (
    <>
      {field}
      <input ref={hiddenRef} type="hidden" name={storedName} form={props.form} disabled={props.disabled} />
    </>
  )
}

function EmailInput(props: SpecializedInputProps) {
  return <CheckedInput autoComplete="email" autoCapitalize="none" spellCheck={false} {...props} type="email" inputMode="email" check={checkEmail} />
}

function PhoneInput(props: SpecializedInputProps) {
  return <CheckedInput autoComplete="tel" autoCapitalize="none" spellCheck={false} {...props} type="tel" inputMode="tel" check={checkPhone} />
}

function UrlInput(props: SpecializedInputProps) {
  return <CheckedInput autoComplete="url" autoCapitalize="none" spellCheck={false} {...props} type="url" inputMode="url" check={checkUrl} />
}

function UsZipCodeInput(props: SpecializedInputProps) {
  return <CheckedInput autoComplete="postal-code" autoCapitalize="none" spellCheck={false} {...props} type="text" inputMode="numeric" check={checkUsZip} />
}

function PersonNameInput(props: SpecializedInputProps) {
  return <CheckedInput autoComplete="name" autoCapitalize="words" spellCheck={false} {...props} type="text" inputMode="text" check={checkPersonName} />
}

// No maxLength here: the browser would cut a pasted VIN that has spaces before they could be removed.
function VinInput({ onCheck, className, "aria-describedby": describedBy, ...props }: SpecializedInputProps) {
  const id = React.useId()
  const [length, setLength] = React.useState(() => cleanVin(String(props.value ?? props.defaultValue ?? "")).length)
  const [warning, setWarning] = React.useState<string>()
  const current = props.value === undefined ? length : cleanVin(String(props.value)).length
  const [inputRef, attach] = useMergedRef<HTMLInputElement>(props.ref)
  useFormReset(inputRef, () => {
    setLength(cleanVin(inputRef.current?.value ?? "").length)
    setWarning(undefined)
  })
  return (
    <div data-slot="vin-input" className="flex w-full min-w-0 flex-col gap-[var(--space-v-component-default)]">
      <CheckedInput
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        {...props}
        ref={attach}
        className={cn("tabular-nums", className)}
        aria-describedby={cn(describedBy, id)}
        type="text"
        inputMode="text"
        clean={cleanVin}
        check={checkVin}
        onInput={(event) => {
          setLength(cleanVin(event.currentTarget.value).length)
          setWarning(undefined)
          props.onInput?.(event)
        }}
        onCheck={(result) => {
          setWarning(result.warning)
          onCheck?.(result)
        }}
      />
      <p id={id} aria-live="polite" className="text-[length:var(--font-size-xsmall)] leading-[var(--line-height-xsmall)] tabular-nums text-[color:var(--text-hint)]">
        {warning ?? `${current} of 17`}
      </p>
    </div>
  )
}

type DecimalInputProps = SpecializedInputProps & NumberRules

/** The currency symbol sits outside the input. Save result.stored with the currency code, not the shown text. */
function MoneyInput({ locale, decimals, min, max, ...props }: DecimalInputProps) {
  return <CheckedInput autoComplete="off" spellCheck={false} {...props} type="text" inputMode="decimal" check={(typed) => checkMoney(typed, { locale, decimals, min, max })} />
}

/** The percent sign sits outside the input. */
function PercentInput({ locale, decimals, min, max, ...props }: DecimalInputProps) {
  return <CheckedInput autoComplete="off" spellCheck={false} {...props} type="text" inputMode="decimal" check={(typed) => checkPercent(typed, { locale, decimals, min, max })} />
}

// No onChange: the value goes through onValueChange. With react-hook-form, use Controller, not register.
type SensitiveInputProps = Omit<React.ComponentProps<"input">, "type" | "inputMode" | "value" | "defaultValue" | "onChange"> & {
  /** The stored form, without separators. */
  value?: string
  defaultValue?: string
  onValueChange?: (stored: string) => void
  onCheck?: (result: FieldCheck) => void
}

type MaskedInputProps = SensitiveInputProps & {
  check: (typed: string) => FieldCheck
  clean: (typed: string) => string
  format: (stored: string) => string
  mask: (stored: string) => string
  revealLabel: string
}

// A sensitive value is masked once the person leaves it. The visible box never carries `name`, so a form posts the real
// value from a hidden input, not the dots. Submit these forms with POST: a GET form would put the value in the URL.
function MaskedInput({ check, clean, format, mask, revealLabel, value: valueProp, defaultValue = "", onValueChange, onCheck, onFocus, onBlur, ref, name, form, disabled, readOnly, inputMode, "aria-invalid": ariaInvalid, ...props }: MaskedInputProps & { inputMode?: React.ComponentProps<"input">["inputMode"] }) {
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const [focused, setFocused] = React.useState(false)
  const [revealed, setRevealed] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)
  const [inputRef, attach] = useMergedRef<HTMLInputElement>(ref)
  const stored = clean(value)

  useFormReset(inputRef, () => {
    setValue(defaultValue)
    setRevealed(false)
    setInvalid(false)
  })

  const run = (typed: string) => {
    const result = check(typed)
    setInvalid(Boolean(result.error))
    onCheck?.(result)
  }

  return (
    <InputGroup>
      <InputGroupInput
        autoComplete="off"
        spellCheck={false}
        {...props}
        ref={attach}
        type="text"
        inputMode={inputMode}
        form={form}
        disabled={disabled}
        readOnly={readOnly}
        value={focused ? stored : revealed ? format(stored) : mask(stored)}
        aria-invalid={ariaInvalid ?? (invalid || undefined)}
        onChange={(event) => {
          cleanInPlace(event.currentTarget, clean)
          setValue(event.currentTarget.value)
          if (invalid) run(event.currentTarget.value)
        }}
        onFocus={(event) => {
          // A read-only field stays masked: only the reveal button shows it.
          if (!readOnly) setFocused(true)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          if (focused) {
            setFocused(false)
            run(stored)
          }
          onBlur?.(event)
        }}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton disabled={disabled || !stored} onClick={() => setRevealed((shown) => !shown)}>
          {revealed ? "Hide" : "Show"}
          <span className="sr-only"> {revealLabel}</span>
        </InputGroupButton>
      </InputGroupAddon>
      {name ? <input type="hidden" name={name} form={form} disabled={disabled} value={stored} /> : null}
    </InputGroup>
  )
}

function SsnInput(props: SensitiveInputProps) {
  return <MaskedInput autoCapitalize="none" {...props} inputMode="numeric" check={checkSsn} clean={cleanSsn} format={formatSsn} mask={maskSsn} revealLabel="Social Security number" />
}

/** Store the issuing state next to the number, and pass that state's length bounds. */
function DriversLicenseInput({ minLength, maxLength, ...props }: SensitiveInputProps) {
  return <MaskedInput autoCapitalize="characters" {...props} inputMode="text" check={(typed) => checkLicense(typed, { minLength, maxLength })} clean={cleanLicense} format={(stored) => stored} mask={maskTail} revealLabel="license number" />
}

export { EmailInput, PhoneInput, UrlInput, UsZipCodeInput, PersonNameInput, VinInput, MoneyInput, PercentInput, SsnInput, DriversLicenseInput }
