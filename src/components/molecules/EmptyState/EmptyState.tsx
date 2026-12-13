import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Heading, type HeadingProps } from "../../atoms/Heading/Heading";
import { Icon } from "../../atoms/Icon/Icon";
import { Text } from "../../atoms/Text/Text";

export type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  /** The next step, usually one primary Button. */
  action?: ReactNode;
  /** Outline level of the title; pick it from where the empty state sits. */
  headingLevel?: HeadingProps["level"];
  className?: string;
};

/** What a list, page or panel shows when it has nothing yet (or no permission): why, and the next step. */
export function EmptyState({ icon, title, description, action, headingLevel = 2, className }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" className={cn("mx-auto grid max-w-sm justify-items-center gap-2 p-6 text-center", className)}>
      <span className="mb-1 grid size-10 place-items-center rounded-xl bg-inset text-ink-2">
        <Icon icon={icon} size="lg" />
      </span>
      <Heading level={headingLevel} size="lg">
        {title}
      </Heading>
      {description && <Text tone="muted">{description}</Text>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
