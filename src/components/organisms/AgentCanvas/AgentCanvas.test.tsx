import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgentCanvas, type AgentCanvasCopy } from "./AgentCanvas";

const copy: AgentCanvasCopy = {
  title: "Preview", count: (n) => `${n} changes`, list: "Proposed changes", removed: "removed", added: "added", approve: "Approve", discard: "Discard",
};
const changes = [
  { id: "1", label: "Amount", before: "$4,000", after: "$4,800" },
  { id: "2", label: "Stage", before: "Proposal", after: "Negotiation" },
];

describe("AgentCanvas", () => {
  it("wraps the app view in a labelled region", () => {
    render(<AgentCanvas copy={copy}><p>View</p></AgentCanvas>);
    expect(within(screen.getByRole("region", { name: "Preview" })).getByText("View")).toBeTruthy();
  });

  it("without changes shows no list, count or buttons", () => {
    render(<AgentCanvas copy={copy}><p>View</p></AgentCanvas>);
    expect(screen.queryByRole("list")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText(/changes/)).toBeNull();
  });

  it("shows each change as a del/ins diff with screen-reader copy", () => {
    const { container } = render(<AgentCanvas copy={copy} changes={changes}><p>View</p></AgentCanvas>);
    expect(screen.getByText("2 changes")).toBeTruthy();
    const items = within(screen.getByRole("list", { name: "Proposed changes" })).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(container.querySelector("del")?.textContent).toBe("removed: $4,000");
    expect(container.querySelector("ins")?.textContent).toBe("added: $4,800");
    expect(container.querySelector("del")?.className).toContain("line-through");
  });

  it("calls approve and discard", () => {
    const onApprove = vi.fn();
    const onDiscard = vi.fn();
    render(<AgentCanvas copy={copy} changes={changes} onApprove={onApprove} onDiscard={onDiscard}><p>View</p></AgentCanvas>);
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onDiscard).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Discard" }));
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it("bare renders only the children", () => {
    render(<AgentCanvas copy={copy} changes={changes} bare><p>View</p></AgentCanvas>);
    expect(screen.queryByRole("region")).toBeNull();
    expect(screen.getByText("View")).toBeTruthy();
  });
});
