import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./Select";

describe("Select", () => {
  it("is a native labeled select", () => {
    const onChange = vi.fn();
    render(
      <Select aria-label="Scope" defaultValue="own" onChange={onChange} invalid>
        <option value="own">Own</option>
        <option value="all">All</option>
      </Select>,
    );
    const select = screen.getByRole("combobox", { name: "Scope" });
    expect(select.getAttribute("aria-invalid")).toBe("true");
    fireEvent.change(select, { target: { value: "all" } });
    expect(onChange).toHaveBeenCalledOnce();
  });
});
