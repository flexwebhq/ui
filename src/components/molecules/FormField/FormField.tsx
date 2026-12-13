import { CircleAlert } from "lucide-react";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";

/** Props a FormField hands to its control: spread them on an Input (or any form control). */
export type FieldControlProps = {
  id: string;
  required?: boolean;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

export type FormFieldProps = {
  /** Visible label, linked to the control. */
  label: string;
  /** Helper text under the control. */
  hint?: string;
  /** Error message; marks the control invalid. */
  error?: string;
  required?: boolean;
  /** Spoken and shown after a required label, for example "obligatorio". Defaults to an asterisk only. */
  requiredLabel?: string;
  className?: string;
  /** Renders the control with the field's id, `required` and ARIA links: `{(field) => <Input {...field} />}`. */
  children: (field: FieldControlProps) => ReactNode;
};

/** A label, a control, an optional hint and an error message, linked for assistive technology. */
export function FormField({ label, hint, error, required, requiredLabel, className, children }: FormFieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;
  return (
    <div data-slot="form-field" className={cn("grid gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {required && (
          <span className="text-ink-2">
            {" "}
            {requiredLabel ? `(${requiredLabel})` : <span aria-hidden>*</span>}
          </span>
        )}
      </label>
      {children({ id, required, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-sm text-bad">
          <Icon icon={CircleAlert} size="sm" />
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm text-ink-2">
          {hint}
        </p>
      )}
    </div>
  );
}
