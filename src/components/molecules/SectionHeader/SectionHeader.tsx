import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "../../atoms/Badge/Badge";
import { Heading, type HeadingProps } from "../../atoms/Heading/Heading";
import { Text } from "../../atoms/Text/Text";

export type SectionHeaderProps = {
  title: string;
  /** Outline level; pick it from where the section sits. */
  level?: HeadingProps["level"];
  description?: string;
  /** A count next to the title; `countLabel` says what it counts ("4 pending"). */
  count?: number;
  countLabel?: string;
  /** One link or button on the right, for example "See all". */
  action?: ReactNode;
  className?: string;
};

/** The title row of a page section or card: heading, optional count and description, one action on the right. */
export function SectionHeader({ title, level = 2, description, count, countLabel, action, className }: SectionHeaderProps) {
  return (
    <div data-slot="section-header" className={cn("flex items-start justify-between gap-3", className)}>
      <div className="grid min-w-0 gap-0.5">
        <div className="flex items-center gap-2">
          <Heading level={level} size="base">
            {title}
          </Heading>
          {count !== undefined && (
            <Badge aria-label={countLabel} tone="accent">
              {count}
            </Badge>
          )}
        </div>
        {description && (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        )}
      </div>
      {action && <div className="shrink-0 text-sm">{action}</div>}
    </div>
  );
}
