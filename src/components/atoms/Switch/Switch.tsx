import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type SwitchProps = Omit<ComponentProps<"button">, "onChange" | "role"> & {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

/** An on/off setting that applies at once (`role="switch"`). For a choice inside a form that is saved later, use Checkbox. */
export function Switch({ checked, onCheckedChange, className, disabled, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-slot="switch"
      data-state={checked ? "on" : "off"}
      disabled={disabled}
      onClick={() => onCheckedChange?.(!checked)}
      className={cn(
        "relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full shadow-ring transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-accent-ink" : "bg-inset",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn("block size-4 rounded-full bg-surface shadow-soft transition-transform motion-reduce:transition-none", checked ? "translate-x-4.5" : "translate-x-0.5")}
      />
    </button>
  );
}
