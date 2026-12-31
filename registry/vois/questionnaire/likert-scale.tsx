"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FieldShell, rowClasses } from "./field-shell";

export interface LikertScaleProps {
  name: string;
  legend: string;
  helper?: string | null;
  requirementLabel?: string;
  labels: string[]; // every point labeled (5 or 7)
  value: number | null;
  onChange: (n: number) => void;
  /** Marks the scale required for screen readers (aria-required on its radio group). */
  required?: boolean;
  className?: string;
}

/** 5 points: row at sm and up, column below. 7 points: always a column. Every point has text. */
export function LikertScale({ name, legend, helper, requirementLabel, labels, value, onChange, required, className }: LikertScaleProps) {
  const uid = React.useId();
  const horizontal = labels.length === 5;
  return (
    // The fieldset itself is the radio group, so a screen reader hears the question once and that it is required.
    <RadioGroup
      asChild
      name={name}
      value={value === null ? "" : String(value)}
      onValueChange={(next) => onChange(Number(next))}
      aria-required={required || undefined}
      className={cn("flex min-w-0 flex-col gap-[var(--space-12)]", className)}
    >
      <FieldShell legend={legend} requirementLabel={requirementLabel} helper={helper}>
        <div className={cn("flex flex-col gap-[var(--space-8)]", horizontal && "sm:flex-row")}>
        {labels.map((label, i) => {
          const n = i + 1;
          const id = `${uid}-${n}`;
          const checked = value === n;
          return (
            <label
              key={n}
              htmlFor={id}
              data-slot="likert-point"
              data-checked={checked || undefined}
              className={cn(
                rowClasses,
                "sm:min-h-12",
                horizontal && "sm:min-w-0 sm:flex-1 sm:flex-col sm:justify-center sm:gap-[var(--space-8)] sm:text-center sm:text-[length:var(--font-size-xsmall)]"
              )}
            >
              <RadioGroupItem id={id} value={String(n)} />
              <span>{label}</span>
            </label>
          );
        })}
        </div>
      </FieldShell>
    </RadioGroup>
  );
}
