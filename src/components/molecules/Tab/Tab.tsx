import { X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";

export type TabProps = {
  label: string;
  icon?: LucideIcon;
  /** Renders a link. Without it the tab is a button. */
  href?: string;
  /** The current tab: sets `aria-current="page"`. */
  active?: boolean;
  /** Unsaved changes: shows a dot. */
  dirty?: boolean;
  /** Hidden text for the dot, for example "Unsaved changes". */
  dirtyLabel?: string;
  onClick?: () => void;
  className?: string;
} & (
  | { onClose?: undefined; closeLabel?: undefined }
  | {
      /** Shows a close button next to the tab (a sibling, never nested). */
      onClose: () => void;
      /** Accessible name of the close button. */
      closeLabel: string;
    }
);

/**
 * One workspace tab. It renders no `<li>`: the organism wraps tabs in `<nav aria-label><ul>` and owns the list.
 */
export function Tab({ label, icon, href, active = false, dirty = false, dirtyLabel, onClick, onClose, closeLabel, className }: TabProps) {
  const content = (
    <>
      {icon && <Icon icon={icon} size="sm" />}
      <span className="truncate">{label}</span>
      {dirty && (
        <>
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent-ink" />
          {dirtyLabel && <span className="sr-only">{dirtyLabel}</span>}
        </>
      )}
    </>
  );
  const common = {
    "aria-current": active ? ("page" as const) : undefined,
    className: cn(
      "flex h-8 min-w-0 max-w-48 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium",
      active ? "bg-surface text-ink shadow-ring" : "text-ink-2 hover:bg-field",
    ),
  };
  return (
    <div data-slot="tab" data-active={active || undefined} className={cn("inline-flex items-center", className)}>
      {href ? (
        <a href={href} onClick={onClick} {...common}>
          {content}
        </a>
      ) : (
        <button type="button" onClick={onClick} {...common}>
          {content}
        </button>
      )}
      {onClose && <IconButton icon={X} label={closeLabel} size="sm" onClick={onClose} className="-ml-1" />}
    </div>
  );
}
