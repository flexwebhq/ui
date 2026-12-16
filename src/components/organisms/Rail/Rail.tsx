import { Building2, CircleHelp, PanelLeftClose, PanelLeftOpen, Settings, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { App, User } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { UserMenu, type UserMenuCopy } from "../../molecules/UserMenu/UserMenu";
import { appIcon } from "./appIcon";

export type RailCopy = UserMenuCopy & {
  /** Accessible name of the bottom navigation (settings, organization, help). */
  workspace: string;
  settings: string;
  organization: string;
  help: string;
  collapse: string;
  expand: string;
};

export type RailProps = {
  /** Apps the user may see. Already filtered by the ACL: the rail never checks permissions. */
  apps: App[];
  activeAppId?: string;
  /** `vertical` icon column (desktop, tablet); `horizontal` is the mobile bottom navigation. */
  orientation?: "vertical" | "horizontal";
  /** Accessible name of the apps navigation. */
  label: string;
  /** App ids by group; the vertical rail separates groups with spacing. Apps in no group form a last group. */
  groups?: string[][];
  onSelect?: (appId: string) => void;
  /** Renders links instead of buttons. */
  hrefFor?: (app: App) => string;
  /**
   * The vertical rail's chrome: logo and collapse on top; settings, organization, help and the user menu at the bottom.
   * Without it the rail is only the apps navigation.
   */
  chrome?: {
    copy: RailCopy;
    logo: ReactNode;
    user: Pick<User, "name" | "avatarUrl">;
    /** Secondary line of the user, for example the role name. */
    userDetail?: string;
    /** Whether the secondary sidebar is collapsed; with `onToggleCollapse` it shows the collapse button. */
    collapsed?: boolean;
    onToggleCollapse?: () => void;
    /** Id of the element the collapse button controls. */
    controls?: string;
    /** Starts with the user menu open (stories). */
    defaultUserMenuOpen?: boolean;
  };
  className?: string;
};

/** Splits the apps into the given groups, in rail order; empty groups are dropped. */
export function groupApps(apps: App[], groups: string[][] = []): App[][] {
  const grouped = groups.map((ids) => apps.filter((app) => ids.includes(app.id)));
  const rest = apps.filter((app) => !groups.some((ids) => ids.includes(app.id)));
  return [...grouped, rest].filter((group) => group.length > 0);
}

const square = "flex size-10 items-center justify-center rounded-md text-ink-2 hover:bg-field hover:text-ink";

/**
 * The app switcher. Vertical: icons without visible labels (the name is the accessible name and tooltip), grouped by
 * spacing, the active one on a grey background; with `chrome`, the logo and collapse button on top and settings,
 * organization, help and the avatar menu at the bottom. Horizontal: the mobile bottom navigation, icon above a label.
 */
export function Rail({ apps, activeAppId, orientation = "vertical", label, groups, onSelect, hrefFor, chrome, className }: RailProps) {
  const horizontal = orientation === "horizontal";
  const item = (app: App) => {
    const active = app.id === activeAppId;
    const props = {
      "aria-current": active ? ("page" as const) : undefined,
      title: horizontal ? undefined : app.name,
      onClick: () => onSelect?.(app.id),
      className: cn(
        "flex items-center justify-center rounded-md text-sm font-medium hover:bg-field",
        active ? "bg-field text-ink" : "text-ink-2",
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
        {href ? <a href={href} {...props}>{content}</a> : <button type="button" {...props}>{content}</button>}
      </li>
    );
  };
  const nav = (
    <nav aria-label={label} data-slot={chrome ? undefined : "rail"} data-orientation={orientation} className={chrome ? "min-h-0 flex-1 overflow-y-auto" : className}>
      {horizontal ? (
        <ul className="flex flex-row gap-1">{apps.map(item)}</ul>
      ) : (
        <div className="flex flex-col items-center gap-4">
          {groupApps(apps, groups).map((group, index) => (
            <ul key={index} data-group={index} className="flex flex-col items-center gap-1">
              {group.map(item)}
            </ul>
          ))}
        </div>
      )}
    </nav>
  );
  if (!chrome || horizontal) return nav;
  const { copy } = chrome;
  const links: [string, string, LucideIcon][] = [
    ["/settings", copy.settings, Settings],
    ["/organization", copy.organization, Building2],
    ["/help", copy.help, CircleHelp],
  ];
  return (
    <div data-slot="rail" data-orientation="vertical" className={cn("flex h-full flex-col items-center gap-4", className)}>
      <div className="flex flex-col items-center gap-1">
        <span className="flex size-10 items-center justify-center">{chrome.logo}</span>
        {chrome.onToggleCollapse && (
          <IconButton
            icon={chrome.collapsed ? PanelLeftOpen : PanelLeftClose}
            label={chrome.collapsed ? copy.expand : copy.collapse}
            aria-expanded={!chrome.collapsed}
            aria-controls={chrome.controls}
            onClick={chrome.onToggleCollapse}
            className="size-10"
          />
        )}
      </div>
      {nav}
      <nav aria-label={copy.workspace}>
        <ul className="flex flex-col items-center gap-1">
          {links.map(([href, name, icon]) => (
            <li key={href}>
              <a href={href} aria-label={name} title={name} className={square}>
                <Icon icon={icon} size="lg" />
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <UserMenu user={chrome.user} detail={chrome.userDetail} copy={copy} compact placement="beside" defaultOpen={chrome.defaultUserMenuOpen} />
    </div>
  );
}
