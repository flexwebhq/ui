import { cn } from "@/lib/utils";

export type SkeletonProps = {
  /** What is loading, spoken once by screen readers, for example "Cargando páginas". */
  label: string;
  /** Number of placeholder bars. */
  lines?: number;
  /** Adds a square placeholder before the bars (an avatar or a thumbnail). */
  media?: boolean;
  className?: string;
};

/**
 * A loading placeholder in the shape of the content to come. One `status` region with a hidden label; the bars are
 * decorative. They pulse only when the user allows motion.
 */
export function Skeleton({ label, lines = 3, media = false, className }: SkeletonProps) {
  return (
    <div role="status" aria-busy="true" data-slot="skeleton" className={cn("flex gap-3", className)}>
      <span className="sr-only">{label}</span>
      {media && <div aria-hidden className="size-10 shrink-0 rounded-md bg-field motion-safe:animate-pulse" />}
      <div aria-hidden className="grid flex-1 gap-2">
        {Array.from({ length: lines }, (_, index) => (
          <div
            key={index}
            data-slot="skeleton-bar"
            // The last bar is shorter, like the last line of a paragraph.
            className={cn("h-3 rounded-sm bg-field motion-safe:animate-pulse", index === lines - 1 && lines > 1 ? "w-3/5" : "w-full")}
          />
        ))}
      </div>
    </div>
  );
}
