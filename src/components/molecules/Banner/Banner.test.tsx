import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  it("announces errors assertively and the rest politely", () => {
    const { rerender } = render(<Banner tone="bad">Failed</Banner>);
    expect(screen.getByRole("alert").textContent).toContain("Failed");
    rerender(<Banner tone="info">Staging</Banner>);
    expect(screen.getByRole("status").textContent).toContain("Staging");
    rerender(<Banner tone="ok">Done</Banner>);
    expect(screen.getByRole("status").textContent).toContain("Done");
  });

  it("renders the action", () => {
    render(<Banner action={<button type="button">Go</button>}>Staging</Banner>);
    expect(screen.getByRole("button", { name: "Go" })).toBeTruthy();
  });

  it("offers dismiss only with onDismiss", () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Banner>Staging</Banner>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Banner onDismiss={onDismiss} dismissLabel="Dismiss">Staging</Banner>);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
