import { render, screen } from "@testing-library/react";
import { FileText } from "lucide-react";
import { describe, expect, it } from "vitest";
import { PendingItem } from "./PendingItem";

describe("PendingItem", () => {
  it("is a list item with its title, detail and status", () => {
    render(
      <ul>
        <PendingItem icon={FileText} title="Home page: new hero" meta="Bruno Díaz · 2 h ago" status={{ label: "Draft", tone: "neutral" }} />
      </ul>,
    );
    const item = screen.getByRole("listitem");
    expect(item.textContent).toContain("Home page: new hero");
    expect(item.textContent).toContain("Bruno Díaz · 2 h ago");
    expect(screen.getByText("Draft").getAttribute("data-slot")).toBe("badge");
  });

  it("links the title when it has an href", () => {
    render(
      <ul>
        <PendingItem title="Quote Q-1042" href="/quotes/q-1042" />
      </ul>,
    );
    expect(screen.getByRole("link", { name: "Quote Q-1042" }).getAttribute("href")).toBe("/quotes/q-1042");
  });
});
