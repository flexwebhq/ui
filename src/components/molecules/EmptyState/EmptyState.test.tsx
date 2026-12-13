import { render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("shows a heading at the given level, the description and the action", () => {
    render(
      <EmptyState icon={Inbox} title="No pages yet" headingLevel={3} description="Create the first one." action={<button>New page</button>} />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "No pages yet" })).toBeTruthy();
    expect(screen.getByText("Create the first one.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "New page" })).toBeTruthy();
  });
});
