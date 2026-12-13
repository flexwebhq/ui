import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BRANDS, invitationFor } from "@/fixtures";
import { AcceptInvitation } from "./AcceptInvitation";

const invitation = invitationFor("salesperson");

describe("AcceptInvitation", () => {
  it("shows who invited whom and sets a new password", () => {
    const onSubmit = vi.fn();
    render(<AcceptInvitation brand={BRANDS.icyp} invitation={invitation} onSubmit={onSubmit} />);
    expect(screen.getByText(invitation.email)).toBeTruthy();
    expect(screen.getByText(new RegExp(invitation.invitedBy))).toBeTruthy();
    const password = screen.getByLabelText(/^Nueva contraseña/);
    expect(password.getAttribute("autocomplete")).toBe("new-password");
    fireEvent.change(password, { target: { value: "una-clave-larga" } });
    fireEvent.change(screen.getByLabelText(/^Repetí la contraseña/), { target: { value: "una-clave-larga" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));
    expect(onSubmit).toHaveBeenCalledWith("una-clave-larga");
  });

  it("does not submit passwords that do not match, and says why", () => {
    const onSubmit = vi.fn();
    render(<AcceptInvitation brand={BRANDS.icyp} invitation={invitation} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText(/^Nueva contraseña/), { target: { value: "una-clave-larga" } });
    fireEvent.change(screen.getByLabelText(/^Repetí la contraseña/), { target: { value: "otra-clave-larga" } });
    fireEvent.click(screen.getByRole("button", { name: "Crear mi cuenta" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Las contraseñas no coinciden.")).toBeTruthy();
  });

  it("shows no form for an invalid or expired invitation", () => {
    render(<AcceptInvitation brand={BRANDS.icyp} status="expired" />);
    expect(screen.getByRole("heading", { name: "La invitación no es válida" })).toBeTruthy();
    expect(screen.queryByLabelText(/^Nueva contraseña/)).toBeNull();
  });
});
