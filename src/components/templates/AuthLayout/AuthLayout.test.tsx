import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthLayout } from "./AuthLayout";

describe("AuthLayout", () => {
  it("is one main landmark with the screen title as the only h1", () => {
    render(
      <AuthLayout brand={<span>ICYP</span>} title="Sign in" description="Use your work account.">
        <form aria-label="Sign in" />
      </AuthLayout>,
    );
    expect(screen.getByRole("main")).toBeTruthy();
    expect(screen.getAllByRole("heading", { level: 1 }).map((h) => h.textContent)).toEqual(["Sign in"]);
    expect(screen.getByText("Use your work account.")).toBeTruthy();
  });

  it("renders the brand panel as a complementary region only when given", () => {
    const { rerender } = render(
      <AuthLayout brand={<span>ICYP</span>} title="Sign in">
        <p>form</p>
      </AuthLayout>,
    );
    expect(screen.queryByRole("complementary")).toBeNull();
    rerender(
      <AuthLayout brand={<span>ICYP</span>} title="Sign in" panel={<p>Welcome</p>} panelLabel="About ICYP">
        <p>form</p>
      </AuthLayout>,
    );
    expect(screen.getByRole("complementary", { name: "About ICYP" })).toBeTruthy();
  });

  it("renders the footer under the card", () => {
    render(
      <AuthLayout brand={<span>ICYP</span>} title="Sign in" footer={<a href="/help">Help</a>}>
        <p>form</p>
      </AuthLayout>,
    );
    expect(screen.getByRole("link", { name: "Help" })).toBeTruthy();
  });
});
