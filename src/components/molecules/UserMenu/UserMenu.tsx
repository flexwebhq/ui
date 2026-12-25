import { useId, useState } from "react";
import type { User } from "@/fixtures/types";
import { cn } from "@/lib/utils";
import { UserChip } from "../UserChip/UserChip";

export type UserMenuCopy = { userMenu: string; profile: string; preferences: string; signOut: string };

export type UserMenuProps = {
  user: Pick<User, "name" | "avatarUrl">;
  /** Secondary line of the user, for example the role name. */
  detail?: string;
  copy: UserMenuCopy;
  /** Only the avatar in the trigger (the rail); the name stays its accessible name. */
  compact?: boolean;
  /** Where the list opens: under the trigger, aligned right (top bar), or beside it, aligned bottom (rail). */
  placement?: "below" | "beside";
  /** Starts open (stories). */
  defaultOpen?: boolean;
  /** Classes of the trigger's chip, for example to hide the name on narrow containers. */
  chipClassName?: string;
  className?: string;
};

/** The user's avatar as a disclosure with profile, preferences and sign out. Escape closes it. */
export function UserMenu({ user, detail, copy, compact = false, placement = "below", defaultOpen = false, chipClassName, className }: UserMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const menuId = useId();
  const item = "flex h-9 items-center rounded-md px-3 text-sm font-medium text-ink hover:bg-field";
  return (
    <div data-slot="user-menu" className={cn("relative", className)} onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex cursor-pointer items-center rounded-md p-1 hover:bg-field"
      >
        {compact ? (
          <UserChip name={user.name} avatarUrl={user.avatarUrl} compact className={chipClassName} />
        ) : (
          <UserChip name={user.name} detail={detail} avatarUrl={user.avatarUrl} className={chipClassName} />
        )}
      </button>
      {open && (
        <ul
          id={menuId}
          aria-label={copy.userMenu}
          className={cn(
            "absolute z-30 grid w-48 gap-0.5 rounded-md bg-surface p-1 shadow-soft",
            placement === "below" ? "top-full right-0 mt-1" : "bottom-0 left-full ml-2",
          )}
        >
          {compact && detail && <li className="truncate px-3 py-1.5 text-xs text-ink-2">{`${user.name} · ${detail}`}</li>}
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
  );
}
