import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { Text } from "../../atoms/Text/Text";

export type StatTileProps = {
  label: string;
  /** Already formatted for the user's language, or a count. */
  value: string | number;
  /** One short line of context, for example "2 expire this week". */
  hint?: string;
  icon?: LucideIcon;
  /** Links the tile to the list behind the number. */
  href?: string;
  className?: string;
};

/** One number worth a glance: a label, its value and an optional hint. With `href` the whole tile is a link. */
export function StatTile({ label, value, hint, icon, href, className }: StatTileProps) {
  const body = (
    <>
      <dl className="grid gap-1">
        <dt className="flex items-center gap-1.5 text-sm text-ink-2">
          {icon && <Icon icon={icon} size="sm" />}
          {label}
        </dt>
        <dd className="text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</dd>
      </dl>
      {hint && (
        <Text size="xs" tone="muted" className="mt-1">
          {hint}
        </Text>
      )}
    </>
  );
  const box = cn("block rounded-md bg-surface p-4 shadow-ring", className);
  return href ? (
    <a data-slot="stat-tile" href={href} aria-label={`${label}: ${value}`} className={cn(box, "hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent-ink")}>
      {body}
    </a>
  ) : (
    <div data-slot="stat-tile" className={box}>
      {body}
    </div>
  );
}
