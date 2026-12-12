import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const textVariants = cva("", {
  variants: {
    size: { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg" },
    tone: {
      default: "text-ink",
      muted: "text-ink-2",
      subtle: "text-ink-3",
      accent: "text-accent-ink",
      ok: "text-ok",
      bad: "text-bad",
    },
    weight: { normal: "font-normal", medium: "font-medium", semibold: "font-semibold" },
    mono: { true: "font-mono", false: "" },
  },
  defaultVariants: { size: "base", tone: "default", weight: "normal", mono: false },
});

export type TextProps = Omit<HTMLAttributes<HTMLElement>, "color"> &
  VariantProps<typeof textVariants> & {
    /** The element to render: a paragraph by default. */
    as?: "p" | "span" | "div" | "code";
  };

/**
 * Body text on the type scale. `subtle` (ink-3) is for page, surface and inset backgrounds only; `accent` uses
 * accent-ink, which meets AA as text in both themes.
 */
export function Text({ as: Component = "p", className, size, tone, weight, mono, ...props }: TextProps) {
  return <Component className={cn(textVariants({ size, tone, weight, mono }), className)} {...props} />;
}
