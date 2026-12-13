import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextLink } from "./TextLink";

describe("TextLink", () => {
  it("renders a link with its href", () => {
    render(<TextLink href="/recover">Forgot your password?</TextLink>);
    expect(screen.getByRole("link", { name: "Forgot your password?" }).getAttribute("href")).toBe("/recover");
  });

  it("styles a child button with asChild", () => {
    render(
      <TextLink asChild>
        <button type="button">Use SMS</button>
      </TextLink>,
    );
    const button = screen.getByRole("button", { name: "Use SMS" });
    expect(button.dataset.slot).toBe("text-link");
  });
});
