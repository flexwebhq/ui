import { cn } from "@/lib/utils";

/** First letters of the first and last word of a name, uppercase: "ada lovelace" gives "AL". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  const last = words[words.length - 1];
  if (!first || !last) return "";
  const letters = words.length > 1 ? [first, last] : [first];
  return letters.map((word) => Array.from(word)[0] ?? "").join("").toUpperCase();
}

export type UserChipProps = {
  name: string;
  /** Secondary line, for example the role. */
  detail?: string;
  /** Image URL; without it the avatar shows the initials. */
  avatarUrl?: string | null;
  /** Only the avatar; the name stays as its accessible name. */
  compact?: boolean;
  className?: string;
};

/** A user's avatar with name and an optional secondary line. */
export function UserChip({ name, detail, avatarUrl, compact = false, className }: UserChipProps) {
  const avatar = (
    <span
      aria-hidden
      className="inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-bg text-xs font-semibold text-accent-ink"
    >
      {avatarUrl ? <img src={avatarUrl} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
  if (compact) {
    return (
      <span role="img" aria-label={name} title={name} data-slot="user-chip" className={cn("inline-flex", className)}>
        {avatar}
      </span>
    );
  }
  return (
    <span data-slot="user-chip" className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      {avatar}
      <span className="grid min-w-0 text-left leading-tight">
        <span className="truncate text-sm font-medium text-ink">{name}</span>
        {detail && <span className="truncate text-xs text-ink-2">{detail}</span>}
      </span>
    </span>
  );
}
