import { CircleAlert, CircleCheck, Info, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";

export type BannerTone = "info" | "ok" | "bad";

const tones: Record<BannerTone, { icon: LucideIcon; color: string; edge: string }> = {
  info: { icon: Info, color: "text-accent-ink", edge: "border-accent-ink" },
  ok: { icon: CircleCheck, color: "text-ok", edge: "border-ok" },
  bad: { icon: CircleAlert, color: "text-bad", edge: "border-bad" },
};

export type BannerProps = {
  tone?: BannerTone;
  /** The message. */
  children: ReactNode;
  /** An optional action, for example a button or link. */
  action?: ReactNode;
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

/** A full-width strip at the top of the workspace, for example "You are on staging". Errors use `role="alert"`. */
export function Banner({ tone = "info", children, action, onDismiss, dismissLabel, className }: BannerProps) {
  const { icon, color, edge } = tones[tone];
  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      data-slot="banner"
      data-tone={tone}
      className={cn("flex w-full items-center gap-2.5 border-b-2 bg-surface px-4 py-2 text-sm text-ink", edge, className)}
    >
      <Icon icon={icon} className={color} />
      <div className="min-w-0 flex-1 font-medium">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
      {onDismiss && <IconButton icon={X} label={dismissLabel} size="sm" onClick={onDismiss} />}
    </div>
  );
}
