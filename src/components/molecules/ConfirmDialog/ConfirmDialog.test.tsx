import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

describe("ConfirmDialog", () => {
  it("is an alert dialog that focuses cancel first and confirms on demand", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(<ConfirmDialog open title="Grant delete?" description="High risk" confirmLabel="Grant" cancelLabel="Cancel" onConfirm={onConfirm} onCancel={onCancel} tone="destructive" />);
    expect(screen.getByRole("alertdialog", { name: "Grant delete?" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getAllByRole("button", { name: "Cancel" }).at(-1));
    fireEvent.click(screen.getByRole("button", { name: "Grant" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
  });
});
