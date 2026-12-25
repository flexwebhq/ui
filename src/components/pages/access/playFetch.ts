// Runs a composed story's MSW handlers as `fetch` in Vitest, as in Storybook (msw/node does not see happy-dom's fetch).
import { getResponse, type RequestHandler } from "msw";
import { vi } from "vitest";

export function answerWith(msw: unknown) {
  // `parameters.msw` of a composed story; typed `MswParameter | undefined` once msw-storybook-addon's CSF augmentation applies.
  const handlers = (msw as { handlers?: Record<string, RequestHandler[]> } | undefined)?.handlers ?? {};
  const all = Object.values(handlers).flat();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(new URL(String(input instanceof Request ? input.url : input), "http://localhost"), init);
    return (await getResponse(all, request)) ?? new Response(null, { status: 599 });
  });
}
