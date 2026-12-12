import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type InputProps = ComponentProps<"input"> & {
  /** Marks the value as invalid (`aria-invalid`); pair it with a visible error message. */
  invalid?: boolean;
};

/** A single-line text field. Always give it a label: a `<label htmlFor>`, or `aria-label` when the label is visual only. */
export function Input({ className, invalid, type = "text", ...props }: InputProps) {
  return (
    <input
      data-slot="input"
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-8 w-full min-w-0 rounded-md bg-field px-2.5 text-base text-ink shadow-ring transition-colors",
        "placeholder:text-ink-2 disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:outline-2 aria-invalid:outline-bad",
        className,
      )}
      {...props}
    />
  );
}
