import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "./FilterBar";

describe("FilterBar", () => {
  const options = [{ value: "", label: "All" }, { value: "active", label: "Active" }];

  it("is a labeled search landmark with labeled filters", () => {
    const onSearch = vi.fn();
    const onStatus = vi.fn();
    render(<FilterBar label="Filter users" search={{ label: "Search", value: "", onChange: onSearch }} filters={[{ id: "status", label: "Status", value: "", options, onChange: onStatus }]} />);
    expect(screen.getByRole("search", { name: "Filter users" })).toBeTruthy();
    fireEvent.change(screen.getByRole("searchbox", { name: "Search" }), { target: { value: "ana" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Status" }), { target: { value: "active" } });
    expect(onSearch).toHaveBeenCalledWith("ana");
    expect(onStatus).toHaveBeenCalledWith("active");
  });

  it("offers clear only while something is filtered", () => {
    const onClear = vi.fn();
    const filters = (value: string) => [{ id: "status", label: "Status", value, options, onChange: () => {} }];
    const { rerender } = render(<FilterBar label="F" filters={filters("")} onClear={onClear} clearLabel="Clear" />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    rerender(<FilterBar label="F" filters={filters("active")} onClear={onClear} clearLabel="Clear" />);
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
