import { cn } from "@/lib/utils";

export type DividerProps = {
  /** Short text in the middle, for example "o" between two ways to sign in. Without it the divider is a plain rule. */
  label?: string;
  className?: string;
};

/**
 * A horizontal rule between groups. With a label it reads as plain text ("or") and the two lines are decorative;
 * without one it is a `separator`.
 */
export function Divider({ label, className }: DividerProps) {
  if (!label) return <hr data-slot="divider" className={cn("border-0 border-t border-line", className)} />;
  return (
    <div data-slot="divider" className={cn("flex items-center gap-3 text-sm text-ink-2", className)}>
      <span aria-hidden className="h-px flex-1 bg-line" />
      <span>{label}</span>
      <span aria-hidden className="h-px flex-1 bg-line" />
    </div>
  );
}
