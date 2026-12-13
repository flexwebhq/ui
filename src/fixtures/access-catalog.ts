// The resources of the ICYP demo site (rows of the permission matrix) and its teams. Quotiva is the CRM/quotes app.
import type { Resource, Team } from "./access-types";

const quotiva = { es: "Quotiva", en: "Quotiva" };
const core = { es: "Núcleo", en: "Core" };

export const RESOURCES: Resource[] = [
  {
    id: "quotiva.clients",
    app: quotiva,
    name: { es: "Clientes", en: "Clients" },
    actions: ["view", "create", "edit", "delete", "export"],
    scopes: ["own", "team", "all"],
    requireRule: true,
    highRisk: ["delete", "export"],
    fieldGroups: [{ id: "personal-data", name: { es: "Datos personales", en: "Personal data" }, fields: { es: "Teléfono, dirección, documento", en: "Phone, address, ID number" } }],
  },
  {
    id: "quotiva.quotes",
    app: quotiva,
    name: { es: "Cotizaciones", en: "Quotes" },
    actions: ["view", "create", "edit", "delete", "export", "approve"],
    scopes: ["own", "team", "all"],
    requireRule: true,
    highRisk: ["approve"],
    fieldGroups: [{ id: "cost-margin", name: { es: "Costo y margen", en: "Cost and margin" }, fields: { es: "Costo, margen, descuento máximo", en: "Cost, margin, maximum discount" } }],
  },
  {
    id: "website.pages",
    app: { es: "Sitio web", en: "Website" },
    name: { es: "Páginas", en: "Pages" },
    actions: ["view", "create", "edit", "delete"],
    scopes: ["own", "all"],
  },
  { id: "core.users", app: core, name: { es: "Usuarios", en: "Users" }, actions: ["view", "create", "edit", "delete", "view_as"], scopes: [], core: true, highRisk: ["delete", "view_as"] },
  { id: "core.roles", app: core, name: { es: "Roles", en: "Roles" }, actions: ["view", "create", "edit", "delete"], scopes: [], core: true, highRisk: ["edit", "delete"] },
  { id: "core.audit", app: core, name: { es: "Auditoría", en: "Audit" }, actions: ["view", "export"], scopes: [], core: true },
];

export const TEAMS: Team[] = [
  { id: "north", name: { es: "Equipo Norte", en: "North team" } },
  { id: "south", name: { es: "Equipo Sur", en: "South team" } },
];
