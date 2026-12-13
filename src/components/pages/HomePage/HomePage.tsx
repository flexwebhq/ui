import { Inbox, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import type { RoleId } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Heading } from "../../atoms/Heading/Heading";
import { Icon } from "../../atoms/Icon/Icon";
import { Text } from "../../atoms/Text/Text";
import { Alert } from "../../molecules/Alert/Alert";
import { EmptyState } from "../../molecules/EmptyState/EmptyState";
import { PendingItem, type PendingItemProps } from "../../molecules/PendingItem/PendingItem";
import { RoleBadge } from "../../molecules/RoleBadge/RoleBadge";
import { SectionHeader } from "../../molecules/SectionHeader/SectionHeader";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";

export type HomePageCopy = {
  /** Heading of the cards section, for example "Your apps". */
  cards: string;
  /** Heading of the pending section, for example "For today". */
  pending: string;
  /** Accessible name of the pending count, for example "3 pending". */
  pendingCount: (count: number) => string;
  noPending: string;
  loading: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
  emptyTitle: string;
  emptyDescription: string;
};

export type HomePageProps = {
  /** The greeting, the page's `<h1>`. */
  title: string;
  role: RoleId;
  /** The role's name in the user's language. */
  roleLabel: string;
  description?: string;
  /** `empty` is a new site with nothing installed. */
  status: "ready" | "loading" | "error" | "empty";
  pending: (PendingItemProps & { id: string })[];
  copy: HomePageCopy;
  /** The next step of the empty state, for example "Install an app" (only for who may install). */
  emptyAction?: ReactNode;
  onRetry?: () => void;
  /** The cards: `DashboardCard`s with `headingLevel={3}`. */
  children?: ReactNode;
  className?: string;
};

/**
 * The home of one role: greeting, role, the cards apps contribute and what is pending today. It renders inside the
 * workspace's `<main>`, never fetches and never checks permissions: it shows the cards and entries it is given, so an
 * app the user cannot see is simply absent.
 */
export function HomePage({
  title, role, roleLabel, description, status, pending, copy, emptyAction, onRetry, children, className,
}: HomePageProps) {
  let body: ReactNode;
  if (status === "loading")
    body = (
      <div className="grid gap-4 @2xl:grid-cols-2">
        <Skeleton label={copy.loading} lines={4} />
        <Skeleton label={copy.loading} lines={4} />
      </div>
    );
  else if (status === "error")
    body = (
      <div className="grid justify-items-start gap-3">
        <Alert tone="bad" title={copy.errorTitle}>
          {copy.errorBody}
        </Alert>
        {onRetry && (
          <Button onClick={onRetry}>
            <Icon icon={RefreshCw} />
            {copy.retry}
          </Button>
        )}
      </div>
    );
  else if (status === "empty")
    body = <EmptyState icon={Inbox} title={copy.emptyTitle} description={copy.emptyDescription} action={emptyAction} />;
  else
    body = (
      <>
        <section className="grid gap-3">
          <SectionHeader title={copy.cards} />
          <div className="@container">
            <div className="grid gap-4 @2xl:grid-cols-2">{children}</div>
          </div>
        </section>
        <section className="grid gap-3">
          <SectionHeader title={copy.pending} count={pending.length} countLabel={copy.pendingCount(pending.length)} />
          {pending.length === 0 ? (
            <Text tone="muted">{copy.noPending}</Text>
          ) : (
            <ul className="divide-y divide-line rounded-md bg-surface px-4 shadow-ring">
              {pending.map(({ id, ...item }) => (
                <PendingItem key={id} {...item} />
              ))}
            </ul>
          )}
        </section>
      </>
    );
  return (
    <div data-slot="home-page" data-status={status} className={cn("grid gap-6 p-6 @max-sm:p-4", className)}>
      <header className="grid gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <Heading level={1} size="xl">
            {title}
          </Heading>
          <RoleBadge role={role} label={roleLabel} />
        </div>
        {description && <Text tone="muted">{description}</Text>}
      </header>
      {body}
    </div>
  );
}
