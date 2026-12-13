import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "../../atoms/Badge/Badge";
import { Icon } from "../../atoms/Icon/Icon";

export type MenuItemProps = {
  label: string;
  icon?: LucideIcon;
  /** Renders a link. Without it the item is a button. */
  href?: string;
  /** The current page: sets `aria-current="page"` and the accent style. */
  active?: boolean;
  /** A count or short text shown at the end. */
  badge?: ReactNode;
  /** Icon only: the label stays for assistive technology and becomes the tooltip. */
  collapsed?: boolean;
  onClick?: () => void;
  className?: string;
};

/** One entry of the sidebar or a menu: icon, label and an optional badge. */
export function MenuItem({ label, icon, href, active = false, badge, collapsed = false, onClick, className }: MenuItemProps) {
  const classes = cn(
    "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm font-medium",
    "hover:bg-field",
    active ? "bg-accent-bg text-accent-ink" : "text-ink-2",
    collapsed && "w-9 justify-center px-0",
    className,
  );
  const content = (
    <>
      {icon && <Icon icon={icon} />}
      <span className={cn("min-w-0 flex-1 truncate text-left", collapsed && "sr-only")}>{label}</span>
      {badge != null && !collapsed && <Badge tone={active ? "solid" : "neutral"}>{badge}</Badge>}
    </>
  );
  const common = {
    "data-slot": "menu-item",
    "aria-current": active ? ("page" as const) : undefined,
    title: collapsed ? label : undefined,
    className: classes,
  };
  return href ? (
    <a href={href} onClick={onClick} {...common}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} {...common}>
      {content}
    </button>
  );
}
