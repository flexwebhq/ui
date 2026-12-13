import { composeStories } from "@storybook/react-vite";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answerWith } from "../access/playFetch";
import * as stories from "./AuditPage.stories";

const { Data } = composeStories(stories);

describe("Audit", () => {
  beforeEach(() => answerWith(Data.parameters.msw.handlers));
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("filters by category, opens an entry and states the retention", async () => {
    render(<Data />);
    expect(await screen.findByText(/Permisos y soporte se guardan 2 años/)).toBeTruthy();
    fireEvent.change(await screen.findByRole("combobox", { name: "Categoría" }), { target: { value: "denial" } });
    expect(screen.getByText("1 de 6 entradas")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ver detalle: Intentó exportar clientes sin permiso" }));
    const sheet = within(screen.getByRole("dialog", { name: "Entrada de auditoría" }));
    expect(sheet.getByText("permission.denied")).toBeTruthy();
  });
});
