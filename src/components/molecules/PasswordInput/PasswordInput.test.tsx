import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PasswordInput } from "./PasswordInput";

const labels = { showLabel: "Show password", hideLabel: "Hide password" };

describe("PasswordInput", () => {
  it("hides the value until the toggle is pressed, then hides it again", () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" {...labels} />);
    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");
    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(toggle);
    expect(input.type).toBe("text");
    const hide = screen.getByRole("button", { name: "Hide password" });
    expect(hide.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(hide);
    expect(input.type).toBe("password");
  });

  it("asks password managers for the current password by default", () => {
    render(<PasswordInput aria-label="Password" {...labels} />);
    expect(screen.getByLabelText("Password").getAttribute("autocomplete")).toBe("current-password");
  });

  it("passes field props and invalid state to the input", () => {
    render(<PasswordInput id="pw" aria-label="Password" invalid autoComplete="new-password" {...labels} />);
    const input = screen.getByLabelText("Password");
    expect(input.id).toBe("pw");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("autocomplete")).toBe("new-password");
  });
});
