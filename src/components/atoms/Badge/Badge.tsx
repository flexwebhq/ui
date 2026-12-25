import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-sm px-1.5 text-xs font-medium [&_svg]:size-3",
  {
    variants: {
      tone: {
        neutral: "bg-field text-ink-2",
        accent: "bg-accent-bg text-accent-ink",
        ok: "bg-ok-bg text-ok",
        bad: "bg-bad-bg text-bad",
        solid: "rounded-full bg-accent-ink text-on-accent",
        /** A category: outlined, uppercase. */
        outline: "border border-line bg-transparent uppercase tracking-wide text-ink-2",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

export type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** A leading dot in the text color, for a status. */
    dot?: boolean;
  };

/**
 * A short status or count. Keep it to one or two words; color is never the only signal. Conventions: a category is
 * `tone="outline"`; a status is a filled tone with `dot`.
 */
export function Badge({ className, tone, dot = false, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone }), className)} {...props}>
      {dot && <span aria-hidden data-slot="badge-dot" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children}
    </span>
  );
}
