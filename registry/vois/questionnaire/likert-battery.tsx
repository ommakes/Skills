import * as React from "react";
import { cn } from "@/lib/utils";
import { copy as defaultCopy, type Copy } from "@/lib/questionnaire/copy";
import { LikertScale } from "./likert-scale";
import { focusRing } from "./field-shell";

export interface LikertBatteryProps {
  name: string;
  legend: string;
  helper?: string | null;
  requirementLabel?: string;
  statements: string[]; // 2 to 5 per group. Never a grid.
  labels: string[]; // scale labels, every point (5 or 7)
  value: (number | null)[]; // one per statement
  onChange: (next: (number | null)[]) => void;
  copy?: Copy;
  /** Every statement must be answered: each statement's scale is marked required for screen readers. */
  required?: boolean;
  className?: string;
}

/** One statement open at a time. Answering moves on to the next unanswered one. */
export function LikertBattery({
  name, legend, helper, requirementLabel, statements, labels, value, onChange, copy = defaultCopy, required, className,
}: LikertBatteryProps) {
  const uid = React.useId();
  const answers = statements.map((_, i) => value[i] ?? null);
  const done = answers.filter((a) => a !== null).length;
  const firstOpen = Math.max(0, answers.findIndex((a) => a === null));
  const [open, setOpen] = React.useState(firstOpen);
  const [msg, setMsg] = React.useState("");
  const headers = React.useRef<(HTMLButtonElement | null)[]>([]);

  function answer(i: number, n: number) {
    const next = [...answers];
    next[i] = n;
    onChange(next);
    const nextIdx = next.findIndex((a, k) => a === null && k !== i);
    if (nextIdx === -1) {
      setOpen(-1);
      setMsg(copy.batteryDone);
      headers.current[i]?.focus();
    } else {
      setOpen(nextIdx);
      setMsg(copy.batteryNext(nextIdx + 1, statements.length, statements[nextIdx]!));
      headers.current[nextIdx]?.focus();
    }
  }

  return (
    <section
      data-slot="likert-battery"
      aria-labelledby={`${uid}-legend`}
      aria-describedby={helper ? `${uid}-helper` : undefined}
      className={cn("flex flex-col gap-[var(--space-12)]", className)}
    >
      <h3 id={`${uid}-legend`} className="text-[length:var(--font-size-small)] font-medium text-[color:var(--text-primary)]">
        {legend}
        {requirementLabel ? <span className="ml-[var(--space-8)] text-[length:var(--font-size-xsmall)] font-normal text-[color:var(--text-secondary)]">{requirementLabel}</span> : null}
      </h3>
      {helper ? <p id={`${uid}-helper`} className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{helper}</p> : null}
      <p className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{copy.batteryProgress(done, statements.length)}</p>
      <ul className="flex flex-col gap-[var(--space-8)]">
        {statements.map((st, i) => {
          const isOpen = open === i;
          const a = answers[i] ?? null;
          return (
            <li key={i} data-slot="battery-item" className="rounded-[var(--radius-small-container)] border border-[color:var(--border-default)] bg-[color:var(--bg-default)]">
              <h4>
                <button
                  type="button"
                  ref={(el) => { headers.current[i] = el; }}
                  id={`${uid}-h-${i}`}
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-p-${i}`}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className={cn(
                    "flex min-h-14 w-full items-center justify-between gap-[var(--space-12)] rounded-[var(--radius-small-container)] px-[var(--space-16)] py-[var(--space-12)] text-left text-[length:var(--font-size-small)] text-[color:var(--text-primary)]",
                    focusRing
                  )}
                >
                  <span>{st}</span>
                  <span className={cn("shrink-0 text-[length:var(--font-size-xsmall)]", a === null ? "text-[color:var(--text-secondary)]" : "text-[color:var(--text-primary)]")}>
                    {a === null ? copy.batteryNotAnswered : labels[a - 1]}
                  </span>
                </button>
              </h4>
              <div id={`${uid}-p-${i}`} role="region" aria-labelledby={`${uid}-h-${i}`} hidden={!isOpen} className="px-[var(--space-16)] pb-[var(--space-16)]">
                <LikertScale
                  name={`${name}-${i}`}
                  legend={st}
                  labels={labels}
                  value={a}
                  onChange={(n) => answer(i, n)}
                  required={required}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">{msg}</p>
    </section>
  );
}
