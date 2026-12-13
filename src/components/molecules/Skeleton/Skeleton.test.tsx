import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("is one busy status with a spoken label and hidden bars", () => {
    render(<Skeleton label="Loading pages" lines={3} />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("aria-busy")).toBe("true");
    expect(status.textContent).toBe("Loading pages");
    expect(status.querySelectorAll("[data-slot=skeleton-bar]")).toHaveLength(3);
  });
});
