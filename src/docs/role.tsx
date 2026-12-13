// The demo role of the Role toolbar. It feeds the fixtures: the MSW handlers answer with that role's session and apps,
// and stories can read it with `useRole()` to build the same data without a request.
import { createContext, useContext } from "react";
import { ROLES, type Localized, type RoleId } from "@/fixtures";

export const ROLE_NAMES: Record<RoleId, Localized> = {
  "site-admin": { es: "Administrador del sitio", en: "Site admin" },
  editor: { es: "Editor", en: "Editor" },
  salesperson: { es: "Vendedor", en: "Salesperson" },
  manager: { es: "Gerente", en: "Manager" },
  "external-client": { es: "Cliente externo", en: "External client" },
};

export const RoleContext = createContext<RoleId>("site-admin");

export function toRole(value: unknown): RoleId {
  return ROLES.includes(value as RoleId) ? (value as RoleId) : "site-admin";
}

export function useRole(): RoleId {
  return useContext(RoleContext);
}
