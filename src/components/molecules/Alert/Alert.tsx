import { CircleAlert, CircleCheck, Info, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";

const tones: Record<AlertTone, { icon: LucideIcon; color: string; edge: string }> = {
  info: { icon: Info, color: "text-accent-ink", edge: "border-accent-ink" },
  ok: { icon: CircleCheck, color: "text-ok", edge: "border-ok" },
  bad: { icon: CircleAlert, color: "text-bad", edge: "border-bad" },
};

export type AlertTone = "info" | "ok" | "bad";

export type AlertProps = {
  tone?: AlertTone;
  title: string;
  /** Detail under the title, and optional actions. */
  children?: ReactNode;
  /** `inline` sits in the page flow; `toast` floats over it (the host positions it) with a shadow. */
  appearance?: "inline" | "toast";
  className?: string;
} & (
  | { onDismiss?: undefined; dismissLabel?: undefined }
  | {
      /** Shows a close button. */
      onDismiss: () => void;
      /** Accessible name of the close button. */
      dismissLabel: string;
    }
);

/**
 * A message about the page or an action: info, success or error. Errors are announced at once (`role="alert"`),
 * the rest politely (`role="status"`). The icon and the title carry the meaning; color is never the only signal.
 */
export function Alert({ tone = "info", title, children, appearance = "inline", onDismiss, dismissLabel, className }: AlertProps) {
  const { icon, color, edge } = tones[tone];
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      data-slot="alert"
      data-tone={tone}
      className={cn(
        "flex items-start gap-2.5 rounded-md border-l-4 bg-surface p-3 text-ink shadow-ring",
        edge,
        appearance === "toast" && "w-80 max-w-full shadow-soft",
        className,
      )}
    >
      <Icon icon={icon} className={cn("mt-0.5", color)} />
      <div className="grid min-w-0 flex-1 gap-1">
        <p className="font-medium">{title}</p>
        {children && <div className="text-sm text-ink-2">{children}</div>}
      </div>
      {onDismiss && <IconButton icon={X} label={dismissLabel} size="sm" onClick={onDismiss} className="-m-1" />}
    </div>
  );
}
