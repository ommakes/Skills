import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"

type SpecializedInputProps = Omit<ComponentProps<typeof Input>, "type" | "inputMode">

function EmailInput(props: SpecializedInputProps) {
  return <Input autoComplete="email" autoCapitalize="none" spellCheck={false} {...props} type="email" inputMode="email" />
}

function PhoneInput(props: SpecializedInputProps) {
  return <Input autoComplete="tel" autoCapitalize="none" spellCheck={false} {...props} type="tel" inputMode="tel" />
}

function UrlInput(props: SpecializedInputProps) {
  return <Input autoComplete="url" autoCapitalize="none" spellCheck={false} {...props} type="url" inputMode="url" />
}

function UsZipCodeInput(props: SpecializedInputProps) {
  return <Input autoComplete="postal-code" autoCapitalize="none" spellCheck={false} maxLength={10} {...props} type="text" inputMode="numeric" />
}

function PersonNameInput(props: SpecializedInputProps) {
  return <Input autoComplete="name" autoCapitalize="words" spellCheck={false} {...props} type="text" inputMode="text" />
}

export { EmailInput, PhoneInput, UrlInput, UsZipCodeInput, PersonNameInput }
