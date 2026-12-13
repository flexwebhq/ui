import { BotOff, CircleDot, FlaskConical, GitPullRequestDraft, ListChecks, Loader, Rocket, Wrench, type LucideIcon } from "lucide-react";
import type { Site } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Badge } from "../../atoms/Badge/Badge";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";

export type AgentStatus = "idle" | "working" | "offline";
type Environment = Site["environment"];

export type BottomBarCopy = {
  /** Accessible name of the status region. */
  label: string;
  environment: Record<Environment, string>;
  pending: (count: number) => string;
  tasks: (count: number) => string;
  agent: Record<AgentStatus, string>;
};

export type BottomBarProps = {
  environment: Environment;
  pendingChanges: number;
  runningTasks: number;
  agent: AgentStatus;
  copy: BottomBarCopy;
  onPendingClick?: () => void;
  className?: string;
};

const envs: Record<Environment, { icon: LucideIcon; tone: "bad" | "accent" | "ok" }> = {
  production: { icon: Rocket, tone: "bad" },
  staging: { icon: FlaskConical, tone: "accent" },
  development: { icon: Wrench, tone: "ok" },
};
const agents: Record<AgentStatus, LucideIcon> = { idle: CircleDot, working: Loader, offline: BotOff };

/**
 * The workspace status bar. It is a labelled `region` rather than a `footer`, so it never adds a second
 * `contentinfo` landmark inside the shell. Below `@md` the texts hide and the icons keep their accessible names.
 */
export function BottomBar({ environment, pendingChanges, runningTasks, agent, copy, onPendingClick, className }: BottomBarProps) {
  const env = envs[environment];
  const pending = copy.pending(pendingChanges);
  const tasks = copy.tasks(runningTasks);
  const status = copy.agent[agent];
  return (
    <div role="region" aria-label={copy.label} data-slot="bottom-bar" className={cn("@container w-full bg-surface shadow-ring", className)}>
      <div className="flex h-9 items-center gap-3 px-3 text-xs text-ink-2">
        <Badge tone={env.tone} data-environment={environment}>
          <Icon icon={env.icon} />
          {copy.environment[environment]}
        </Badge>
        <Button variant="ghost" size="sm" aria-label={pending} title={pending} onClick={onPendingClick} className="px-1.5 text-xs text-ink-2">
          <Icon icon={GitPullRequestDraft} />
          <span className="@max-md:sr-only">{pending}</span>
        </Button>
        <span className="inline-flex items-center gap-1.5" title={tasks}>
          <Icon icon={ListChecks} />
          <span className="@max-md:sr-only">{tasks}</span>
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5" title={status} data-agent={agent}>
          <Icon icon={agents[agent]} className={cn(agent === "working" && "motion-safe:animate-spin")} />
          <span className="@max-md:sr-only">{status}</span>
        </span>
      </div>
    </div>
  );
}
