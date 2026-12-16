import { composeStories, setProjectAnnotations } from "@storybook/react-vite";
import { getResponse, type RequestHandler } from "msw";
import { afterAll, beforeAll, describe, it } from "vitest";
import * as preview from "../../../../.storybook/preview";
import * as stories from "./HomePage.stories";

// Runs the RoleSwitch `play` test of the story in happy-dom (CI), so a role that leaks an app fails the build.
// The storybook preview's loader needs a browser (service worker), so the fixtures and home handlers answer through a
// `window.fetch` wrapper over msw's `getResponse`, like .storybook/msw.ts does on plain http.
setProjectAnnotations({ ...preview.default, loaders: [] });

const { RoleSwitch } = composeStories(stories);
const realFetch = window.fetch;

beforeAll(() => {
  const handlers = Object.values((RoleSwitch.parameters.msw as { handlers?: Record<string, RequestHandler[]> } | undefined)?.handlers ?? {}).flat();
  window.fetch = async (input, init) => {
    const request = new Request(new URL(String(input instanceof Request ? input.url : input), "http://localhost"), init);
    return (await getResponse(handlers, request.clone())) ?? realFetch(request);
  };
});
afterAll(() => {
  window.fetch = realFetch;
});

describe("Home stories", () => {
  it("RoleSwitch: switching the role changes the visible apps, cards and pending items", async () => {
    await RoleSwitch.run();
  }, 30_000);
});
