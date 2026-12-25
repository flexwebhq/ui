// Shared pieces of the users-and-access pages: the data states of a section, and copy and story parameters they reuse.
import { CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Alert, EmptyState, Skeleton } from "@/components/molecules";
import type { AccessRole, LoginMethod, SiteUser } from "@/fixtures/access-types";
import type { Locale, Localized } from "@/fixtures/types";
import type { Loadable } from "./useApi";

/** Loading, error, empty or the data of one section. */
export function DataState<T>({ state, loading, error, isEmpty, empty, children }: {
  state: Loadable<T>;
  loading: string;
  error: { title: string; body: string };
  isEmpty?: (data: T) => boolean;
  empty?: { icon: LucideIcon; title: string; description?: string; action?: ReactNode };
  children: (data: T) => ReactNode;
}) {
  if (state.status === "loading") return <Skeleton label={loading} lines={6} />;
  if (state.status === "error") return <Alert tone="bad" title={error.title}>{error.body}</Alert>;
  if (empty && isEmpty?.(state.data)) return <EmptyState icon={empty.icon ?? CircleAlert} title={empty.title} description={empty.description} action={empty.action} />;
  return <>{children(state.data)}</>;
}

export const ACCESS_COPY = {
  es: {
    status: { active: "Activo", suspended: "Suspendido", invited: "Invitado" } as Record<SiteUser["status"] | "invited", string>,
    logins: { password: "Contraseña", google: "Google", phone: "Teléfono" } as Record<LoginMethod, string>,
    noRoles: "Sin roles",
    external: "Externo",
    never: "Nunca",
    table: {
      sortBy: (header: string) => `Ordenar por ${header}`, pagination: "Paginación", page: (from: number, to: number, total: number) => `${from}–${to} de ${total}`,
      previous: "Anterior", next: "Siguiente", selectAll: "Seleccionar todo en esta página", selectRow: (name: string) => `Seleccionar ${name}`, selected: (n: number) => `${n} seleccionados`, actions: "Acciones",
    },
    errorBody: "Reintenta en unos minutos.",
    cancel: "Cancelar", close: "Cerrar",
  },
  en: {
    status: { active: "Active", suspended: "Suspended", invited: "Invited" } as Record<SiteUser["status"] | "invited", string>,
    logins: { password: "Password", google: "Google", phone: "Phone" } as Record<LoginMethod, string>,
    noRoles: "No roles",
    external: "External",
    never: "Never",
    table: {
      sortBy: (header: string) => `Sort by ${header}`, pagination: "Pagination", page: (from: number, to: number, total: number) => `${from}–${to} of ${total}`,
      previous: "Previous", next: "Next", selectAll: "Select all on this page", selectRow: (name: string) => `Select ${name}`, selected: (n: number) => `${n} selected`, actions: "Actions",
    },
    errorBody: "Try again in a few minutes.",
    cancel: "Cancel", close: "Close",
  },
};

export const formatDate = (iso: string, locale: Locale, time = false) =>
  new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", { dateStyle: "medium", ...(time && { timeStyle: "short" }), timeZone: "UTC" }).format(new Date(iso));

/** Role names of a user, in order, from the roles of the API. */
export const roleNames = (ids: readonly string[], roles: readonly AccessRole[], locale: Locale) =>
  ids.map((id) => roles.find((role) => role.id === id)?.name[locale] ?? id);

export const pick = (copy: Localized, locale: Locale) => copy[locale];

/** Badge tone of each audit retention category. */
export const AUDIT_TONE = { acl: "neutral", support: "accent", action: "neutral", denial: "bad" } as const;
