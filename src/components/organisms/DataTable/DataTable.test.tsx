import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { DataTable, type DataTableColumn, type DataTableCopy } from "./DataTable";

type Row = { id: string; name: string; age: number };
const rows: Row[] = Array.from({ length: 12 }, (_, index) => ({ id: `r${index + 1}`, name: `Person ${String(index + 1).padStart(2, "0")}`, age: 20 + ((index * 7) % 30) }));
const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
  { id: "age", header: "Age", cell: (row) => String(row.age), sortValue: (row) => row.age },
];
const copy: DataTableCopy = {
  sortBy: (header) => `Sort by ${header}`, pagination: "Pages", page: (from, to, total) => `${from}-${to} of ${total}`, previous: "Previous", next: "Next",
  selectAll: "Select all", selectRow: (name) => `Select ${name}`, selected: (n) => `${n} selected`, actions: "Actions",
};
const names = () => screen.getAllByRole("rowheader").map((cell) => cell.textContent);

function Selectable() {
  const [selected, setSelected] = useState<string[]>([]);
  return <DataTable label="People" columns={columns} rows={rows} rowId={(row) => row.id} rowLabel={(row) => row.name} copy={copy} pageSize={5} selection={{ selected, onChange: setSelected }} bulkActions={(ids) => <button type="button">{`Suspend ${ids.length}`}</button>} />;
}

describe("DataTable", () => {
  it("sorts by a column and toggles the direction, announced with aria-sort", () => {
    render(<DataTable label="People" columns={columns} rows={rows} rowId={(row) => row.id} rowLabel={(row) => row.name} copy={copy} pageSize={20} />);
    const header = screen.getByRole("columnheader", { name: /Age/ });
    expect(header.getAttribute("aria-sort")).toBe("none");
    fireEvent.click(within(header).getByRole("button"));
    expect(header.getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(within(header).getByRole("button"));
    expect(header.getAttribute("aria-sort")).toBe("descending");
    const ages = screen.getAllByRole("row").slice(1).map((row) => Number(row.lastChild?.textContent));
    expect(ages).toEqual([...ages].sort((a, b) => b - a));
  });

  it("paginates with a range and disabled ends", () => {
    render(<DataTable label="People" columns={columns} rows={rows} rowId={(row) => row.id} rowLabel={(row) => row.name} copy={copy} pageSize={5} defaultSort={{ columnId: "name", direction: "asc" }} />);
    const nav = screen.getByRole("navigation", { name: "Pages" });
    expect(nav.textContent).toContain("1-5 of 12");
    expect((screen.getByRole("button", { name: "Previous" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(nav.textContent).toContain("11-12 of 12");
    expect(names()).toEqual(["Person 11", "Person 12"]);
    expect((screen.getByRole("button", { name: "Next" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("selects rows and all rows of the page, with a mixed state and bulk actions", () => {
    render(<Selectable />);
    expect(screen.queryByRole("button", { name: /Suspend/ })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Select Person 01" }));
    const all = screen.getByRole("checkbox", { name: "Select all" }) as HTMLInputElement;
    expect(all.indeterminate).toBe(true);
    expect(screen.getByRole("button", { name: "Suspend 1" })).toBeTruthy();
    fireEvent.click(all);
    expect(screen.getByText("5 selected")).toBeTruthy();
    fireEvent.click(all);
    expect(screen.queryByText(/selected/)).toBeNull();
  });

  it("renders row actions and the empty state", () => {
    const { rerender } = render(<DataTable label="People" columns={columns} rows={rows.slice(0, 1)} rowId={(row) => row.id} rowLabel={(row) => row.name} copy={copy} rowActions={(row) => <button type="button">{`Open ${row.name}`}</button>} />);
    expect(screen.getByRole("button", { name: "Open Person 01" })).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
    rerender(<DataTable label="People" columns={columns} rows={[]} rowId={(row) => row.id} rowLabel={(row) => row.name} copy={copy} empty={<p>Nobody</p>} />);
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.getByText("Nobody")).toBeTruthy();
  });
});
