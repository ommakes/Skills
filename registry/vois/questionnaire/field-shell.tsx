import * as React from "react";
import { cn } from "@/lib/utils";

interface FieldShellProps extends React.FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend: string;
  requirementLabel?: string;
  helper?: string | null;
  helperId?: string;
  /** Marks the question required for screen readers (DS-A11Y-024). Needs `radio`: see below. */
  required?: boolean;
  /** The fieldset holds one choice among radios, so it is given the radiogroup role, which can carry aria-required. */
  radio?: boolean;
}

// The focus ring on a row or an item: the Vois ring (DS-A11Y-018), 2px --border-state-focus with a 2px gap.
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--border-state-focus)]";
export const rowFocusRing =
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[color:var(--border-state-focus)]";

/**
 * Fieldset + legend wrapper for any radio, checkbox, scale or rank group (DS-A11Y-016). The helper is tied to the
 * group with aria-describedby (DS-A11Y-031) unless the caller passes its own. A radio group that is required gets
 * aria-required; ARIA gives a checkbox group, a slider and a ranked list no way to say required, so for those the
 * word "Required" in the legend, which is part of the group's name, says it.
 */
export function FieldShell({
  legend, requirementLabel, helper, helperId, required, radio, className, children, ...rest
}: FieldShellProps) {
  const autoId = React.useId();
  const hid = helperId ?? `${autoId}-helper`;
  return (
    <fieldset
      data-slot="field-shell"
      role={radio ? "radiogroup" : undefined}
      aria-required={radio && required ? true : undefined}
      aria-describedby={helper ? hid : undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
      {...rest}
    >
      <legend className="mb-3 text-base font-medium text-foreground">
        {legend}
        {requirementLabel ? <span className="ml-2 text-sm font-normal text-muted-foreground">{requirementLabel}</span> : null}
      </legend>
      {helper ? <p id={hid} className="text-sm text-muted-foreground">{helper}</p> : null}
      {children}
    </fieldset>
  );
}
