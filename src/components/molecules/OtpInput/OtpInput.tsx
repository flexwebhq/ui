import { useState, type ChangeEvent } from "react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "../../atoms/Input/Input";

export type OtpInputProps = Omit<InputProps, "type" | "value" | "defaultValue" | "onChange" | "maxLength"> & {
  /** Number of digits. */
  length?: number;
  defaultValue?: string;
  /** Every change, with only the digits kept. */
  onValueChange?: (code: string) => void;
  /** Called when the code reaches `length` digits, for example to submit it. */
  onComplete?: (code: string) => void;
};

/**
 * A one-time code from an authenticator app or a message. One field, not one box per digit: screen readers read it
 * as a single value and the browser can fill it from an SMS (`autocomplete="one-time-code"`). Keeps digits only.
 */
export function OtpInput({ length = 6, defaultValue = "", onValueChange, onComplete, className, ...props }: OtpInputProps) {
  const [code, setCode] = useState(defaultValue);
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, "").slice(0, length);
    setCode(next);
    onValueChange?.(next);
    if (next.length === length && code.length !== length) onComplete?.(next);
  };
  return (
    <Input
      data-slot="otp-input"
      inputMode="numeric"
      autoComplete="one-time-code"
      pattern={`\\d{${length}}`}
      maxLength={length}
      value={code}
      onChange={change}
      // Wide tracking hints at separate digits; the width fits the code.
      className={cn("h-11 text-center font-mono text-xl tracking-[0.5em]", className)}
      style={{ width: `${length * 1.75 + 2}rem`, maxWidth: "100%" }}
      {...props}
    />
  );
}
