"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { copy as defaultCopy, type Copy } from "@/lib/questionnaire/copy";
import type { Option } from "@/lib/questionnaire/types";
import { FieldShell, rowClasses } from "./field-shell";

export interface ChoiceGroupProps {
  name: string;
  legend: string;
  helper?: string | null;
  requirementLabel?: string;
  options: Option[];
  multiple?: boolean;
  value: string[];
  onChange: (next: string[]) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  /** A required single choice gets aria-required on its radio group. A checkbox group says it in the legend. */
  required?: boolean;
  copy?: Copy;
  className?: string;
}

const listClasses = "flex flex-col gap-[var(--space-8)]";

/** Single or multi choice. Whole 56px row is the target (DS-RESPONSIVE-013). */
export function ChoiceGroup({
  name, legend, helper, requirementLabel, options, multiple = false, value, onChange,
  min, max, disabled, required, copy = defaultCopy, className,
}: ChoiceGroupProps) {
  const uid = React.useId();
  const helperId = `${uid}-helper`;
  const limitId = `${uid}-limit`;
  const atMax = multiple && max !== undefined && value.length >= max;

  const limitText =
    multiple && max !== undefined
      ? min !== undefined && min > 0
        ? copy.selectRange(min, max)
        : copy.selectUpTo(max)
      : multiple && min !== undefined
        ? copy.selectAtLeast(min)
        : null;

  function toggle(opt: Option) {
    if (!multiple) return onChange([opt.id]);
    const has = value.includes(opt.id);
    if (has) return onChange(value.filter((v) => v !== opt.id));
    if (opt.exclusive) return onChange([opt.id]);
    if (atMax) return; // blocked, row stays focusable and explains why
    const withoutExclusive = value.filter((v) => !options.find((o) => o.id === v)?.exclusive);
    onChange([...withoutExclusive, opt.id]);
  }

  return (
    <FieldShell
      legend={legend}
      requirementLabel={requirementLabel}
      helper={helper}
      helperId={helperId}
      className={className}
      disabled={disabled}
      aria-describedby={[helper ? helperId : null, limitText ? limitId : null].filter(Boolean).join(" ") || undefined}
    >
      {limitText ? (
        <p id={limitId} className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">
          {limitText}
          {max !== undefined ? <span aria-live="polite"> · {copy.selectedCount(value.length, max)}</span> : null}
        </p>
      ) : null}
      {(() => {
        const rows = options.map((opt) => {
          const checked = value.includes(opt.id);
          const blocked = atMax && !checked && !opt.exclusive;
          const inputId = `${uid}-${opt.id}`;
          return (
            <label
              key={opt.id}
              htmlFor={inputId}
              data-slot="choice-row"
              data-checked={checked || undefined}
              data-blocked={blocked || undefined}
              className={cn(rowClasses, "data-[blocked]:cursor-not-allowed data-[blocked]:text-[color:var(--text-secondary)]")}
            >
              {multiple ? (
                <Checkbox
                  size="compact"
                  id={inputId}
                  name={name}
                  value={opt.id}
                  checked={checked}
                  aria-disabled={blocked || undefined}
                  aria-describedby={blocked ? limitId : undefined}
                  onCheckedChange={() => toggle(opt)}
                />
              ) : (
                <RadioGroupItem size="compact" id={inputId} value={opt.id} />
              )}
              <span>{opt.label}</span>
            </label>
          );
        });
        return multiple ? (
          <div role="group" className={listClasses}>{rows}</div>
        ) : (
          <RadioGroup
            name={name}
            value={value[0] ?? ""}
            disabled={disabled}
            aria-required={required || undefined}
            className={listClasses}
            onValueChange={(id) => { const opt = options.find((o) => o.id === id); if (opt) toggle(opt); }}
          >
            {rows}
          </RadioGroup>
        );
      })()}
      {atMax ? <p role="status" className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{copy.maxReached}</p> : null}
    </FieldShell>
  );
}
