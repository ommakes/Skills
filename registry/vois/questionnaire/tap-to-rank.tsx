"use client";

import * as React from "react";
import {
  DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors,
  type DragEndEvent, type DragOverEvent, type DragStartEvent, type Announcements,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { copy as defaultCopy, type Copy } from "@/lib/questionnaire/copy";
import type { Option } from "@/lib/questionnaire/types";
import { FieldShell } from "./field-shell";

export interface TapToRankProps {
  legend: string;
  helper?: string | null;
  requirementLabel?: string;
  options: Option[];
  mode: "rank_all" | "top_n";
  topN?: number;
  /** Ordered ids, best first. Empty until the person moves an item or keeps the order. */
  value: string[];
  onChange: (next: string[]) => void;
  /** Up and Down buttons. Keep on: they are the single-pointer alternative to dragging (WCAG 2.5.7). */
  showMoveButtons?: boolean;
  /** Press and hold time before a drag starts, in ms. */
  holdMs?: number;
  copy?: Copy;
  className?: string;
}

const dimmed = "aria-disabled:cursor-not-allowed aria-disabled:text-[color:var(--text-state-disabled)]";

interface RowProps {
  id: string; label: string; index: number; total: number; ranked: boolean;
  showMoveButtons: boolean; onMove: (d: -1 | 1) => void; copy: Copy;
}

const REDUCED = "(prefers-reduced-motion: reduce)";
function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
/** Whether the person asked for reduced motion: the device setting, and false (motion on) on the server. */
function useReducedMotion() {
  return React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED).matches, () => false);
}

function Row({ id, label, index, total, ranked, showMoveButtons, onMove, copy }: RowProps) {
  // The other rows glide aside while one is dragged or moved by key. Under reduced motion they step into place instead:
  // the move follows the drag or the key press, so a fade would only trail it (DS-ANIMATION-004).
  const reduced = useReducedMotion();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, transition: reduced ? null : undefined });
  return (
    <li
      ref={setNodeRef}
      data-slot="rank-row"
      data-dragging={isDragging || undefined}
      data-ranked={ranked || undefined}
      // Press and hold anywhere on the row starts a drag. touch-action stays default so the page still scrolls.
      onPointerDown={listeners?.onPointerDown as React.PointerEventHandler<HTMLLIElement> | undefined}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "flex min-h-14 select-none items-center gap-[var(--space-8)] rounded-[var(--radius-small-container)] border border-[color:var(--border-interactive)] bg-[color:var(--bg-default)] px-[var(--space-12)] py-[var(--space-8)]",
        "data-[ranked]:border-[color:var(--border-state-active)] data-[ranked]:bg-[color:var(--bg-hover)]",
        "data-[dragging]:relative data-[dragging]:z-10 data-[dragging]:cursor-grabbing data-[dragging]:shadow-[var(--shadow-small)]"
      )}
    >
      <Button
        variant="outline"
        size="icon-lg"
        ref={setActivatorNodeRef}
        {...attributes}
        onKeyDown={listeners?.onKeyDown as React.KeyboardEventHandler<HTMLButtonElement> | undefined}
        aria-label={copy.rankHandle(label, index + 1, total)}
        className="cursor-grab"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="currentColor">
          <circle cx="5" cy="4" r="1.2" /><circle cx="11" cy="4" r="1.2" />
          <circle cx="5" cy="8" r="1.2" /><circle cx="11" cy="8" r="1.2" />
          <circle cx="5" cy="12" r="1.2" /><circle cx="11" cy="12" r="1.2" />
        </svg>
      </Button>
      <span className="w-6 text-[length:var(--font-size-xsmall)] font-medium text-[color:var(--text-primary)]">{index + 1}</span>
      <span className="flex-1 text-[length:var(--font-size-small)] text-[color:var(--text-primary)]">{label}</span>
      {showMoveButtons ? (
        <>
          <Button variant="outline" size="lg" className={dimmed} onClick={() => { if (index > 0) onMove(-1); }} aria-disabled={index === 0 || undefined} aria-label={copy.rankMoveUp(label)}>{copy.rankUp}</Button>
          <Button variant="outline" size="lg" className={dimmed} onClick={() => { if (index < total - 1) onMove(1); }} aria-disabled={index === total - 1 || undefined} aria-label={copy.rankMoveDown(label)}>{copy.rankDown}</Button>
        </>
      ) : null}
    </li>
  );
}

/** Card sort. Every item sits in one list. Press and hold to drag. Rows shift live as you move. */
export function TapToRank({
  legend, helper, requirementLabel, options, mode, topN, value, onChange,
  showMoveButtons = true, holdMs = 200, copy = defaultCopy, className,
}: TapToRankProps) {
  const touched = value.length > 0;
  const order = touched ? value : options.map((o) => o.id);
  const limit = mode === "top_n" ? (topN ?? 3) : options.length;
  const [live, setLive] = React.useState<string[] | null>(null); // order while dragging
  const shown = live ?? order;
  const [msg, setMsg] = React.useState("");
  const startOrder = React.useRef<string[]>(order);

  const label = (id: string | number) => options.find((o) => o.id === id)?.label ?? String(id);
  const pos = (ids: string[], id: string | number) => ids.indexOf(String(id)) + 1;

  const sensors = useSensors(
    // Delay applies to mouse and touch: "click and hold" and "press and hold" are the same gesture.
    useSensor(PointerSensor, { activationConstraint: { delay: holdMs, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const announcements: Announcements = {
    onDragStart: ({ active }) => copy.rankPickedUp(label(active.id), pos(order, active.id), order.length),
    onDragOver: ({ active, over }) => (over ? copy.rankOver(label(active.id), pos(arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id))), active.id), order.length) : undefined),
    onDragEnd: ({ active }) => copy.rankDropped(label(active.id), pos(live ?? order, active.id), order.length),
    onDragCancel: ({ active }) => copy.rankCancelled(label(active.id)),
  };

  function onStart(e: DragStartEvent) { startOrder.current = order; setLive(order); void e; }
  function onOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    setLive((cur) => {
      const base = cur ?? order;
      return arrayMove(base, base.indexOf(String(active.id)), base.indexOf(String(over.id)));
    });
  }
  function onEnd(e: DragEndEvent) {
    const final = live ?? order;
    setLive(null);
    if (e.over && final.join() !== startOrder.current.join()) onChange(final);
    else if (!touched && e.over) onChange(final);
  }
  function onCancel() { setLive(null); }

  function move(i: number, d: -1 | 1) {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = arrayMove(order, i, j);
    onChange(next);
    setMsg(copy.rankPosition(label(order[i]!), j + 1, order.length));
  }

  const helperText = helper ?? (mode === "top_n" ? copy.rankHelperTop(limit) : copy.rankHelperAll);

  return (
    <FieldShell legend={legend} requirementLabel={requirementLabel} helper={helperText} className={className}>
      <p className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{copy.rankHelperKeys}</p>
      <DndContext sensors={sensors} collisionDetection={closestCenter} accessibility={{ announcements }} onDragStart={onStart} onDragOver={onOver} onDragEnd={onEnd} onDragCancel={onCancel}>
        <SortableContext items={shown} strategy={verticalListSortingStrategy}>
          <ol aria-label={copy.rankListLabel} className="flex flex-col gap-[var(--space-8)]">
            {shown.map((id, i) => (
              <React.Fragment key={id}>
                <Row
                  id={id} label={label(id)} index={i} total={shown.length}
                  ranked={touched && i < limit} showMoveButtons={showMoveButtons}
                  onMove={(d) => move(order.indexOf(id), d)} copy={copy}
                />
                {mode === "top_n" && i === limit - 1 && shown.length > limit ? (
                  <li aria-hidden="true" className="border-t border-[color:var(--border-pretty)] pt-[var(--space-4)] text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{copy.rankCutoff(limit)}</li>
                ) : null}
              </React.Fragment>
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      {!touched ? (
        <div className="flex flex-wrap items-center gap-[var(--space-12)]">
          <p className="text-[length:var(--font-size-xsmall)] text-[color:var(--text-secondary)]">{copy.rankNotSet}</p>
          <Button variant="outline" size="lg" onClick={() => onChange(order)}>{copy.rankKeep}</Button>
        </div>
      ) : null}
      <p role="status" aria-live="polite" className="sr-only">{msg}</p>
    </FieldShell>
  );
}
