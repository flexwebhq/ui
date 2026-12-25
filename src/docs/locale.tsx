// Storybook demo copy in Spanish and English, bound to the Content toolbar. Not part of the library: components take
// their text as props.
import { createContext, useContext } from "react";
import type { Locale, Localized } from "@/fixtures/types";

export type { Locale, Localized };

export const LocaleContext = createContext<Locale>("es");

export function toLocale(value: unknown): Locale {
  return value === "en" ? "en" : "es";
}

/** The toolbar language, for example to send it as `Accept-Language` to the MSW fixtures. */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** Picks one language of a bilingual value, such as a fixture's `{ es, en }` name. */
export function localize<T>(copy: Record<Locale, T>, locale: Locale): T {
  return copy[locale];
}

/** Picks the copy of the toolbar language: `useCopy({ es: "Guardar", en: "Save" })`. */
export function useCopy<T>(copy: Record<Locale, T>): T {
  return localize(copy, useLocale());
}
