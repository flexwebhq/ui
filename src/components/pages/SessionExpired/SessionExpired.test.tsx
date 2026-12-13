import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BRANDS, sessionFor } from "@/fixtures";
import { SessionExpired } from "./SessionExpired";

const { user } = sessionFor("manager");

describe("SessionExpired", () => {
  it("asks only for the password of the remembered user", () => {
    const onSubmit = vi.fn();
    render(<SessionExpired brand={BRANDS.icyp} user={user} onSubmit={onSubmit} />);
    expect(screen.getByText(user.name)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Contraseña/), { target: { value: "secret" } });
    fireEvent.click(screen.getByRole("button", { name: "Seguir" }));
    expect(onSubmit).toHaveBeenCalledWith("secret");
  });

  it("without a remembered user, offers the full sign-in", () => {
    render(<SessionExpired brand={BRANDS.icyp} user={null} />);
    expect(screen.queryByLabelText(/^Contraseña/)).toBeNull();
    expect(screen.getByRole("button", { name: "Entrar de nuevo" })).toBeTruthy();
  });
});
