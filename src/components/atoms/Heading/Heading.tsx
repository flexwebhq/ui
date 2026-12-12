import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const sizes = { "3xl": "text-3xl", "2xl": "text-2xl", xl: "text-xl", lg: "text-lg", base: "text-base" } as const;
const defaultSize = { 1: "3xl", 2: "2xl", 3: "xl", 4: "lg", 5: "base", 6: "base" } as const;

export type HeadingProps = ComponentProps<"h2"> & {
  /** Document outline level (h1 to h6). Choose it by structure, not by looks. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual size; defaults to the level's size. */
  size?: keyof typeof sizes;
};

/** A section title. The level sets the outline; `size` changes only how it looks. */
export function Heading({ level = 2, size, className, ...props }: HeadingProps) {
  const Component = `h${level}` as const;
  return (
    <Component
      className={cn("font-semibold tracking-tight text-ink", sizes[size ?? defaultSize[level]], "leading-tight", className)}
      {...props}
    />
  );
}
