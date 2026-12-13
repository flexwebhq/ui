import { Search } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { User } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { UserChip } from "../../molecules/UserChip/UserChip";

export type TopBarCopy = { search: string; userMenu: string; profile: string; preferences: string; signOut: string };

export type TopBarProps = {
  siteName: string;
  user: Pick<User, "name" | "avatarUrl">;
  /** Secondary line of the user, for example the role name. */
  detail?: string;
  copy: TopBarCopy;
  /** Extra controls between the search and the user menu. */
  actions?: ReactNode;
  /** Starts with the user menu open (stories). */
  defaultOpen?: boolean;
  onSearch?: () => void;
  className?: string;
};

/** The workspace header: site name, search, optional actions and the user menu (a disclosure with links, closed with Escape). */
export function TopBar({ siteName, user, detail, copy, actions, defaultOpen = false, onSearch, className }: TopBarProps) {
  const [open, setOpen] = useState(defaultOpen);
  const menuId = useId();
  const item = "flex h-9 items-center rounded-md px-3 text-sm font-medium text-ink hover:bg-field";
  return (
    <div data-slot="top-bar" className={cn("@container w-full bg-surface shadow-ring", className)}>
      <div className="flex h-12 items-center gap-2 px-3">
        <strong className="min-w-0 flex-1 truncate text-base text-ink">{siteName}</strong>
        <Button onClick={onSearch} className="@max-md:hidden">
          <Icon icon={Search} />
          {copy.search}
        </Button>
        <IconButton icon={Search} label={copy.search} variant="secondary" onClick={onSearch} className="@md:hidden" />
        {actions}
        <div className="relative" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex cursor-pointer items-center rounded-md p-1 hover:bg-field"
          >
            <UserChip name={user.name} detail={detail} avatarUrl={user.avatarUrl} className="@max-md:[&>span:last-child]:sr-only" />
          </button>
          {open && (
            <ul id={menuId} aria-label={copy.userMenu} className="absolute right-0 z-10 mt-1 grid w-48 gap-0.5 rounded-md bg-surface p-1 shadow-soft">
              <li>
                <a href="/account/profile" className={item}>
                  {copy.profile}
                </a>
              </li>
              <li>
                <a href="/account/preferences" className={item}>
                  {copy.preferences}
                </a>
              </li>
              <li>
                <button type="button" className={cn(item, "w-full cursor-pointer text-left")}>
                  {copy.signOut}
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
