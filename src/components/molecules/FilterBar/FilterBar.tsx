import { Search, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Input } from "../../atoms/Input/Input";
import { Select } from "../../atoms/Select/Select";
import { Text } from "../../atoms/Text/Text";

export type Filter = {
  id: string;
  label: string;
  value: string;
  /** The first option is usually "all" with value `""`. */
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

export type FilterBarProps = {
  /** Accessible name of the whole bar (a `search` landmark). */
  label: string;
  search?: { label: string; placeholder?: string; value: string; onChange: (value: string) => void };
  filters?: Filter[];
  /** Shown when something is filtered. */
  onClear?: () => void;
  clearLabel?: string;
  /** For example "3 of 8 users"; announced politely. */
  summary?: ReactNode;
  /** Extra controls at the end, for example a primary action. */
  actions?: ReactNode;
  className?: string;
};

/** Search and filters above a list or table. Every filter is a labeled native select; wraps on narrow screens. */
export function FilterBar({ label, search, filters = [], onClear, clearLabel, summary, actions, className }: FilterBarProps) {
  const active = Boolean(search?.value) || filters.some((filter) => filter.value !== "");
  return (
    <div role="search" aria-label={label} data-slot="filter-bar" className={cn("flex flex-wrap items-end gap-2", className)}>
      {search && (
        <label className="relative grid min-w-48 flex-1 gap-1">
          <Text as="span" size="xs" tone="muted" weight="medium">{search.label}</Text>
          <span className="relative">
            <Icon icon={Search} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-2" />
            <Input type="search" value={search.value} placeholder={search.placeholder} onChange={(event) => search.onChange(event.target.value)} className="pl-8" />
          </span>
        </label>
      )}
      {filters.map((filter) => (
        <label key={filter.id} className="grid min-w-36 gap-1">
          <Text as="span" size="xs" tone="muted" weight="medium">{filter.label}</Text>
          <Select value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </Select>
        </label>
      ))}
      {active && onClear && clearLabel && (
        <Button variant="ghost" onClick={onClear}>
          <Icon icon={X} />
          {clearLabel}
        </Button>
      )}
      {summary && <Text as="div" size="sm" tone="muted" aria-live="polite" className="ml-auto self-center">{summary}</Text>}
      {actions && <div className="flex gap-2 self-end">{actions}</div>}
    </div>
  );
}
