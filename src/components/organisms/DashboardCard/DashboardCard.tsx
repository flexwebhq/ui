import { Lock, RefreshCw } from "lucide-react";
import { useId, type ReactNode } from "react";
import type { AppIcon } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Heading, type HeadingProps } from "../../atoms/Heading/Heading";
import { Icon } from "../../atoms/Icon/Icon";
import { Text } from "../../atoms/Text/Text";
import { Alert } from "../../molecules/Alert/Alert";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";
import { appIcon } from "../Rail/appIcon";

export type DashboardCardCopy = {
  loading: string;
  errorTitle: string;
  retry: string;
  /** The card's data call answered 403: the app is visible but this data is not. */
  forbiddenTitle: string;
  forbiddenDescription?: string;
};

export type DashboardCardProps = {
  /** The app that contributes the card. The home only places cards of visible apps, so there is no ghost app. */
  appName: string;
  appIcon?: AppIcon;
  title: string;
  status: "ready" | "loading" | "error" | "forbidden";
  copy: DashboardCardCopy;
  /** A link or button in the header, for example "See all". */
  action?: ReactNode;
  onRetry?: () => void;
  headingLevel?: HeadingProps["level"];
  /** The app's content, shown only when `status` is `ready`. */
  children?: ReactNode;
  className?: string;
};

/**
 * The slot an app fills on the home: its name and icon, a title and its content. The card owns its own loading,
 * error and 403 states, so one failing app never breaks the page and a forbidden data call degrades instead of leaking.
 */
export function DashboardCard({
  appName, appIcon: icon, title, status, copy, action, onRetry, headingLevel = 2, children, className,
}: DashboardCardProps) {
  const titleId = useId();
  let body: ReactNode = children;
  if (status === "loading") body = <Skeleton label={copy.loading} lines={3} />;
  else if (status === "error")
    body = (
      <div className="grid justify-items-start gap-2">
        <Alert tone="bad" title={copy.errorTitle} />
        {onRetry && (
          <Button size="sm" onClick={onRetry}>
            <Icon icon={RefreshCw} />
            {copy.retry}
          </Button>
        )}
      </div>
    );
  else if (status === "forbidden")
    body = (
      <div className="flex items-start gap-2 rounded-md bg-inset p-3">
        <Icon icon={Lock} className="mt-0.5 text-ink-2" />
        <div className="grid gap-0.5">
          <Text size="sm" weight="medium">
            {copy.forbiddenTitle}
          </Text>
          {copy.forbiddenDescription && (
            <Text size="sm" tone="muted">
              {copy.forbiddenDescription}
            </Text>
          )}
        </div>
      </div>
    );
  return (
    <section
      data-slot="dashboard-card"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn("flex min-w-0 flex-col gap-3 rounded-md bg-surface p-4 shadow-ring", className)}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="grid min-w-0 gap-0.5">
          <Text as="span" size="xs" tone="muted" className="flex items-center gap-1.5">
            {icon && <Icon icon={appIcon(icon)} size="sm" />}
            {appName}
          </Text>
          <Heading level={headingLevel} size="base" id={titleId}>
            {title}
          </Heading>
        </div>
        {action && status === "ready" && <div className="shrink-0 text-sm">{action}</div>}
      </header>
      <div className="min-w-0">{body}</div>
    </section>
  );
}
