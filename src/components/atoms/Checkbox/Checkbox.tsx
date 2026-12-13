import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<ComponentProps<"input">, "type"> & {
  /** Mixed state, for example a "select all" with some rows selected. Announced as "mixed". */
  indeterminate?: boolean;
};

/** A native checkbox on Flexweb tokens. Always give it a label: a wrapping `<label>`, `<label htmlFor>` or `aria-label`. */
export function Checkbox({ className, indeterminate = false, ...props }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      data-slot="checkbox"
      className={cn("size-4 shrink-0 cursor-pointer rounded-sm accent-accent-ink disabled:cursor-not-allowed disabled:opacity-50", className)}
      {...props}
    />
  );
}
