"use client";

import * as React from "react";
import type { AnswerValue, QuestionDef as Q } from "@/lib/questionnaire/types";
import { copy as defaultCopy, type Copy } from "@/lib/questionnaire/copy";
import { ChoiceGroup } from "./choice-group";
import { LikertScale } from "./likert-scale";
import { LikertBattery } from "./likert-battery";
import { TapToRank } from "./tap-to-rank";
import { PollResults } from "./poll-results";
import { FieldShell } from "./field-shell";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface QuestionProps {
  question: Q;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  /** Votes per option id, from your backend. Only used when question.reveal is set. */
  votes?: Record<string, number>;
  respondents?: number;
  /** Set true once the answer is submitted. Results never show before this. */
  answered?: boolean;
  copy?: Copy;
}


// A long answer grows from rows_start lines to rows_max, then scrolls inside (DS-LAYOUT-FIELD-001 to 003): lines in lh
// plus the 12px block padding and the 1px border on each side. Browsers without field-sizing keep rows and resize.
const growing = cn(
  "resize-y",
  "supports-[field-sizing:content]:field-sizing-content supports-[field-sizing:content]:resize-none supports-[field-sizing:content]:overflow-y-auto",
  "supports-[field-sizing:content]:min-h-[calc(var(--q-min-lines)*1lh+1.5rem+2px)]",
  "supports-[field-sizing:content]:max-h-[calc(var(--q-max-lines)*1lh+1.5rem+2px)]"
);

/** Maps a question object (see question.schema.json) to the right component. */
export function Question({ question: q, value, onChange, votes, respondents, answered, copy = defaultCopy }: QuestionProps) {
  const req = q.requirement_label;
  const required = q.required;
  const ids = Array.isArray(value) ? (value as string[]) : typeof value === "string" ? [value] : [];
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const showResults = Boolean(answered && "reveal" in q && q.reveal && votes);
  React.useEffect(() => { if (showResults) headingRef.current?.focus(); }, [showResults]);

  switch (q.type) {
    case "single_select":
    case "multi_select": {
      const multi = q.type === "multi_select";
      const v = multi ? q.validation : undefined;
      return (
        <div className="flex flex-col gap-[var(--space-16)]">
          <ChoiceGroup
            name={q.id} legend={q.title} helper={q.helper} requirementLabel={req} options={q.options}
            multiple={multi} value={ids} min={v?.min_select} max={v?.max_select} required={required} copy={copy}
            disabled={showResults}
            onChange={(n) => onChange(multi ? n : (n[0] ?? null))}
          />
          {showResults && q.reveal ? (
            <PollResults
              ref={headingRef} options={q.options} votes={votes!} respondents={respondents} selected={ids}
              correct={q.reveal.correct_option_ids} multi={multi} minVotes={q.reveal.min_votes_for_percent}
              showCounts={q.reveal.show_counts} copy={copy}
            />
          ) : null}
        </div>
      );
    }
    case "likert":
      return (
        <LikertScale
          name={q.id} legend={q.title} helper={q.helper} requirementLabel={req} labels={q.scale.labels}
          value={typeof value === "number" ? value : null} onChange={onChange} required={required}
        />
      );
    case "rank":
      return (
        <TapToRank
          legend={q.title} helper={q.helper} requirementLabel={req} options={q.options}
          mode={q.rank.mode} topN={q.rank.top_n} value={ids} onChange={onChange} copy={copy}
        />
      );
    case "nps": {
      // No answer until the person picks one (BHV-QUESTIONNAIRE-009): the thumb and the fill are hidden and the value
      // reads "Not answered". The range still needs a position, so it rests at 5; a press there answers 5, since a press
      // on the current value fires no change event. An arrow key answers 4 or 6, Home 0 and End 10. It is the Vois
      // Slider, whose thumb is drawn by CSS, so it can be hidden (a native thumb can't be styled).
      const answered = typeof value === "number";
      const n = answered ? value : 5;
      const [lo, hi] = q.scale.labels;
      return (
        <FieldShell legend={q.title} requirementLabel={req} helper={q.helper}>
          <Slider
            min={0} max={10} step={1} value={n} onValueChange={onChange}
            onPointerUp={(e) => { if (!answered) onChange(Number(e.currentTarget.value)); }}
            aria-label={q.title} aria-valuetext={answered ? `${n} of 10` : copy.notAnswered}
            data-answered={answered || undefined}
            className="not-data-[answered]:[--vois-slider-fill:0px] not-data-[answered]:[&::-webkit-slider-thumb]:opacity-0 not-data-[answered]:[&::-moz-range-thumb]:opacity-0"
          />
          <div className="flex justify-between text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]"><span>{lo}</span><span>{hi}</span></div>
        </FieldShell>
      );
    }
    case "open_text": {
      const id = `${q.id}-field`;
      const helperId = `${id}-helper`;
      return (
        <div className="flex flex-col gap-[var(--space-8)]">
          <label htmlFor={id} className="text-[length:var(--font-size-small)] font-medium text-[color:var(--text-primary)]">
            {q.title}<span className="ml-[var(--space-8)] text-[length:var(--font-size-xsmall)] font-normal text-[color:var(--text-secondary)]">{req}</span>
          </label>
          {q.helper ? <p id={helperId} className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{q.helper}</p> : null}
          <Input
            id={id} type="text" size="native" value={typeof value === "string" ? value : ""}
            aria-required={required || undefined} aria-describedby={q.helper ? helperId : undefined}
            maxLength={q.text.maxlength} inputMode={q.text.inputmode as React.HTMLAttributes<HTMLInputElement>["inputMode"]}
            autoComplete={q.text.autocomplete} onChange={(e) => onChange(e.target.value)}
          />
        </div>
      );
    }
    case "long_text": {
      const id = `${q.id}-field`;
      const helperId = `${id}-helper`;
      const text = typeof value === "string" ? value : "";
      return (
        <div className="flex flex-col gap-[var(--space-8)]">
          <label htmlFor={id} className="text-[length:var(--font-size-small)] font-medium text-[color:var(--text-primary)]">
            {q.title}<span className="ml-[var(--space-8)] text-[length:var(--font-size-xsmall)] font-normal text-[color:var(--text-secondary)]">{req}</span>
          </label>
          {q.helper ? <p id={helperId} className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{q.helper}</p> : null}
          <Textarea
            id={id} rows={q.text.rows_start} className={growing} value={text}
            style={{ "--q-min-lines": q.text.rows_start, "--q-max-lines": Math.max(q.text.rows_start, q.text.rows_max) } as React.CSSProperties}
            aria-required={required || undefined} aria-describedby={q.helper ? helperId : undefined}
            maxLength={q.text.soft_limit ? undefined : q.text.maxlength}
            onChange={(e) => onChange(e.target.value)}
          />
          {q.text.maxlength ? (
            <p className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]" aria-live="off">{copy.characterCount(text.length, q.text.maxlength)}</p>
          ) : null}
        </div>
      );
    }
    case "likert_battery":
      return (
        <LikertBattery
          name={q.id} legend={q.title} helper={q.helper} requirementLabel={req} statements={q.statements}
          labels={q.scale.labels} value={Array.isArray(value) ? (value as (number | null)[]) : []} onChange={onChange}
          required={required}
        />
      );
  }
}
