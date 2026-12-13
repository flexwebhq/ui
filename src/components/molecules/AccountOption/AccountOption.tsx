import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";

export type AccountOptionProps = {
  /** The person's name on that account. */
  name: string;
  /** What tells the accounts apart: a masked email, the role or the site. */
  detail: string;
  avatarUrl?: string | null;
  disabled?: boolean;
  onSelect: () => void;
  className?: string;
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

/**
 * One account in the account selector, shown when several accounts share a verified phone number. The whole row is
 * one button named by the account and its detail. Put the options in a list.
 */
export function AccountOption({ name, detail, avatarUrl, disabled, onSelect, className }: AccountOptionProps) {
  return (
    <button
      type="button"
      data-slot="account-option"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-md bg-surface p-3 text-left shadow-ring transition-colors hover:bg-hover-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {avatarUrl ? (
        <img src={avatarUrl} alt="" className="size-9 shrink-0 rounded-full object-cover" />
      ) : (
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-inset text-sm font-medium text-ink-2">
          {initialsOf(name)}
        </span>
      )}
      <span className="grid min-w-0 flex-1">
        <span className="truncate font-medium text-ink">{name}</span>
        <span className="truncate text-sm text-ink-2">{detail}</span>
      </span>
      <Icon icon={ChevronRight} className="text-ink-2" />
    </button>
  );
}
