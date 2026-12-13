import { Calculator, ClipboardList, Contact, FileText, Globe, UserRound, Users, type LucideIcon } from "lucide-react";
import type { AppIcon } from "@/fixtures/types";

const ICONS: Record<AppIcon, LucideIcon> = {
  globe: Globe,
  "file-text": FileText,
  "clipboard-list": ClipboardList,
  contact: Contact,
  calculator: Calculator,
  users: Users,
  "user-round": UserRound,
};

/** Maps an app's Lucide icon name to its component. */
export const appIcon = (name: AppIcon): LucideIcon => ICONS[name];
