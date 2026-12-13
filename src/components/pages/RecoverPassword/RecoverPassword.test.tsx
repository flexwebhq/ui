import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BRANDS } from "@/fixtures";
import { RecoverPassword } from "./RecoverPassword";

describe("RecoverPassword", () => {
  it("sends the identifier", () => {
    const onSubmit = vi.fn();
    render(<RecoverPassword brand={BRANDS.icyp} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText(/^Email o usuario/), { target: { value: "ana@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar instrucciones" }));
    expect(onSubmit).toHaveBeenCalledWith({ identifier: "ana@example.com" });
  });

  it("confirms with the same words whether or not the account exists", () => {
    const { unmount } = render(<RecoverPassword brand={BRANDS.icyp} status="sent" defaultIdentifier="ana@example.com" />);
    const known = screen.getByRole("status").textContent;
    unmount();
    render(<RecoverPassword brand={BRANDS.icyp} status="sent" defaultIdentifier="nobody@example.com" />);
    expect(screen.getByRole("status").textContent).toBe(known);
    expect(known).toMatch(/Si hay una cuenta/);
  });

  it("offers a new link when the reset link expired", () => {
    render(<RecoverPassword brand={BRANDS.icyp} status="expired" />);
    expect(screen.getByRole("heading", { name: "El enlace venció" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pedir un enlace nuevo" })).toBeTruthy();
  });
});
