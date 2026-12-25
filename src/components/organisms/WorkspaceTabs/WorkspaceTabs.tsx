import type { App } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Tab } from "../../molecules/Tab/Tab";
import { appIcon } from "../Rail/appIcon";

export type WorkspaceTab = { id: string; appId: string; label: string; href?: string; dirty?: boolean };

/** Keeps only the tabs whose app is among the visible apps. */
export const visibleTabs = (tabs: WorkspaceTab[], apps: App[]): WorkspaceTab[] =>
  tabs.filter((tab) => apps.some((app) => app.id === tab.appId));

export type WorkspaceTabsProps = {
  tabs: WorkspaceTab[];
  /** Visible apps. Tabs of any other app are not rendered. */
  apps: App[];
  activeTabId?: string;
  /** Accessible name of the navigation. */
  label: string;
  onSelect?: (id: string) => void;
  onClose?: (id: string) => void;
  /** Accessible name of each close button; required with `onClose`. */
  closeLabel?: string;
  dirtyLabel?: string;
  className?: string;
};

/** The open workspace tabs, horizontally scrollable. */
export function WorkspaceTabs({ tabs, apps, activeTabId, label, onSelect, onClose, closeLabel = "", dirtyLabel, className }: WorkspaceTabsProps) {
  return (
    <nav aria-label={label} data-slot="workspace-tabs" className={className}>
      <ul className={cn("flex gap-1 overflow-x-auto p-1")}>
        {visibleTabs(tabs, apps).map((tab) => {
          const app = apps.find((item) => item.id === tab.appId)!;
          const shared = {
            label: tab.label,
            icon: appIcon(app.icon),
            href: tab.href,
            active: tab.id === activeTabId,
            dirty: tab.dirty,
            dirtyLabel,
            onClick: () => onSelect?.(tab.id),
            className: "shrink-0",
          };
          return (
            <li key={tab.id} className="shrink-0">
              {onClose ? <Tab {...shared} onClose={() => onClose(tab.id)} closeLabel={closeLabel} /> : <Tab {...shared} />}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
