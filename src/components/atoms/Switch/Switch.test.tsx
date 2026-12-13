import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("announces its state and asks for the opposite one", () => {
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="2FA" checked={false} onCheckedChange={onCheckedChange} />);
    const control = screen.getByRole("switch", { name: "2FA" });
    expect(control.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(control);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
