import { Search, X } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "../../atoms/Checkbox/Checkbox";
import { Icon } from "../../atoms/Icon/Icon";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Input } from "../../atoms/Input/Input";
import { Text } from "../../atoms/Text/Text";

export type MultiSelectOption = { value: string; label: string; description?: string; disabled?: boolean };

export type MultiSelectProps = {
  label: string;
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Adds a search box that filters by label and description (ignores case and accents). */
  search?: { label: string; placeholder?: string };
  noResults?: string;
  /** For example "2 selected", announced politely. */
  summary?: (count: number) => string;
  /** Shows the selected values as chips with a remove button. */
  removeLabel?: (label: string) => string;
  hint?: string;
  /** Tailwind max-height class of the list. */
  maxHeight?: string;
  disabled?: boolean;
  className?: string;
};

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Several choices from a list: assigning roles, or picking the members of a record group (with search and chips). */
export function MultiSelect({ label, options, value, onChange, search, noResults, summary, removeLabel, hint, maxHeight = "max-h-60", disabled = false, className }: MultiSelectProps) {
  const [query, setQuery] = useState("");
  const hintId = useId();
  const shown = query ? options.filter((option) => fold(`${option.label} ${option.description ?? ""}`).includes(fold(query))) : options;
  const toggle = (item: string) =>
    onChange(value.includes(item) ? value.filter((known) => known !== item) : options.map((option) => option.value).filter((known) => known === item || value.includes(known)));
  const selected = options.filter((option) => value.includes(option.value));
  return (
    <fieldset data-slot="multi-select" aria-disabled={disabled || undefined} aria-describedby={hint ? hintId : undefined} className={cn("grid min-w-0 gap-2", className)}>
      <legend className="mb-1 text-sm font-medium text-ink">{label}</legend>
      {hint && <Text id={hintId} size="xs" tone="muted">{hint}</Text>}
      {removeLabel && selected.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {selected.map((option) => (
            <li key={option.value} className="inline-flex items-center gap-0.5 rounded-md bg-accent-bg py-0.5 pl-2 text-xs text-ink">
              {option.label}
              <IconButton icon={X} size="sm" label={removeLabel(option.label)} onClick={() => toggle(option.value)} disabled={disabled} className="h-6 w-6" />
            </li>
          ))}
        </ul>
      )}
      {search && (
        <label className="relative">
          <span className="sr-only">{search.label}</span>
          <Icon icon={Search} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-2" />
          <Input type="search" value={query} placeholder={search.placeholder} onChange={(event) => setQuery(event.target.value)} disabled={disabled} className="pl-8" />
        </label>
      )}
      {/* The list scrolls: it takes focus so keyboard users can scroll it even when every option is disabled (controls are disabled one by one, not through the fieldset, so the list stays focusable). */}
      <ul aria-label={label} tabIndex={0} className={cn("grid overflow-auto rounded-md bg-field shadow-ring", maxHeight)}>
        {shown.map((option) => (
          <li key={option.value} className="border-b border-line last:border-0">
            <label className={cn("flex cursor-pointer items-start gap-2 px-3 py-2 hover:bg-hover", (disabled || option.disabled) && "cursor-not-allowed opacity-60")}>
              <Checkbox className="mt-0.5" checked={value.includes(option.value)} disabled={disabled || option.disabled} onChange={() => toggle(option.value)} />
              <span className="grid">
                <span className="text-sm text-ink">{option.label}</span>
                {option.description && <span className="text-xs text-ink-2">{option.description}</span>}
              </span>
            </label>
          </li>
        ))}
        {shown.length === 0 && noResults && <li className="px-3 py-2 text-sm text-ink-2">{noResults}</li>}
      </ul>
      {summary && <Text as="span" size="xs" tone="muted" aria-live="polite">{summary(value.length)}</Text>}
    </fieldset>
  );
}
