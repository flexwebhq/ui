import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "../../atoms/Checkbox/Checkbox";
import { IconButton } from "../../atoms/IconButton/IconButton";
import { Text } from "../../atoms/Text/Text";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Makes the column sortable by this value. */
  sortValue?: (row: T) => string | number;
  className?: string;
};

export type DataTableCopy = {
  sortBy: (header: string) => string;
  /** Name of the pagination landmark. */
  pagination: string;
  page: (from: number, to: number, total: number) => string;
  previous: string;
  next: string;
  selectAll: string;
  selectRow: (rowLabel: string) => string;
  selected: (count: number) => string;
  /** Header of the row actions column. */
  actions: string;
};

export type DataTableProps<T> = {
  /** Accessible name of the table. */
  label: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  rowId: (row: T) => string;
  /** Names a row, for the selection checkbox. */
  rowLabel: (row: T) => string;
  copy: DataTableCopy;
  defaultSort?: { columnId: string; direction: "asc" | "desc" };
  /** Rows per page (default 10); no pagination when everything fits. */
  pageSize?: number;
  /** Bulk select: a checkbox per row and "select all on this page". */
  selection?: { selected: string[]; onChange: (ids: string[]) => void };
  /** Shown above the table while rows are selected. */
  bulkActions?: (selectedIds: string[]) => ReactNode;
  /** The last column, for example an "Open" button. */
  rowActions?: (row: T) => ReactNode;
  /** Rendered instead of the table when there are no rows (for example an EmptyState). */
  empty?: ReactNode;
  /** Keeps the first column visible while the table scrolls sideways (mobile). */
  stickyFirstColumn?: boolean;
  className?: string;
};

const compare = (a: string | number, b: string | number) =>
  typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), undefined, { sensitivity: "base" });

/** A data table: sortable columns, pagination, row actions and bulk selection. Filter the rows outside with FilterBar. */
export function DataTable<T>({ label, columns, rows, rowId, rowLabel, copy, defaultSort, pageSize = 10, selection, bulkActions, rowActions, empty, stickyFirstColumn = false, className }: DataTableProps<T>) {
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(0);
  if (rows.length === 0 && empty) return <>{empty}</>;

  const column = columns.find((item) => item.id === sort?.columnId);
  const sorted = column?.sortValue
    ? [...rows].sort((a, b) => compare(column.sortValue!(a), column.sortValue!(b)) * (sort?.direction === "desc" ? -1 : 1))
    : rows;
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages - 1);
  const visible = sorted.slice(current * pageSize, (current + 1) * pageSize);
  const visibleIds = visible.map(rowId);
  const chosen = selection?.selected ?? [];
  const onPage = visibleIds.filter((id) => chosen.includes(id)).length;
  const sticky = "sticky left-0 z-10 bg-surface";

  const toggleSort = (id: string) => {
    setSort((known) => ({ columnId: id, direction: known?.columnId === id && known.direction === "asc" ? "desc" : "asc" }));
    setPage(0);
  };
  const toggleAll = () =>
    selection?.onChange(onPage === visibleIds.length ? chosen.filter((id) => !visibleIds.includes(id)) : [...new Set([...chosen, ...visibleIds])]);
  const toggleRow = (id: string) => selection?.onChange(chosen.includes(id) ? chosen.filter((known) => known !== id) : [...chosen, id]);

  return (
    <div data-slot="data-table" className={cn("grid gap-2", className)}>
      {selection && bulkActions && chosen.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md bg-accent-bg px-3 py-1.5">
          <Text as="span" size="sm" weight="medium" aria-live="polite">{copy.selected(chosen.length)}</Text>
          <div className="ml-auto flex gap-2">{bulkActions(chosen)}</div>
        </div>
      )}
      <div role="region" aria-label={label} tabIndex={0} className="overflow-x-auto rounded-md bg-surface shadow-ring">
        <table aria-label={label} className="w-full border-collapse text-sm text-ink">
          <thead>
            <tr className="border-b border-line bg-inset text-left text-xs text-ink-2">
              {selection && (
                <th scope="col" className="w-8 px-3 py-2">
                  <Checkbox aria-label={copy.selectAll} checked={visibleIds.length > 0 && onPage === visibleIds.length} indeterminate={onPage > 0 && onPage < visibleIds.length} onChange={toggleAll} />
                </th>
              )}
              {columns.map((item, index) => {
                const direction = sort?.columnId === item.id ? sort.direction : undefined;
                return (
                  <th
                    key={item.id}
                    scope="col"
                    aria-sort={item.sortValue ? (direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none") : undefined}
                    className={cn("px-3 py-2 font-medium whitespace-nowrap", index === 0 && stickyFirstColumn && "sticky left-0 z-10 bg-inset", item.className)}
                  >
                    {item.sortValue ? (
                      <button type="button" title={copy.sortBy(item.header)} onClick={() => toggleSort(item.id)} className="inline-flex cursor-pointer items-center gap-1 rounded-sm hover:text-ink">
                        {item.header}
                        {direction === "asc" ? <ArrowUp aria-hidden className="size-3.5" /> : direction === "desc" ? <ArrowDown aria-hidden className="size-3.5" /> : <ArrowUpDown aria-hidden className="size-3.5 opacity-60" />}
                      </button>
                    ) : (
                      item.header
                    )}
                  </th>
                );
              })}
              {rowActions && <th scope="col" className="px-3 py-2 text-right font-medium">{copy.actions}</th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const id = rowId(row);
              return (
                <tr key={id} className="border-b border-line last:border-0 hover:bg-hover">
                  {selection && (
                    <td className="px-3 py-2">
                      <Checkbox aria-label={copy.selectRow(rowLabel(row))} checked={chosen.includes(id)} onChange={() => toggleRow(id)} />
                    </td>
                  )}
                  {columns.map((item, index) =>
                    index === 0 ? (
                      <th key={item.id} scope="row" className={cn("px-3 py-2 text-left font-normal", stickyFirstColumn && sticky, item.className)}>{item.cell(row)}</th>
                    ) : (
                      <td key={item.id} className={cn("px-3 py-2", item.className)}>{item.cell(row)}</td>
                    ),
                  )}
                  {rowActions && <td className="px-3 py-2 text-right whitespace-nowrap">{rowActions(row)}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sorted.length > pageSize && (
        <nav aria-label={copy.pagination} className="flex items-center justify-end gap-2">
          <Text as="span" size="sm" tone="muted" aria-live="polite">{copy.page(current * pageSize + 1, current * pageSize + visible.length, sorted.length)}</Text>
          <IconButton icon={ChevronLeft} label={copy.previous} size="sm" variant="secondary" disabled={current === 0} onClick={() => setPage(current - 1)} />
          <IconButton icon={ChevronRight} label={copy.next} size="sm" variant="secondary" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} />
        </nav>
      )}
    </div>
  );
}
