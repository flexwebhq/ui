import { fireEvent, render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { Tab } from "./Tab";

describe("Tab", () => {
  it("renders a link with href and a button without", () => {
    const { rerender } = render(<Tab label="Home" href="/h" icon={Home} />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/h");
    rerender(<Tab label="Home" />);
    expect(screen.getByRole("button", { name: "Home" }).getAttribute("type")).toBe("button");
  });

  it("marks the active tab", () => {
    render(<Tab label="Home" href="/h" active />);
    expect(screen.getByRole("link").getAttribute("aria-current")).toBe("page");
  });

  it("announces unsaved changes with hidden text", () => {
    render(<Tab label="Home" href="/h" dirty dirtyLabel="Unsaved changes" />);
    expect(screen.getByText("Unsaved changes").className).toContain("sr-only");
  });

  it("has a close button as a sibling of the link, only with onClose", () => {
    const onClose = vi.fn();
    const { rerender } = render(<Tab label="Home" href="/h" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Tab label="Home" href="/h" onClose={onClose} closeLabel="Close Home" />);
    const close = screen.getByRole("button", { name: "Close Home" });
    expect(screen.getByRole("link").contains(close)).toBe(false);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
