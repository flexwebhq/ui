import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SectionHeader } from "./SectionHeader";

describe("SectionHeader", () => {
  it("shows the title at the given level, the description, the count and the action", () => {
    render(
      <SectionHeader title="Changes to review" level={3} description="Approve or discard." count={4} countLabel="4 pending" action={<a href="/changes">See all</a>} />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "Changes to review" })).toBeTruthy();
    expect(screen.getByText("Approve or discard.")).toBeTruthy();
    expect(screen.getByLabelText("4 pending").textContent).toBe("4");
    expect(screen.getByRole("link", { name: "See all" })).toBeTruthy();
  });

  it("defaults to a level 2 heading without a count", () => {
    const { container } = render(<SectionHeader title="Apps" />);
    expect(screen.getByRole("heading", { level: 2, name: "Apps" })).toBeTruthy();
    expect(container.querySelector("[data-slot=badge]")).toBeNull();
  });
});
