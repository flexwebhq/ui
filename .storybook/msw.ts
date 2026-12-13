import { getResponse, type RequestHandler } from "msw";
import type { SetupWorker } from "msw/browser";

// Starts Mock Service Worker for the msw-storybook-addon loader. Service workers need a secure context (https or
// localhost); the branch review URL is plain http over Tailscale, so there the same handlers answer through a
// `fetch` wrapper instead. Either way, stories never reach a real API: an unhandled request still goes out, so add a
// handler for every endpoint a story calls.
export async function setupMsw(): Promise<SetupWorker> {
  if (window.isSecureContext && "serviceWorker" in navigator) {
    const { setupWorker } = await import("msw/browser");
    const worker = setupWorker();
    await worker.start({ quiet: true, onUnhandledFrame: "bypass" });
    return worker;
  }
  let handlers: RequestHandler[] = [];
  const networkFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const request = new Request(input, init);
    return (await getResponse(handlers, request.clone())) ?? networkFetch(request);
  };
  // Only the part of the worker API that the loader and stories use (`msw.use()` in `beforeEach`).
  const fallback = {
    use: (...next: RequestHandler[]) => void (handlers = [...next, ...handlers]),
    resetHandlers: (...next: RequestHandler[]) => void (handlers = next),
    listHandlers: () => handlers,
  };
  return fallback as unknown as SetupWorker;
}
