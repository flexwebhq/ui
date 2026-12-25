import type { AppFixture, Permission } from "./types";

const entry = (id: string, es: string, en: string, path: string, permission: Permission) => ({
  id,
  label: { es, en },
  path,
  permission,
});

/** Every app of the demo site, in rail order. The ACL decides which ones (and which entries) a user sees. */
export const APPS: AppFixture[] = [
  {
    id: "website",
    icon: "globe",
    name: { es: "Sitio web", en: "Website" },
    menu: [
      entry("overview", "Resumen", "Overview", "/website", "website:read"),
      entry("menus", "Menús", "Menus", "/website/menus", "website:write"),
      entry("theme", "Tema", "Theme", "/website/theme", "website:manage"),
    ],
  },
  {
    id: "pages",
    icon: "file-text",
    name: { es: "Páginas", en: "Pages" },
    menu: [
      entry("all", "Todas las páginas", "All pages", "/pages", "pages:read"),
      entry("new", "Nueva página", "New page", "/pages/new", "pages:write"),
    ],
  },
  {
    id: "forms",
    icon: "clipboard-list",
    name: { es: "Formularios", en: "Forms" },
    menu: [
      entry("all", "Formularios", "Forms", "/forms", "forms:write"),
      entry("entries", "Respuestas", "Entries", "/forms/entries", "forms:read"),
    ],
  },
  {
    id: "crm",
    icon: "contact",
    name: { es: "CRM", en: "CRM" },
    menu: [
      entry("contacts", "Contactos", "Contacts", "/crm/contacts", "crm:read"),
      entry("deals", "Oportunidades", "Deals", "/crm/deals", "crm:write"),
      entry("reports", "Reportes", "Reports", "/crm/reports", "crm:manage"),
    ],
  },
  {
    id: "quotes",
    icon: "calculator",
    name: { es: "Cotizador", en: "Quotes" },
    menu: [
      entry("mine", "Mis cotizaciones", "My quotes", "/quotes", "quotes:read"),
      entry("new", "Nueva cotización", "New quote", "/quotes/new", "quotes:write"),
    ],
  },
  {
    id: "users",
    icon: "users",
    name: { es: "Usuarios y permisos", en: "Users and permissions" },
    menu: [
      entry("users", "Usuarios", "Users", "/users", "users:manage"),
      entry("roles", "Roles", "Roles", "/users/roles", "users:manage"),
    ],
  },
  {
    id: "account",
    icon: "user-round",
    name: { es: "Mi cuenta", en: "My account" },
    menu: [entry("profile", "Perfil", "Profile", "/account", "account:read")],
  },
];
