import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TableCard, type TableCardCopy, type TableCardProps, type TableColumn } from "./TableCard";

type Row = { id: string; name: string; amount: number };
const rows: Row[] = [
  { id: "a", name: "Beta", amount: 30 },
  { id: "b", name: "Alpha", amount: 10 },
  { id: "c", name: "Gamma", amount: 20 },
];
const columns: TableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  { id: "amount", header: "Amount", cell: (row) => row.amount, sortValue: (row) => row.amount, align: "end" },
  { id: "note", header: "Note", cell: () => "—" },
];
const copy: TableCardCopy = { segments: "Filter", search: "Search deals", sortBy: (header) => `Sort by ${header}`, loading: "Loading deals" };
const card = (extra: Partial<TableCardProps<Row>> = {}) => <TableCard title="Deals" columns={columns} rows={rows} rowKey={(row) => row.id} copy={copy} {...extra} />;
const names = () => within(screen.getByRole("table", { name: "Deals" })).getAllByRole("row").slice(1).map((row) => (row as HTMLTableRowElement).cells[0]!.textContent);

describe("TableCard", () => {
  it("names the table after the title and keeps row order without a sort", () => {
    render(card());
    expect(screen.getByRole("heading", { name: "Deals" })).toBeTruthy();
    expect(names()).toEqual(["Beta", "Alpha", "Gamma"]);
  });

  it("sorts by a header, toggling direction, with aria-sort", () => {
    render(card());
    const header = screen.getByRole("columnheader", { name: /Name/ });
    expect(header.getAttribute("aria-sort")).toBe("none");
    expect(screen.getByRole("columnheader", { name: "Note" }).getAttribute("aria-sort")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(header.getAttribute("aria-sort")).toBe("ascending");
    expect(names()).toEqual(["Alpha", "Beta", "Gamma"]);
    fireEvent.click(screen.getByRole("button", { name: "Sort by Name" }));
    expect(header.getAttribute("aria-sort")).toBe("descending");
    expect(names()).toEqual(["Gamma", "Beta", "Alpha"]);
    fireEvent.click(screen.getByRole("button", { name: "Sort by Amount" }));
    expect(names()).toEqual(["Alpha", "Gamma", "Beta"]);
  });

  it("segments are pressed buttons and search reports its value", () => {
    const onSegmentChange = vi.fn();
    const onSearchChange = vi.fn();
    render(card({ segments: [{ id: "all", label: "All", count: 3 }, { id: "open", label: "Open" }], activeSegmentId: "all", onSegmentChange, onSearchChange }));
    const group = screen.getByRole("group", { name: "Filter" });
    expect(within(group).getByRole("button", { name: "All 3" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(within(group).getByRole("button", { name: "Open" }));
    expect(onSegmentChange).toHaveBeenCalledWith("open");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search deals" }), { target: { value: "alp" } });
    expect(onSearchChange).toHaveBeenCalledWith("alp");
  });

  it("marks the selected row with aria-current and the accent bar", () => {
    render(card({ selectedRowId: "c" }));
    const row = screen.getByText("Gamma").closest("tr")!;
    expect(row.getAttribute("aria-current")).toBe("true");
    expect(row.cells[0]!.className).toContain("before:bg-accent-ink");
    expect(screen.getByText("Beta").closest("tr")!.getAttribute("aria-current")).toBeNull();
  });

  it("shows the empty slot without rows and a skeleton while loading", () => {
    const { rerender } = render(card({ rows: [], empty: <p>No deals</p> }));
    expect(screen.getByText("No deals")).toBeTruthy();
    rerender(card({ loading: true }));
    expect(screen.getByText("Loading deals")).toBeTruthy();
    expect(screen.queryByText("Beta")).toBeNull();
  });
});
