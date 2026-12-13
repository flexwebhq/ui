import type { App } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { appIcon } from "./appIcon";

export type RailProps = {
  /** Apps the user may see. Already filtered by the ACL: the rail never checks permissions. */
  apps: App[];
  activeAppId?: string;
  /** `vertical` icon column (desktop, tablet); `horizontal` is the mobile bottom navigation. */
  orientation?: "vertical" | "horizontal";
  /** Accessible name of the navigation. */
  label: string;
  onSelect?: (appId: string) => void;
  /** Renders links instead of buttons. */
  hrefFor?: (app: App) => string;
  className?: string;
};

/** The app switcher: one item per visible app, icon only (vertical) or icon above a short label (horizontal). */
export function Rail({ apps, activeAppId, orientation = "vertical", label, onSelect, hrefFor, className }: RailProps) {
  const horizontal = orientation === "horizontal";
  return (
    <nav aria-label={label} data-slot="rail" data-orientation={orientation} className={className}>
      <ul className={cn("flex gap-1", horizontal ? "flex-row" : "flex-col items-center")}>
        {apps.map((app) => {
          const active = app.id === activeAppId;
          const props = {
            "aria-current": active ? ("page" as const) : undefined,
            title: horizontal ? undefined : app.name,
            onClick: () => onSelect?.(app.id),
            className: cn(
              "flex items-center justify-center rounded-md text-sm font-medium hover:bg-field",
              active ? "bg-accent-bg text-accent-ink" : "text-ink-2",
              horizontal ? "h-14 w-full flex-col gap-0.5 px-1" : "size-10",
            ),
          };
          const content = (
            <>
              <Icon icon={appIcon(app.icon)} size="lg" />
              <span className={horizontal ? "max-w-full truncate text-xs" : "sr-only"}>{app.name}</span>
            </>
          );
          const href = hrefFor?.(app);
          return (
            <li key={app.id} className={horizontal ? "min-w-0 flex-1" : undefined}>
              {href ? (
                <a href={href} {...props}>{content}</a>
              ) : (
                <button type="button" {...props}>{content}</button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
