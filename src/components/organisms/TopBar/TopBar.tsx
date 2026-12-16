import { Bell, FlaskConical, GitPullRequestDraft, ListChecks, Loader, Moon, Rocket, Sparkles, Sun, Wrench, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { Site, User } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { UserChip } from "../../molecules/UserChip/UserChip";

type Environment = Site["environment"];

export type TopBarCopy = {
  /** Accessible name of the context chips group. */
  context: string;
  environment: Record<Environment, string>;
  changesets: (count: number) => string;
  jobs: (count: number) => string;
  agent: string;
  /** Accessible names of the mode toggle, by the mode it switches to. */
  toLight: string;
  toDark: string;
  notifications: (unread: number) => string;
  userMenu: string;
  profile: string;
  preferences: string;
  signOut: string;
};

export type TopBarProps = {
  siteName: string;
  environment: Environment;
  /** Pending changesets (staged edits not yet published). */
  pendingChanges: number;
  /** Running background jobs. */
  runningJobs: number;
  unreadNotifications: number;
  mode: "light" | "dark";
  /** Whether the agent is visible (side or lead mode); the agent button is a toggle. */
  agentOpen: boolean;
  /** Without a user the menu is left out (the rail shows the avatar instead). */
  user?: Pick<User, "name" | "avatarUrl">;
  /** Secondary line of the user, for example the role name. */
  detail?: string;
  copy: TopBarCopy;
  /** Extra context chips after the built-in ones, for example the current app or record. */
  context?: ReactNode;
  /** Controls before the chips, for example the mobile menu button. */
  leading?: ReactNode;
  /** Starts with the user menu open (stories). */
  defaultOpen?: boolean;
  onAgent?: () => void;
  onToggleMode?: () => void;
  onChangesets?: () => void;
  onNotifications?: () => void;
  className?: string;
};

const envs: Record<Environment, { icon: LucideIcon; dot: string }> = {
  production: { icon: Rocket, dot: "bg-bad" },
  staging: { icon: FlaskConical, dot: "bg-accent-ink" },
  development: { icon: Wrench, dot: "bg-ok" },
};

const chip = "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-medium text-ink-2";

/**
 * The workspace header, a rounded card. Left: context chips (site, environment, pending changesets, running jobs and any
 * extra context). Right: global actions (agent, light/dark, notifications with an unread dot) and the user menu. Below
 * `@xl` the chip texts hide and the icons keep their accessible names.
 */
export function TopBar({
  siteName, environment, pendingChanges, runningJobs, unreadNotifications, mode, agentOpen, user, detail, copy, context, leading,
  defaultOpen = false, onAgent, onToggleMode, onChangesets, onNotifications, className,
}: TopBarProps) {
  const [open, setOpen] = useState(defaultOpen);
  const menuId = useId();
  const env = envs[environment];
  const changesets = copy.changesets(pendingChanges);
  const jobs = copy.jobs(runningJobs);
  const notifications = copy.notifications(unreadNotifications);
  const item = "flex h-9 items-center rounded-md px-3 text-sm font-medium text-ink hover:bg-field";
  return (
    <div data-slot="top-bar" className={cn("@container w-full rounded-xl bg-surface shadow-ring", className)}>
      <div className="flex h-12 items-center gap-2 px-2">
        {leading}
        <div role="group" aria-label={copy.context} className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
          <strong className="min-w-0 truncate px-1.5 text-sm text-ink">{siteName}</strong>
          <span className={chip} data-environment={environment} title={copy.environment[environment]}>
            <span aria-hidden className={cn("size-1.5 rounded-full", env.dot)} />
            <Icon icon={env.icon} className="@xl:hidden" />
            <span className="@max-xl:sr-only">{copy.environment[environment]}</span>
          </span>
          <button type="button" className={cn(chip, "cursor-pointer hover:bg-field")} title={changesets} onClick={onChangesets}>
            <Icon icon={GitPullRequestDraft} />
            <span className="@max-xl:sr-only">{changesets}</span>
          </button>
          <span className={chip} title={jobs} data-jobs={runningJobs}>
            <Icon icon={runningJobs > 0 ? Loader : ListChecks} className={cn(runningJobs > 0 && "motion-safe:animate-spin")} />
            <span className="@max-xl:sr-only">{jobs}</span>
          </span>
          {context}
        </div>
        <Button variant={agentOpen ? "secondary" : "ghost"} size="sm" aria-pressed={agentOpen} aria-label={copy.agent} onClick={onAgent}>
          <Icon icon={Sparkles} />
          <span className="@max-md:hidden">{copy.agent}</span>
        </Button>
        <IconButton icon={mode === "dark" ? Sun : Moon} label={mode === "dark" ? copy.toLight : copy.toDark} onClick={onToggleMode} />
        <span className="relative inline-flex" data-unread={unreadNotifications}>
          <IconButton icon={Bell} label={notifications} onClick={onNotifications} />
          {unreadNotifications > 0 && <span aria-hidden className="pointer-events-none absolute top-1.5 right-1.5 size-2 rounded-full bg-accent-ink ring-2 ring-surface" />}
        </span>
        {user && (
          <div className="relative" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((value) => !value)}
              className="inline-flex cursor-pointer items-center rounded-md p-1 hover:bg-field"
            >
              <UserChip name={user.name} detail={detail} avatarUrl={user.avatarUrl} className="@max-3xl:[&>span:last-child]:sr-only" />
            </button>
            {open && (
              <ul id={menuId} aria-label={copy.userMenu} className="absolute right-0 z-10 mt-1 grid w-48 gap-0.5 rounded-md bg-surface p-1 shadow-soft">
                <li>
                  <a href="/account/profile" className={item}>
                    {copy.profile}
                  </a>
                </li>
                <li>
                  <a href="/account/preferences" className={item}>
                    {copy.preferences}
                  </a>
                </li>
                <li>
                  <button type="button" className={cn(item, "w-full cursor-pointer text-left")}>
                    {copy.signOut}
                  </button>
                </li>
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
