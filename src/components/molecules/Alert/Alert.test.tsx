import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert";

describe("Alert", () => {
  it("announces errors assertively and the rest politely", () => {
    const { rerender } = render(<Alert tone="bad" title="Could not save" />);
    expect(screen.getByRole("alert").textContent).toContain("Could not save");
    rerender(<Alert tone="ok" title="Saved" />);
    expect(screen.getByRole("status").textContent).toContain("Saved");
  });

  it("offers a dismiss button only with onDismiss", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Alert tone="info" title="Note" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Alert tone="info" title="Note" onDismiss={onDismiss} dismissLabel="Dismiss" />);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
