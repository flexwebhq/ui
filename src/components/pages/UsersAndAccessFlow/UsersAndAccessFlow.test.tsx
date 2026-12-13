import { composeStories } from "@storybook/react-vite";
import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetAccessFixtures } from "@/fixtures/access";
import { answerWith } from "../access/playFetch";
import * as stories from "./UsersAndAccessFlow.stories";

const { InviteAssignViewAs } = composeStories(stories);

describe("Users and access flow", () => {
  beforeEach(() => {
    resetAccessFixtures();
    answerWith(InviteAssignViewAs.parameters.msw.handlers);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("plays: invite a user, assign Salesperson, open View as and see own clients only", async () => {
    await InviteAssignViewAs.run();
    const banner = screen.getByText(/Viendo como Fernando López/).closest("[data-slot=banner]");
    expect(banner?.textContent).toContain("solo lectura");
    expect(banner?.textContent).toContain("quedan 30 min");
    const table = screen.getByRole("table", { name: "Clientes de Quotiva que ve Fernando López" });
    expect(within(table).queryByText("Panadería La Espiga")).toBeNull();
    expect(screen.getByText("Fernando López ve 2 clientes.")).toBeTruthy();
  });
});
