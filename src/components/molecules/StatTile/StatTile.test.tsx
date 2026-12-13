import { render, screen } from "@testing-library/react";
import { Users } from "lucide-react";
import { describe, expect, it } from "vitest";
import { StatTile } from "./StatTile";

describe("StatTile", () => {
  it("pairs the label with its value", () => {
    render(<StatTile label="Pending invitations" value={3} hint="2 expire this week" icon={Users} />);
    expect(screen.getByRole("term").textContent).toBe("Pending invitations");
    expect(screen.getByRole("definition").textContent).toBe("3");
    expect(screen.getByText("2 expire this week")).toBeTruthy();
  });

  it("links to its list when it has an href, named by its visible text", () => {
    render(<StatTile label="Changes to review" value={5} hint="3 new today" href="/changes" />);
    const link = screen.getByRole("link", { name: /^Changes to review\s*5\s*3 new today$/ });
    expect(link.getAttribute("href")).toBe("/changes");
  });
});
