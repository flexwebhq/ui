import { composeStories } from "@storybook/react-vite";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { fn } from "storybook/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CLIENTS, resetAccessFixtures } from "@/fixtures/access";
import { answerWith } from "../access/playFetch";
import * as stories from "./ViewAsPage.stories";

const { ReasonDialog, SalespersonOwnClients, ManagerTeamClients } = composeStories(stories);
const rows = async (name: RegExp) => within(await screen.findByRole("table", { name })).getAllByRole("rowheader").map((cell) => cell.textContent);
const owned = (...owners: string[]) => CLIENTS.filter((client) => owners.includes(client.owner)).map((client) => client.name).sort();

describe("View as", () => {
  beforeEach(() => {
    resetAccessFixtures();
    answerWith(ReasonDialog.parameters.msw.handlers);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("needs a reason before starting and hides nothing about what it does", async () => {
    render(<ReasonDialog />);
    const dialog = within(await screen.findByRole("dialog", { name: "Ver como Carla Gómez" }));
    expect(screen.getByRole("dialog").textContent).toContain("No verás contraseñas, tokens ni el historial del agente");
    fireEvent.click(dialog.getByRole("button", { name: "Empezar a ver como" }));
    expect(dialog.getByText("Escribe el motivo.")).toBeTruthy();
    expect(screen.queryByText(/Viendo como/)).toBeNull();
  });

  it("shows the salesperson only their own clients, read-only", async () => {
    render(<SalespersonOwnClients />);
    expect(await rows(/Carla Gómez/)).toEqual(owned("usr_carla"));
    expect(screen.getByText(/Viendo como Carla Gómez \(vendedor\) · solo lectura/)).toBeTruthy();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("shows the manager the clients of the team", async () => {
    render(<ManagerTeamClients />);
    expect(await rows(/Diego Herrera/)).toEqual(owned("usr_carla", "usr_fernando", "usr_diego"));
  });

  it("exits back", async () => {
    const onExit = fn();
    render(<SalespersonOwnClients onExit={onExit} />);
    fireEvent.click(await screen.findByRole("button", { name: "Salir" }));
    expect(onExit).toHaveBeenCalledOnce();
    expect(await screen.findByText("La sesión de «ver como» terminó.")).toBeTruthy();
  });
});
