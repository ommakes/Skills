// Checks and formats for the specialized inputs, from vois-fields/data/field-types.json. Pure functions with no React,
// so a form can run the same check on submit and on the server. A format check is not proof that a value exists.
export type FieldCheck = {
  /** The one form to save. "" when the field is empty or the value is not valid. */
  stored: string
  /** What the box should show after the person leaves it. */
  shown: string
  /** Set when the value cannot be accepted. */
  error?: string
  /** Set when the value is accepted but worth a second look. */
  warning?: string
}

const empty: FieldCheck = { stored: "", shown: "" }
const ok = (stored: string, shown = stored): FieldCheck => ({ stored, shown })
const bad = (typed: string, error: string): FieldCheck => ({ stored: "", shown: typed, error })

export function checkEmail(typed: string): FieldCheck {
  const value = typed.trim()
  if (!value) return empty
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value) ? ok(value) : bad(typed, "Enter an email address like name@example.com.")
}

/** US and Canada numbers by default. A leading + takes any country code. */
export function checkPhone(typed: string): FieldCheck {
  const value = typed.trim()
  if (!value) return empty
  const error = "Enter a phone number with its area code."
  if (!/^\+?[\d\s().-]+$/.test(value)) return bad(typed, error)
  const international = value.startsWith("+")
  // "+44 (0)20 …" writes the home-country trunk 0 in brackets. It is not part of the international number.
  const digits = (international ? value.replace(/\(0\)/, "") : value).replace(/\D/g, "")
  const national = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : !international ? digits : ""
  if (national.length === 10) return ok(`+1${national}`, `(${national.slice(0, 3)}) ${national.slice(3, 6)}-${national.slice(6)}`)
  if (international && !digits.startsWith("1") && !digits.startsWith("0") && digits.length >= 8 && digits.length <= 15) return ok(`+${digits}`, value)
  return bad(typed, error)
}

export function checkUrl(typed: string): FieldCheck {
  const value = typed.trim()
  if (!value) return empty
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`
  const error = "Enter a web address like example.com."
  if (/\s/.test(value)) return bad(typed, error)
  try {
    const { hostname, username, password } = new URL(withScheme)
    // "me@example.com" and "mailto:…" would otherwise parse as a web address with a user name.
    if (username || password) return bad(typed, error)
    return hostname === "localhost" || /[^.]\.[^.]/.test(hostname) ? ok(withScheme) : bad(typed, error)
  } catch {
    return bad(typed, error)
  }
}

export function checkUsZip(typed: string): FieldCheck {
  const value = typed.trim()
  if (!value) return empty
  const match = /^(\d{5})(?:[-\s]?(\d{4}))?$/.exec(value)
  if (!match) return bad(typed, "Enter a 5-digit ZIP code, or ZIP+4.")
  return ok(match[2] ? `${match[1]}-${match[2]}` : match[1])
}

export function checkPersonName(typed: string): FieldCheck {
  return ok(typed.trim())
}

export const cleanVin = (typed: string) => typed.toUpperCase().replace(/[\s-]/g, "")

const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2]
const VIN_VALUES: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 }

export function checkVin(typed: string): FieldCheck {
  const vin = cleanVin(typed)
  if (!vin) return empty
  if (/[IOQ]/.test(vin)) return bad(vin, "A VIN never has the letters I, O or Q. Check for 1 or 0.")
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) return bad(vin, "A VIN has 17 letters and numbers.")
  // North American VINs (first character 1 to 5) carry a check digit in position 9. A mismatch warns, never blocks.
  if (/^[1-5]/.test(vin)) {
    const sum = [...vin].reduce((total, char, i) => total + (VIN_VALUES[char] ?? Number(char)) * VIN_WEIGHTS[i], 0)
    const digit = sum % 11 === 10 ? "X" : String(sum % 11)
    if (vin[8] !== digit) return { stored: vin, shown: vin, warning: "Check this VIN again. One character may be wrong." }
  }
  return ok(vin)
}

export const cleanSsn = (typed: string) => typed.replace(/[\s-]/g, "")
export const formatSsn = (digits: string) => (/^\d{9}$/.test(digits) ? `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}` : digits)

export function checkSsn(typed: string): FieldCheck {
  const digits = cleanSsn(typed)
  if (!digits) return empty
  return /^\d{9}$/.test(digits) ? ok(digits, formatSsn(digits)) : bad(typed, "A Social Security number has 9 digits.")
}

export const cleanLicense = (typed: string) => typed.toUpperCase().replace(/[\s-]/g, "")

/** License formats differ by state, so pass the length bounds of the issuing state. No pattern is guessed. */
export function checkLicense(typed: string, { minLength = 1, maxLength = Infinity }: { minLength?: number; maxLength?: number } = {}): FieldCheck {
  const value = cleanLicense(typed)
  if (!value) return empty
  const fits = /^[A-Z0-9*]+$/.test(value) && value.length >= minLength && value.length <= maxLength
  return fits ? ok(value) : bad(typed, "Check the license number for the issuing state.")
}

/** Masks all but the last four characters, and everything when the value is four or shorter. */
export const maskTail = (value: string) => (value.length > 4 ? "•".repeat(value.length - 4) + value.slice(-4) : "•".repeat(value.length))
export const maskSsn = (digits: string) => (digits.length === 9 ? `•••-••-${digits.slice(5)}` : maskTail(digits))

export type NumberRules = { locale?: string; decimals?: number; min?: number; max?: number }

const numberFormat = (locale: string) => new Intl.NumberFormat(locale, { numberingSystem: "latn", useGrouping: "always" } as unknown as Intl.NumberFormatOptions)

/** A typed amount. The stored value is a decimal string such as "1250.50", never a binary float. */
export function checkDecimal(typed: string, { locale = "en-US", decimals = 2, min = 0, max = Infinity }: NumberRules = {}): FieldCheck {
  const value = typed.trim()
  if (!value) return empty
  const format = numberFormat(locale)
  // A large sample: some locales (es-ES, pl-PL) write four digits with no group, which would hide the group mark.
  const parts = format.formatToParts(10000000.5)
  const group = parts.find((part) => part.type === "group")?.value ?? ","
  const point = parts.find((part) => part.type === "decimal")?.value ?? "."
  const esc = (text: string) => (/\s/.test(text) ? "\\s" : text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
  // Grouping must sit in the right places, so "12.5" in a locale that groups with "." is rejected, not read as 125.
  // en-IN groups by two above the thousands, most others by three.
  const byTwo = parts.filter((part) => part.type === "integer")[1]?.value.length === 2
  const grouped = byTwo ? `\\d{1,2}(?:${esc(group)}\\d{2})*${esc(group)}\\d{3}` : `\\d{1,3}(?:${esc(group)}\\d{3})+`
  const shape = new RegExp(`^(-)?(${grouped}|\\d*)(?:${esc(point)}(\\d*))?$`)
  const match = shape.exec(value)
  if (!match || (!match[2] && !match[3])) return bad(typed, "Enter a number.")
  const [, sign = "", rawWhole, fraction = ""] = match
  if (fraction.length > decimals) return bad(typed, decimals ? `Use ${decimals} decimal places or fewer.` : "Enter a whole number.")
  const whole = rawWhole.replace(/\D/g, "").replace(/^0+(?=\d)/, "") || "0"
  const negative = sign && /[1-9]/.test(whole + fraction) ? "-" : ""
  const stored = `${negative}${whole}${fraction ? `.${fraction}` : ""}`
  const number = Number(stored)
  if (number < min) return bad(typed, `Enter ${format.format(min)} or more.`)
  if (number > max) return bad(typed, `Enter ${format.format(max)} or less.`)
  return ok(stored, `${negative}${format.format(BigInt(whole))}${fraction ? `${point}${fraction}` : ""}`)
}

/** Money always shows its full decimals: 1250 is shown as 1,250.00. */
export function checkMoney(typed: string, rules: NumberRules = {}): FieldCheck {
  const decimals = rules.decimals ?? 2
  const result = checkDecimal(typed, { ...rules, decimals })
  if (result.error || !result.stored || !decimals) return result
  const [whole, fraction = ""] = result.stored.split(".")
  const padded = `${whole}.${fraction.padEnd(decimals, "0")}`
  const point = new Intl.NumberFormat(rules.locale ?? "en-US").formatToParts(1.5).find((part) => part.type === "decimal")?.value ?? "."
  return ok(padded, `${result.shown.split(point)[0]}${point}${fraction.padEnd(decimals, "0")}`)
}

/** 12.5 means 12.5 percent. */
export const checkPercent = (typed: string, { max = 100, ...rules }: NumberRules = {}) => checkDecimal(typed, { ...rules, max })
