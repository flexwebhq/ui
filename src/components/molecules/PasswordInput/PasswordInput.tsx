import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input, type InputProps } from "../../atoms/Input/Input";

export type PasswordInputProps = Omit<InputProps, "type"> & {
  /** Accessible name of the toggle while the password is hidden, for example "Mostrar contraseña". */
  showLabel: string;
  /** Accessible name of the toggle while the password is visible. */
  hideLabel: string;
};

/**
 * A password field with a show/hide toggle (`aria-pressed`). Spread a FormField's props on it like on an Input.
 * `autoComplete` defaults to `current-password`; use `new-password` when the user sets one.
 */
export function PasswordInput({ showLabel, hideLabel, className, autoComplete = "current-password", disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div data-slot="password-input" className={cn("relative", className)}>
      <Input type={visible ? "text" : "password"} autoComplete={autoComplete} disabled={disabled} className="pr-9" {...props} />
      <IconButton
        icon={visible ? EyeOff : Eye}
        label={visible ? hideLabel : showLabel}
        aria-pressed={visible}
        size="sm"
        disabled={disabled}
        onClick={() => setVisible((value) => !value)}
        className="absolute top-0.5 right-0.5"
      />
    </div>
  );
}
