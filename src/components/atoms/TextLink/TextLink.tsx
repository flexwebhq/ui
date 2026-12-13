import { Slot } from "@radix-ui/react-slot";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type TextLinkProps = ComponentProps<"a"> & {
  /** Render the child element (for example a `<button>` for an in-page action) with the link styles. */
  asChild?: boolean;
};

/**
 * An inline link in running text or under a form ("Forgot your password?"). Accent ink (AA in both modes) and always
 * underlined, so color is never the only signal. Use a Button for the main action of a view.
 */
export function TextLink({ className, asChild = false, ...props }: TextLinkProps) {
  const Component = asChild ? Slot : "a";
  return (
    <Component
      data-slot="text-link"
      className={cn(
        "cursor-pointer rounded-sm font-medium text-accent-ink underline underline-offset-2 hover:decoration-2 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
