import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Badge, type BadgeProps } from "../../atoms/Badge/Badge";
import { Text } from "../../atoms/Text/Text";

export type AuditEntryProps = {
  /** Who acted. */
  actor: string;
  /** What happened, in one line. */
  summary: string;
  /** When, already formatted; `dateTime` is the machine value. */
  at: string;
  dateTime: string;
  category: { label: string; tone?: BadgeProps["tone"] };
  /** The mandatory reason of support actions such as "View as". */
  reason?: { label: string; text: string };
  /** Before and after of each changed field. */
  changes?: { field: string; before: string; after: string }[];
  changesLabel?: string;
  /** For example a "Details" button. */
  action?: ReactNode;
  className?: string;
};

/** One entry of an audit timeline: who did what and when, its retention category, the reason and the changes. Put several in an `<ol>`. */
export function AuditEntry({ actor, summary, at, dateTime, category, reason, changes, changesLabel, action, className }: AuditEntryProps) {
  return (
    <li data-slot="audit-entry" className={cn("relative grid gap-1 border-l-2 border-line py-2 pl-4", className)}>
      <span aria-hidden className="absolute top-3.5 -left-[5px] size-2 rounded-full bg-ink-2" />
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Text as="span" size="sm" weight="semibold">{actor}</Text>
        <Text as="span" size="sm">{summary}</Text>
        <Badge tone={category.tone ?? "neutral"}>{category.label}</Badge>
        {action && <span className="ml-auto">{action}</span>}
      </div>
      <Text as="span" size="xs" tone="muted"><time dateTime={dateTime}>{at}</time></Text>
      {reason && <Text as="p" size="sm" tone="muted">{`${reason.label}: ${reason.text}`}</Text>}
      {changes && changes.length > 0 && (
        <dl aria-label={changesLabel} className="grid gap-0.5 text-sm text-ink-2">
          {changes.map((change) => (
            <div key={change.field} className="flex flex-wrap gap-1">
              <dt className="font-medium text-ink">{change.field}:</dt>
              <dd><del>{change.before}</del> → <ins className="no-underline">{change.after}</ins></dd>
            </div>
          ))}
        </dl>
      )}
    </li>
  );
}
