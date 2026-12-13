import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Divider } from "./Divider";

describe("Divider", () => {
  it("is a separator without a label", () => {
    render(<Divider />);
    expect(screen.getByRole("separator")).toBeTruthy();
  });

  it("shows its label between two decorative lines", () => {
    const { container } = render(<Divider label="or" />);
    expect(screen.getByText("or")).toBeTruthy();
    expect(screen.queryByRole("separator")).toBeNull();
    expect(container.querySelectorAll("[aria-hidden]").length).toBe(2);
  });
});
