import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, type BadgeProps } from "../../atoms/Badge/Badge";
import { Icon } from "../../atoms/Icon/Icon";
import { Text } from "../../atoms/Text/Text";

export type PendingItemProps = {
  title: string;
  /** Who and when, for example "Bruno Díaz · 2 h ago". */
  meta?: string;
  icon?: LucideIcon;
  /** A word for its state; the word carries the meaning, the tone only supports it. */
  status?: { label: string; tone?: BadgeProps["tone"] };
  href?: string;
  className?: string;
};

/** One row of a pending list (changes to review, agent tasks, invitations). Render it inside a `<ul>`. */
export function PendingItem({ title, meta, icon, status, href, className }: PendingItemProps) {
  return (
    <li data-slot="pending-item" className={cn("flex items-center gap-3 py-2", className)}>
      {icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-inset text-ink-2">
          <Icon icon={icon} />
        </span>
      )}
      <div className="grid min-w-0 flex-1">
        {href ? (
          <a href={href} className="truncate text-base font-medium text-ink hover:underline focus-visible:outline-2 focus-visible:outline-accent-ink">
            {title}
          </a>
        ) : (
          <Text weight="medium" className="truncate">
            {title}
          </Text>
        )}
        {meta && (
          <Text size="xs" tone="muted" className="truncate">
            {meta}
          </Text>
        )}
      </div>
      {status && <Badge tone={status.tone}>{status.label}</Badge>}
    </li>
  );
}
