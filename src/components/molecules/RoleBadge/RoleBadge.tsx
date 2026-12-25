import { BriefcaseBusiness, ChartLine, PenLine, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import type { RoleId } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Badge, type BadgeProps } from "../../atoms/Badge/Badge";

const LOOKS: Record<RoleId, { icon: LucideIcon; tone: BadgeProps["tone"] }> = {
  "site-admin": { icon: ShieldCheck, tone: "accent" },
  editor: { icon: PenLine, tone: "neutral" },
  salesperson: { icon: BriefcaseBusiness, tone: "neutral" },
  manager: { icon: ChartLine, tone: "neutral" },
  "external-client": { icon: UserRound, tone: "neutral" },
};

export type RoleBadgeProps = {
  role: RoleId;
  /** The role's name in the user's language. */
  label: string;
  className?: string;
};

/** The user's role: its name with an icon per role. The name is the signal; icon and tone only support it. */
export function RoleBadge({ role, label, className }: RoleBadgeProps) {
  const { icon: RoleIcon, tone } = LOOKS[role];
  return (
    <Badge tone={tone} data-role={role} className={cn(className)}>
      <RoleIcon aria-hidden="true" />
      {label}
    </Badge>
  );
}
