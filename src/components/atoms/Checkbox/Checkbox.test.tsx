import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("is a labeled native checkbox that toggles", () => {
    const onChange = vi.fn();
    render(<label><Checkbox onChange={onChange} /> Export</label>);
    fireEvent.click(screen.getByRole("checkbox", { name: "Export" }));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("shows the mixed state", () => {
    render(<Checkbox aria-label="All" indeterminate />);
    expect((screen.getByRole("checkbox", { name: "All" }) as HTMLInputElement).indeterminate).toBe(true);
  });
});
