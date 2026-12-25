import { composeStories } from "@storybook/react-vite";
import { render, screen } from "@testing-library/react";
import { getResponse, type RequestHandler } from "msw";
import { userEvent } from "storybook/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_PASSWORD, sessionFor } from "@/fixtures";
import * as stories from "./SignInFlow.stories";

const { Flow } = composeStories(stories);

// The story's own MSW handlers answer fetch, as in Storybook (msw/node does not see happy-dom's fetch).
function answerWith(msw: unknown) {
  // `parameters.msw` of a composed story; typed `MswParameter | undefined` once msw-storybook-addon's CSF augmentation applies.
  const handlers = (msw as { handlers?: Record<string, RequestHandler[]> } | undefined)?.handlers ?? {};
  const all = Object.values(handlers).flat();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(new URL(String(input instanceof Request ? input.url : input), "http://localhost"), init);
    return (await getResponse(all, request)) ?? new Response(null, { status: 599 });
  });
}

describe("Sign-in flow", () => {
  beforeEach(() => answerWith(Flow.parameters.msw));
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("plays login -> second factor -> Inicio", async () => {
    await Flow.run();
    expect(await screen.findByRole("heading", { level: 1, name: "Inicio" })).toBeTruthy();
    expect(screen.getByText(/Ana/)).toBeTruthy();
  });

  it("shows one error for a wrong password, without saying which part was wrong", async () => {
    // Rendering the composed story runs no play: the test types like a person would.
    render(<Flow />);
    await userEvent.type(await screen.findByLabelText(/^Email o usuario/), sessionFor("site-admin").user.email);
    await userEvent.type(screen.getByLabelText(/^Contraseña/), `${DEMO_PASSWORD}x`);
    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(/email, el usuario o la contraseña no son correctos/);
    expect(screen.queryByRole("heading", { name: "Inicio" })).toBeNull();
  });
});
