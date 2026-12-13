// Demo copy of the permission matrix in both toolbar languages, shared by its stories and the role editor page.
import type { Locale } from "@/fixtures/types";
import type { PermissionMatrixCopy } from "./PermissionMatrix";

export const PERMISSION_MATRIX_COPY: Record<Locale, PermissionMatrixCopy> = {
  es: {
    label: "Permisos del rol", resource: "Recurso", scope: "Alcance",
    actions: { view: "Ver", create: "Crear", edit: "Editar", delete: "Eliminar", export: "Exportar", approve: "Aprobar", view_as: "Ver como" },
    state: { none: "Sin permiso", allow: "Permitido", deny: "Denegado" },
    cellLabel: (resource, action, state) => `${resource} · ${action}: ${state}`,
    notAvailable: "No aplica",
    scopeCopy: { none: "Sin alcance", namedGroup: "Alcances", groupsGroup: "Grupos de registros", group: (name) => `Grupo: ${name}` },
    named: { own: "Propios", team: "Mi equipo", all: "Todos" },
    scopeLabel: (resource) => `Alcance de ${resource}`,
    scopeRequired: "Necesita un alcance", externalCore: "Nunca para roles externos", broad: "Rol amplio", highRisk: "riesgo alto",
    confirmTitle: (resource, action) => `¿Conceder «${resource} · ${action}»?`,
    confirmBody: "Es un permiso de riesgo alto. Quien tenga este rol podrá hacerlo en todo su alcance, y quedará registrado en la auditoría.",
    confirm: "Conceder", cancel: "Cancelar",
    fieldGroups: "Campos sensibles", fieldGroupHint: (fields) => `Sin esta casilla, ${fields} no aparecen en la API, la interfaz ni el agente.`,
    legend: "Haz clic en una celda para pasar de sin permiso a permitido y a denegado. Una denegación siempre gana sobre otros roles. El punto rojo marca permisos de riesgo alto.",
  },
  en: {
    label: "Role permissions", resource: "Resource", scope: "Scope",
    actions: { view: "View", create: "Create", edit: "Edit", delete: "Delete", export: "Export", approve: "Approve", view_as: "View as" },
    state: { none: "No permission", allow: "Allowed", deny: "Denied" },
    cellLabel: (resource, action, state) => `${resource} · ${action}: ${state}`,
    notAvailable: "Not applicable",
    scopeCopy: { none: "No scope", namedGroup: "Scopes", groupsGroup: "Record groups", group: (name) => `Group: ${name}` },
    named: { own: "Own", team: "My team", all: "All" },
    scopeLabel: (resource) => `${resource} scope`,
    scopeRequired: "Needs a scope", externalCore: "Never for external roles", broad: "Broad role", highRisk: "high risk",
    confirmTitle: (resource, action) => `Grant “${resource} · ${action}”?`,
    confirmBody: "This is a high-risk permission. Anyone with this role will be able to do it across their scope, and it is recorded in the audit.",
    confirm: "Grant", cancel: "Cancel",
    fieldGroups: "Sensitive fields", fieldGroupHint: (fields) => `Without this box, ${fields} disappear from the API, the interface and the agent.`,
    legend: "Click a cell to go from no permission to allowed to denied. A deny always wins over other roles. The red dot marks high-risk permissions.",
  },
};
