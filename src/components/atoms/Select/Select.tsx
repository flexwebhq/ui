import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type SelectProps = ComponentProps<"select"> & {
  invalid?: boolean;
};

/** A native single choice (`<select>` with `<option>` and `<optgroup>`): keyboard, screen readers and mobile pickers for free. Always label it. */
export function Select({ className, invalid, children, ...props }: SelectProps) {
  return (
    <span data-slot="select" className={cn("relative inline-flex w-full min-w-0", className)}>
      <select
        aria-invalid={invalid || undefined}
        className={cn(
          "h-8 w-full min-w-0 cursor-pointer appearance-none truncate rounded-md bg-field py-0 pr-7 pl-2.5 text-base text-ink shadow-ring",
          "disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:outline-2 aria-invalid:outline-bad",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2 size-4 -translate-y-1/2 text-ink-2" />
    </span>
  );
}
