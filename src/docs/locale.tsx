// Storybook demo copy in Spanish and English. Not part of the library: components take their text as props.
import { createContext, useContext } from "react";

export type Locale = "es" | "en";

export const LocaleContext = createContext<Locale>("es");

export function toLocale(value: unknown): Locale {
  return value === "en" ? "en" : "es";
}

/** Picks the copy of the toolbar language: `useCopy({ es: "Guardar", en: "Save" })`. */
export function useCopy<T>(copy: Record<Locale, T>): T {
  return copy[useContext(LocaleContext)];
}
