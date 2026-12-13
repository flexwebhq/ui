// Data of the users-and-access pages: one GET per hook, in the toolbar language, answered by MSW in stories.
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/docs/locale";
import { useRole } from "@/docs/role";

export type Loadable<T> = { status: "loading" } | { status: "error" } | { status: "data"; data: T };

/** `GET path`, reloaded when the language, role or path change. `unwrap` picks `data` of list responses. */
export function useApi<T>(path: string | null, unwrap = true): Loadable<T> {
  const locale = useLocale();
  const role = useRole();
  // The answer remembers the request it belongs to; a newer request reads as loading until its answer arrives.
  const key = `${path}|${locale}|${role}`;
  const [answer, setAnswer] = useState<{ key: string; state: Loadable<T> } | null>(null);
  useEffect(() => {
    if (!path) return;
    let live = true;
    fetch(path, { headers: { "accept-language": locale } })
      .then((response) => {
        if (!response.ok) throw new Error(`${path}: ${response.status}`);
        return response.json();
      })
      .then((body) => live && setAnswer({ key, state: { status: "data", data: unwrap ? body.data : body } }))
      .catch(() => live && setAnswer({ key, state: { status: "error" } }));
    return () => {
      live = false;
    };
  }, [key, path, locale, unwrap]);
  return answer?.key === key ? answer.state : { status: "loading" };
}

/** A write to the API (POST, PATCH, PUT) with a JSON body; throws on a non-2xx answer. */
export function useSend() {
  const locale = useLocale();
  return useCallback(
    async <T>(method: "POST" | "PATCH" | "PUT", path: string, body: unknown): Promise<T> => {
      const response = await fetch(path, { method, headers: { "content-type": "application/json", "accept-language": locale }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`${method} ${path}: ${response.status}`);
      return response.json() as Promise<T>;
    },
    [locale],
  );
}

/** Combines several loads: loading while any loads, error if any failed. */
export function all<T extends unknown[]>(...states: { [K in keyof T]: Loadable<T[K]> }): Loadable<T> {
  if (states.some((state) => state.status === "error")) return { status: "error" };
  if (states.some((state) => state.status === "loading")) return { status: "loading" };
  return { status: "data", data: states.map((state) => (state as { data: unknown }).data) as T };
}
