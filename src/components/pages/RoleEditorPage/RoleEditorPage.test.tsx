import { composeStories } from "@storybook/react-vite";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetAccessFixtures } from "@/fixtures/access";
import { answerWith } from "../access/playFetch";
import * as stories from "./RoleEditorPage.stories";

const { EditAndExplain, Data, NoPermission, Failure } = composeStories(stories);

describe("Permission editor", () => {
  beforeEach(() => {
    resetAccessFixtures();
    answerWith(Data.parameters.msw.handlers);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("plays: edit a role and see the effective-permissions explanation change", async () => {
    await EditAndExplain.run();
    expect(screen.getByTestId("explain").textContent).toBe("Sí: lo permite Vendedor con alcance Propios.");
  });

  it("keeps the explanation when the high-risk confirmation is cancelled, and blocks saving a scope-less grant", async () => {
    render(<Data />);
    const explanation = await screen.findByTestId("explain");
    fireEvent.click(screen.getByRole("button", { name: /^Clientes · Exportar: Sin permiso/ }));
    fireEvent.click(within(screen.getByRole("alertdialog")).getAllByRole("button", { name: "Cancelar" }).at(-1)!);
    expect(explanation.textContent).toMatch(/^No: ningún rol/);
    fireEvent.change(screen.getByRole("combobox", { name: "Alcance de Clientes" }), { target: { value: "" } });
    expect(screen.getByRole("alert").textContent).toContain("Clientes: necesita un alcance");
    expect((screen.getByRole("button", { name: "Guardar rol" }) as HTMLButtonElement).disabled).toBe(true);
    expect(explanation.textContent).toMatch(/^No: ningún rol/);
  });

  it("shows no permission instead of the matrix to a salesperson", async () => {
    answerWith(NoPermission.parameters.msw.handlers);
    render(<NoPermission />);
    expect(await screen.findByRole("heading", { level: 1, name: "No tienes permiso para ver esta página" })).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("shows the error state when the API fails", async () => {
    answerWith(Failure.parameters.msw.handlers);
    render(<Failure />);
    expect(await screen.findByText("No se pudo cargar el rol")).toBeTruthy();
  });
});
