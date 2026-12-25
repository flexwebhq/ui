import { ArrowDown, ArrowUp, ArrowUpDown, Search, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "../../atoms/Icon/Icon";
import { Input } from "../../atoms/Input/Input";
import { Skeleton } from "../../molecules/Skeleton/Skeleton";

export type TableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the header sortable by this value. */
  sortValue?: (row: T) => string | number;
  align?: "start" | "end";
};

export type TableSegment = { id: string; label: string; count?: number };
export type TableSort = { columnId: string; direction: "ascending" | "descending" };

export type TableCardCopy = {
  /** Accessible name of the segment group. */
  segments: string;
  /** Label and placeholder of the search input. */
  search: string;
  /** Accessible name of a sort button, given the column header. */
  sortBy: (header: string) => string;
  loading: string;
};

export type TableCardProps<T> = {
  /** The card title, also the table's accessible name. */
  title: string;
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
  columns: TableColumn<T>[];
  /** The rows to show; filtering by segment and search is the caller's job. */
  rows: T[];
  rowKey: (row: T) => string;
  copy: TableCardCopy;
  /** Segmented tabs on the left; the caller filters the rows. */
  segments?: TableSegment[];
  activeSegmentId?: string;
  onSegmentChange?: (segmentId: string) => void;
  /** Search on the right; the input is shown when `onSearchChange` is given. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Row marked with the left accent bar (`aria-current`). */
  selectedRowId?: string;
  defaultSort?: TableSort;
  loading?: boolean;
  /** Shown instead of the rows when there are none, for example an `EmptyState`. */
  empty?: ReactNode;
  /** Icon before the title. */
  icon?: LucideIcon;
  className?: string;
};

function sortRows<T>(rows: T[], columns: TableColumn<T>[], sort?: TableSort): T[] {
  const column = sort && columns.find((item) => item.id === sort.columnId);
  if (!sort || !column?.sortValue) return rows;
  const value = column.sortValue;
  const factor = sort.direction === "ascending" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * factor;
  });
}

/**
 * A table in a card: segmented tabs on the left and search on the right; sortable headers (`aria-sort`); the selected row
 * carries a left accent bar. Use `Badge tone="outline"` for categories and a filled tone with `dot` for statuses.
 */
export function TableCard<T>({
  title, headingLevel = 3, columns, rows, rowKey, copy, segments, activeSegmentId, onSegmentChange, searchValue, onSearchChange, selectedRowId, defaultSort,
  loading = false, empty, icon, className,
}: TableCardProps<T>) {
  const [sort, setSort] = useState<TableSort | undefined>(defaultSort);
  const titleId = useId();
  const Title = `h${headingLevel}` as const;
  const sorted = sortRows(rows, columns, sort);
  const toggle = (columnId: string) =>
    setSort((current) => ({ columnId, direction: current?.columnId === columnId && current.direction === "ascending" ? "descending" : "ascending" }));
  const hasToolbar = (segments && segments.length > 0) || onSearchChange;
  return (
    <section data-slot="table-card" aria-busy={loading || undefined} className={cn("@container grid min-w-0 rounded-xl bg-surface shadow-ring", className)}>
      <div className="grid gap-3 border-b border-line p-3">
        <Title id={titleId} className="inline-flex items-center gap-2 px-1 text-sm font-semibold text-ink">
          {icon && <Icon icon={icon} className="text-ink-2" />}
          {title}
        </Title>
        {hasToolbar && (
          <div className="flex flex-wrap items-center gap-2">
            {segments && segments.length > 0 && (
              <div role="group" aria-label={copy.segments} className="inline-flex rounded-md bg-field p-0.5">
                {segments.map((segment) => {
                  const active = segment.id === activeSegmentId;
                  return (
                    <button
                      key={segment.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSegmentChange?.(segment.id)}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm px-2.5 text-xs font-medium",
                        active ? "bg-surface text-ink shadow-ring" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {segment.label}
                      {segment.count !== undefined && <span className="text-ink-2 tabular-nums">{segment.count}</span>}
                    </button>
                  );
                })}
              </div>
            )}
            {onSearchChange && (
              <label className="relative ml-auto w-56 @max-md:w-full">
                <span className="sr-only">{copy.search}</span>
                <Icon icon={Search} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-ink-2" />
                <Input type="search" value={searchValue ?? ""} placeholder={copy.search} onChange={(event) => onSearchChange(event.target.value)} className="pl-8" />
              </label>
            )}
          </div>
        )}
      </div>
      <div role="region" aria-labelledby={titleId} tabIndex={0} className="min-w-0 overflow-x-auto">
        <table aria-labelledby={titleId} className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line">
              {columns.map((column) => {
                const active = sort?.columnId === column.id;
                const end = column.align === "end";
                return (
                  <th
                    key={column.id}
                    scope="col"
                    aria-sort={column.sortValue ? (active ? sort.direction : "none") : undefined}
                    className={cn("h-9 px-4 text-xs font-medium text-ink-2", end ? "text-right" : "text-left")}
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        aria-label={copy.sortBy(column.header)}
                        onClick={() => toggle(column.id)}
                        className={cn("-mx-1 inline-flex cursor-pointer items-center gap-1 rounded-sm px-1 hover:text-ink", end && "flex-row-reverse")}
                      >
                        {column.header}
                        <Icon icon={active ? (sort.direction === "ascending" ? ArrowUp : ArrowDown) : ArrowUpDown} size="sm" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="p-4">
                  <Skeleton label={copy.loading} lines={4} />
                </td>
              </tr>
            ) : sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>{empty}</td>
              </tr>
            ) : (
              sorted.map((row) => {
                const id = rowKey(row);
                const selected = id === selectedRowId;
                return (
                  <tr key={id} aria-current={selected || undefined} data-selected={selected || undefined} className={cn("border-b border-line last:border-b-0", selected ? "bg-field" : "hover:bg-field")}>
                    {columns.map((column, index) => (
                      <td
                        key={column.id}
                        className={cn(
                          "h-11 px-4 text-ink",
                          column.align === "end" ? "text-right tabular-nums" : "text-left",
                          index === 0 && selected && "relative before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-accent-ink",
                        )}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
