import { FileQuestion, Lock } from "lucide-react";
import type { App } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Heading } from "../../atoms/Heading/Heading";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { MenuItem } from "../../molecules/MenuItem/MenuItem";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";
import { appIcon } from "../Rail/appIcon";

export type SidebarCopy = {
  /** Accessible name of the navigation. */
  label: string;
  loading: string;
  emptyTitle: string;
  emptyDescription?: string;
  noPermissionTitle: string;
  noPermissionDescription?: string;
};

export type SidebarProps = {
  /** The active app, already filtered by the ACL. Undefined means the user has no access to it. */
  app?: App;
  activeEntryId?: string;
  /** Icon-only variant; every item shows the app icon. */
  collapsed?: boolean;
  loading?: boolean;
  copy: SidebarCopy;
  onSelect?: (entryId: string) => void;
  className?: string;
};

/** The menu of the active app: its name and one MenuItem per entry, with loading, empty and no-permission states. */
export function Sidebar({ app, activeEntryId, collapsed = false, loading = false, copy, onSelect, className }: SidebarProps) {
  let body;
  if (loading) body = <Skeleton label={copy.loading} lines={5} className="p-3" />;
  else if (!app) body = <EmptyState icon={Lock} title={copy.noPermissionTitle} description={copy.noPermissionDescription} headingLevel={3} />;
  else if (app.menu.length === 0) body = <EmptyState icon={FileQuestion} title={copy.emptyTitle} description={copy.emptyDescription} headingLevel={3} />;
  else
    body = (
      <ul className="grid gap-0.5">
        {app.menu.map((entry) => (
          <li key={entry.id} className={collapsed ? "grid justify-items-center" : undefined}>
            <MenuItem
              label={entry.label}
              icon={appIcon(app.icon)}
              href={entry.path}
              active={entry.id === activeEntryId}
              collapsed={collapsed}
              onClick={onSelect && (() => onSelect(entry.id))}
            />
          </li>
        ))}
      </ul>
    );
  return (
    <nav aria-label={copy.label} data-slot="sidebar" className={cn("grid content-start gap-2 p-2", collapsed ? "w-14" : "w-60", className)}>
      {app && !loading && !collapsed && (
        <Heading level={2} size="base" className="px-2.5 py-1">
          {app.name}
        </Heading>
      )}
      {body}
    </nav>
  );
}
