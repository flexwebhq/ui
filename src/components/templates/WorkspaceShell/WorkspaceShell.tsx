import { Menu, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { App, Site, User } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { AgentCanvas, type AgentCanvasCopy, type AgentChange } from "../../organisms/AgentCanvas/AgentCanvas";
import { AgentPanel, type AgentMessage, type AgentPanelCopy } from "../../organisms/AgentPanel/AgentPanel";
import { Rail, type RailCopy } from "../../organisms/Rail/Rail";
import { Sidebar, type SidebarCopy } from "../../organisms/Sidebar/Sidebar";
import { TopBar, type TopBarCopy } from "../../organisms/TopBar/TopBar";
import { WorkspaceTabs, type WorkspaceTab } from "../../organisms/WorkspaceTabs/WorkspaceTabs";

export type WorkspaceShellCopy = {
  /** Accessible name of the app switcher navigation. */
  rail: string;
  /** Accessible name of the tabs navigation. */
  tabs: string;
  /** Accessible name of the sidebar navigation, given the active app name (undefined without permission). */
  menuLabel: (appName?: string) => string;
  openMenu: string;
  closeMenu: string;
  /** Logo, collapse, settings, organization, help and the user menu of the rail. */
  railChrome: Omit<RailCopy, "collapse" | "expand" | keyof TopBarCopy>;
  collapseMenu: string;
  expandMenu: string;
  sidebar: SidebarCopy;
  topBar: TopBarCopy;
  agent: AgentPanelCopy;
  /** Copy of the lead-mode canvas. */
  canvas: AgentCanvasCopy;
};

export type AgentMode = "closed" | "side" | "lead";

export type WorkspaceShellProps = {
  /** Visible apps, already filtered by the ACL. The shell never checks permissions: rail, sidebar and tabs follow this list. */
  apps: App[];
  activeAppId: string;
  /** App ids by group; the rail separates groups with spacing. */
  appGroups?: string[][];
  /** Brand mark at the top of the rail; defaults to the Flexweb mark. */
  logo?: ReactNode;
  activeEntryId?: string;
  tabs: WorkspaceTab[];
  activeTabId?: string;
  user: Pick<User, "name" | "avatarUrl">;
  userDetail?: string;
  site: Pick<Site, "name" | "environment">;
  /** Context chips of the top bar. */
  pendingChanges: number;
  runningJobs: number;
  unreadNotifications: number;
  mode: "light" | "dark";
  onToggleMode?: () => void;
  /** Initial agent mode: a floating pill (`closed`), a pushing right panel (`side`) or the conversation leading with the app as canvas (`lead`). */
  defaultAgentMode?: AgentMode;
  /** The agent is working: shows its status in the panel. */
  agentWorking?: boolean;
  /** Changes the agent proposes, previewed as diffs in the lead-mode canvas. */
  canvasChanges?: AgentChange[];
  onApproveChanges?: () => void;
  onDiscardChanges?: () => void;
  agentMessages: AgentMessage[];
  copy: WorkspaceShellCopy;
  /** Shows the sidebar skeleton. */
  loading?: boolean;
  /** Starts with the sidebar collapsed to icons (tablet). */
  defaultCollapsed?: boolean;
  /** Starts with the mobile drawer open (stories). */
  defaultDrawerOpen?: boolean;
  /** A strip under the top bar, for example a staging banner. */
  banner?: ReactNode;
  onSelectApp?: (appId: string) => void;
  /** The page content, inside the only `<main>`. */
  children: ReactNode;
  className?: string;
};

/**
 * The workspace: top bar card (context chips and global actions), app rail, active app menu, tabs, content and agent panel. At `@3xl` and above the
 * rail is a column beside the sidebar; below it the rail is the bottom navigation and the sidebar a drawer. Layout follows
 * the shell's own width (container queries), not the window.
 *
 * The agent has three modes of one conversation: `closed` (floating pill), `side` (right panel that pushes the content) and `lead` (the conversation
 * is the wide left column, the app view a canvas on the right). The TopBar button and ⌘L / Ctrl+L toggle closed and the last open mode.
 */
export function WorkspaceShell({
  apps, activeAppId, appGroups, logo, activeEntryId, tabs, activeTabId, user, userDetail, site, pendingChanges, runningJobs,
  unreadNotifications, mode, onToggleMode, defaultAgentMode = "closed", agentWorking = false, canvasChanges, onApproveChanges, onDiscardChanges, agentMessages, copy, loading = false, defaultCollapsed = false, defaultDrawerOpen = false, banner, onSelectApp, children, className,
}: WorkspaceShellProps) {
  const [drawer, setDrawer] = useState(defaultDrawerOpen);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [agentMode, setAgentMode] = useState<AgentMode>(defaultAgentMode);
  const lastOpen = useRef<"side" | "lead">(defaultAgentMode === "lead" ? "lead" : "side");
  const agentOpen = agentMode !== "closed";
  const toggleAgent = useCallback(() => {
    setAgentMode((current) => (current === "closed" ? lastOpen.current : "closed"));
  }, []);
  const switchMode = () => {
    const next = agentMode === "lead" ? "side" : "lead";
    lastOpen.current = next;
    setAgentMode(next);
  };
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        toggleAgent();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [toggleAgent]);
  const sidebarId = useId();
  const app = apps.find((item) => item.id === activeAppId);
  const lead = agentMode === "lead";
  const panel = agentOpen ? (agentWorking ? "working" : "open") : "closed";
  const actions = (
    <IconButton icon={drawer ? X : Menu} label={drawer ? copy.closeMenu : copy.openMenu} aria-expanded={drawer} aria-controls={sidebarId} onClick={() => setDrawer(!drawer)} className="@3xl:hidden" />
  );
  const mark = logo ?? (
    <span role="img" aria-label="Flexweb" className="flex size-8 items-center justify-center rounded-md bg-ink text-sm font-semibold text-page">
      F
    </span>
  );
  const rail = { apps, activeAppId, label: copy.rail, onSelect: onSelectApp };
  return (
    <div data-slot="workspace-shell" data-agent-mode={agentMode} className={cn("@container/shell relative isolate flex h-full min-h-0 overflow-hidden bg-page text-ink", className)}>
      <Rail
        {...rail}
        groups={appGroups}
        chrome={{
          copy: { ...copy.railChrome, ...copy.topBar, collapse: copy.collapseMenu, expand: copy.expandMenu },
          logo: mark,
          user,
          userDetail,
          collapsed,
          onToggleCollapse: () => setCollapsed(!collapsed),
          controls: sidebarId,
        }}
        className="p-2 @max-3xl:hidden"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="p-2 pb-0 @3xl:pl-0">
          <TopBar
            siteName={site.name}
            environment={site.environment}
            pendingChanges={pendingChanges}
            runningJobs={runningJobs}
            unreadNotifications={unreadNotifications}
            mode={mode}
            agentOpen={agentOpen}
            user={user}
            detail={userDetail}
            userMenuClassName="@3xl/shell:hidden"
            copy={copy.topBar}
            leading={actions}
            onAgent={toggleAgent}
            onToggleMode={onToggleMode}
          />
          {banner}
        </header>
        <div className="relative flex min-h-0 flex-1">
          <div id={sidebarId} className={cn("@max-3xl:absolute @max-3xl:inset-y-0 @max-3xl:left-0 @max-3xl:z-20 @max-3xl:bg-surface @max-3xl:shadow-soft", !drawer && "@max-3xl:hidden")}>
            <Sidebar app={app} activeEntryId={activeEntryId} collapsed={collapsed && !drawer} loading={loading} copy={{ ...copy.sidebar, label: copy.menuLabel(app?.name) }} />
          </div>
          <div className={cn("flex min-w-0 flex-col", lead ? "flex-1 @3xl:order-2 @3xl:flex-[2]" : "flex-1 @3xl:order-1")}>
            <WorkspaceTabs tabs={tabs} apps={apps} activeTabId={activeTabId} label={copy.tabs} />
            <main tabIndex={0} className="min-h-0 flex-1 overflow-auto">
              <AgentCanvas copy={copy.canvas} bare={!lead} changes={canvasChanges} onApprove={onApproveChanges} onDiscard={onDiscardChanges}>
                {children}
              </AgentCanvas>
            </main>
          </div>
          <AgentPanel
            state={panel}
            mode={lead ? "lead" : "side"}
            messages={agentMessages}
            copy={copy.agent}
            onToggle={toggleAgent}
            onModeSwitch={switchMode}
            className={cn(
              panel === "closed" && "absolute right-4 bottom-4 z-10",
              panel !== "closed" && "@max-3xl:absolute @max-3xl:inset-y-0 @max-3xl:right-0 @max-3xl:z-20 @max-3xl:shadow-soft",
              // Lead: the conversation is the wide left column (before the canvas); below `@3xl` it covers the whole body.
              lead && "@max-3xl:w-full @3xl:order-1 @3xl:w-auto @3xl:flex-[3]",
              panel !== "closed" && !lead && "@3xl:order-2",
            )}
          />
        </div>
        <Rail {...rail} orientation="horizontal" className="bg-surface shadow-ring @3xl:hidden" />
      </div>
    </div>
  );
}
