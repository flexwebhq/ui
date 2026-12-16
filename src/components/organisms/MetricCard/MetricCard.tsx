import { EllipsisVertical, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";

export type MetricCardAction = { id: string; label: string; onSelect?: () => void };

export type MetricCardProps = {
  icon: LucideIcon;
  title: string;
  /** The big number, already formatted for the locale. */
  value: string;
  /** Unit after the number, for example `MXN` or `%`. */
  unit?: string;
  /** One context line under the number, for example "+12% vs last month". */
  context?: ReactNode;
  /** Tone of the context line; color is never the only signal, the text says it too. */
  contextTone?: "neutral" | "ok" | "bad";
  /** The ⋮ menu; without actions it is left out. */
  actions?: MetricCardAction[];
  /** Accessible name of the ⋮ button; it should name the card, for example "Sales options". */
  menuLabel?: string;
  /** Shows a skeleton instead of the number; `loadingLabel` is announced. */
  loading?: boolean;
  loadingLabel?: string;
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
  /** Starts with the menu open (stories). */
  defaultMenuOpen?: boolean;
  className?: string;
};

const tones = { neutral: "text-ink-2", ok: "text-ok", bad: "text-bad" } as const;

/** A metric at a glance: icon, title and ⋮ menu; the big number with its unit; one context line. Reused by apps and agent answers. */
export function MetricCard({
  icon, title, value, unit, context, contextTone = "neutral", actions = [], menuLabel, loading = false, loadingLabel, headingLevel = 3,
  defaultMenuOpen = false, className,
}: MetricCardProps) {
  const [open, setOpen] = useState(defaultMenuOpen);
  const menuId = useId();
  const Title = `h${headingLevel}` as const;
  return (
    <section data-slot="metric-card" aria-busy={loading || undefined} className={cn("@container grid gap-3 rounded-xl bg-surface p-4 shadow-ring", className)}>
      <header className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-field text-ink-2">
          <Icon icon={icon} />
        </span>
        <Title className="min-w-0 flex-1 truncate text-sm font-medium text-ink-2">{title}</Title>
        {actions.length > 0 && (
          <div className="relative" onKeyDown={(event) => event.key === "Escape" && setOpen(false)}>
            <IconButton icon={EllipsisVertical} label={menuLabel ?? title} size="sm" aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(!open)} />
            {open && (
              <ul id={menuId} aria-label={menuLabel ?? title} className="absolute top-full right-0 z-10 mt-1 grid w-44 gap-0.5 rounded-md bg-surface p-1 shadow-soft">
                {actions.map((action) => (
                  <li key={action.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        action.onSelect?.();
                      }}
                      className="flex h-8 w-full cursor-pointer items-center rounded-md px-2.5 text-left text-sm text-ink hover:bg-field"
                    >
                      {action.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>
      {loading ? (
        <Skeleton label={loadingLabel ?? title} lines={2} />
      ) : (
        <>
          <p className="flex items-baseline gap-1.5">
            <span className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{value}</span>
            {unit && <span className="text-sm text-ink-2">{unit}</span>}
          </p>
          {context && <p className={cn("text-xs", tones[contextTone])}>{context}</p>}
        </>
      )}
    </section>
  );
}
