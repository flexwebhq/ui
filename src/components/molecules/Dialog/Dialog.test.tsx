import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

describe("Dialog", () => {
  it("renders nothing when closed", () => {
    render(<Dialog open={false} onClose={() => {}} title="Invite" closeLabel="Close" />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is a named modal that focuses its first control and closes with Escape or the close button", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Invite" description="Send an email" closeLabel="Close">
        <input aria-label="Email" data-autofocus />
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Invite" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
