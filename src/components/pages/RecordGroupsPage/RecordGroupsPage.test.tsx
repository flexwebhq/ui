import { composeStories } from "@storybook/react-vite";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerWith } from "../access/playFetch";
import * as stories from "./RecordGroupsPage.stories";

const { Data, Empty } = composeStories(stories);

describe("Record groups", () => {
  beforeEach(() => answerWith(Data.parameters.msw.handlers));
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("creates North zone with members picked by hand", async () => {
    render(<Data />);
    fireEvent.click(await screen.findByRole("button", { name: "Crear grupo" }));
    const sheet = within(screen.getByRole("dialog", { name: "Crear grupo de registros" }));
    fireEvent.click(sheet.getByRole("button", { name: "Guardar grupo" }));
    expect(sheet.getByText("Escribe un nombre.")).toBeTruthy();
    fireEvent.change(sheet.getByRole("textbox", { name: /Nombre/ }), { target: { value: "Zona norte" } });
    fireEvent.change(sheet.getByRole("searchbox", { name: "Buscar clientes" }), { target: { value: "monterrey" } });
    for (const box of sheet.getAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(sheet.getByRole("button", { name: "Guardar grupo" }));
    expect(await screen.findByText("Grupo «Zona norte» guardado.")).toBeTruthy();
    const row = screen.getByRole("rowheader", { name: "Zona norte" }).closest("tr")!;
    expect(row.textContent).toContain("3 registros");
  });

  it("shows the empty state", async () => {
    answerWith(Empty.parameters.msw.handlers);
    render(<Empty />);
    expect(await screen.findByRole("heading", { name: "Todavía no hay grupos de registros" })).toBeTruthy();
  });
});
