import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { UserChip, initials } from "./UserChip";

describe("initials", () => {
  it("takes the first letters of the first and last word, uppercase", () => {
    expect(initials("ada lovelace")).toBe("AL");
    expect(initials("Grace Brewster Hopper")).toBe("GH");
    expect(initials("  plato ")).toBe("P");
    expect(initials("")).toBe("");
  });
});

describe("UserChip", () => {
  it("shows initials, name and detail", () => {
    render(<UserChip name="Ada Lovelace" detail="Editor" />);
    expect(screen.getByText("AL")).toBeTruthy();
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.getByText("Editor")).toBeTruthy();
  });

  it("shows the image when avatarUrl is given", () => {
    const { container } = render(<UserChip name="Ada Lovelace" avatarUrl="data:image/svg+xml,%3Csvg/%3E" />);
    expect(container.querySelector("img")?.getAttribute("src")).toContain("data:image/svg+xml");
    expect(screen.queryByText("AL")).toBeNull();
  });

  it("keeps the name accessible when compact", () => {
    render(<UserChip name="Ada Lovelace" detail="Editor" compact />);
    expect(screen.getByRole("img", { name: "Ada Lovelace" })).toBeTruthy();
    expect(screen.queryByText("Editor")).toBeNull();
  });
});
