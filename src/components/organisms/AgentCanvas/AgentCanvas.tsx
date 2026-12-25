import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";

export type AgentChange = { id: string; label: string; before: string; after: string };

export type AgentCanvasCopy = {
  /** Accessible name and heading of the canvas, for example "Preview". */
  title: string;
  /** Count of proposed changes next to the heading. */
  count: (n: number) => string;
  /** Accessible name of the list of proposed changes. */
  list: string;
  /** Screen-reader prefix of the removed value. */
  removed: string;
  /** Screen-reader prefix of the added value. */
  added: string;
  approve: string;
  discard: string;
};

export type AgentCanvasProps = {
  /** The app view (table, record, site page). */
  children: ReactNode;
  copy: AgentCanvasCopy;
  /** Changes proposed by the agent, previewed as diffs. Without any, there is no list and no buttons. */
  changes?: AgentChange[];
  /** Renders only the children, so the app view keeps its state when the canvas appears or goes away. */
  bare?: boolean;
  onApprove?: () => void;
  onDiscard?: () => void;
  className?: string;
};

/** The canvas of lead mode: the app view with the agent's proposed changes as diffs, approved or discarded in place. */
export function AgentCanvas({ children, copy, changes = [], bare = false, onApprove, onDiscard, className }: AgentCanvasProps) {
  if (bare) return <>{children}</>;
  return (
    <section aria-label={copy.title} data-slot="agent-canvas" className={cn("flex h-full min-h-0 flex-col bg-page", className)}>
      <header className="flex items-center gap-2 border-b border-line px-3 py-2">
        <h2 className="text-sm font-semibold text-ink">{copy.title}</h2>
        {changes.length > 0 && <span className="rounded-full bg-field px-2 py-0.5 text-xs text-ink-2">{copy.count(changes.length)}</span>}
        <span className="flex-1" />
        {changes.length > 0 && (
          <>
            <Button size="sm" variant="ghost" onClick={onDiscard}>{copy.discard}</Button>
            <Button size="sm" variant="primary" onClick={onApprove}>{copy.approve}</Button>
          </>
        )}
      </header>
      {changes.length > 0 && (
        <ul aria-label={copy.list} className="grid gap-2 border-b border-line bg-surface p-3">
          {changes.map((change) => (
            <li key={change.id} className="grid gap-1 text-sm">
              <span className="font-medium text-ink">{change.label}</span>
              <span className="flex flex-wrap items-center gap-2">
                <del className="rounded bg-bad-bg px-1.5 py-0.5 text-bad line-through">
                  <span className="sr-only">{copy.removed}: </span>
                  {change.before}
                </del>
                <ins className="rounded bg-ok-bg px-1.5 py-0.5 text-ok no-underline">
                  <span className="sr-only">{copy.added}: </span>
                  {change.after}
                </ins>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div tabIndex={0} className="min-h-0 flex-1 overflow-auto">{children}</div>
    </section>
  );
}
