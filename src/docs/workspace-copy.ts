// Storybook demo copy of the workspace shell in Spanish and English, shared by the page stories so they do not repeat it.
// Not part of the library: the shell takes its text as props.
import type { AgentMessage } from "@/components/organisms";
import type { WorkspaceShellCopy } from "@/components/templates";
import { useCopy } from "./locale";

/** The shell's accessible names and labels in the toolbar language. */
export function useWorkspaceCopy(): WorkspaceShellCopy {
  const text = useCopy({
    es: {
      rail: "Apps", tabs: "Pestañas", menu: "menú", noMenu: "Menú", openMenu: "Abrir menú", closeMenu: "Cerrar menú", collapse: "Contraer barra lateral", expand: "Expandir barra lateral",
      sidebar: { loading: "Cargando el menú", emptyTitle: "Sin entradas", noPermissionTitle: "Sin acceso", noPermissionDescription: "Tu rol no incluye esta app." },
      topBar: { search: "Buscar", userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Salir" },
      environment: { production: "Producción", staging: "Pruebas", development: "Desarrollo" },
      pending: (n: number) => `${n} cambios pendientes`, tasks: (n: number) => `${n} tareas`, agent: { idle: "Agente en reposo", working: "Agente trabajando", offline: "Agente sin conexión" },
      status: "Estado del espacio",
      panel: { title: "Agente", open: "Abrir el agente", close: "Cerrar el agente", messages: "Mensajes", composer: "Escribe al agente", send: "Enviar", working: "El agente está trabajando…" },
    },
    en: {
      rail: "Apps", tabs: "Tabs", menu: "menu", noMenu: "Menu", openMenu: "Open menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar",
      sidebar: { loading: "Loading the menu", emptyTitle: "No entries", noPermissionTitle: "No access", noPermissionDescription: "Your role does not include this app." },
      topBar: { search: "Search", userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out" },
      environment: { production: "Production", staging: "Staging", development: "Development" },
      pending: (n: number) => `${n} pending changes`, tasks: (n: number) => `${n} tasks`, agent: { idle: "Agent idle", working: "Agent working", offline: "Agent offline" },
      status: "Workspace status",
      panel: { title: "Agent", open: "Open the agent", close: "Close the agent", messages: "Messages", composer: "Message the agent", send: "Send", working: "The agent is working…" },
    },
  });
  return {
    rail: text.rail, tabs: text.tabs, menuLabel: (name) => (name ? `${name} ${text.menu}` : text.noMenu),
    openMenu: text.openMenu, closeMenu: text.closeMenu, collapseMenu: text.collapse, expandMenu: text.expand,
    sidebar: { label: text.noMenu, ...text.sidebar }, topBar: text.topBar,
    bottomBar: { label: text.status, environment: text.environment, pending: text.pending, tasks: text.tasks, agent: text.agent },
    agent: text.panel,
  };
}

/** A short demo conversation for the agent panel, in the toolbar language. */
export function useAgentMessages(): AgentMessage[] {
  return useCopy({
    es: [{ id: "1", from: "user" as const, text: "Resume los tratos de la semana." }, { id: "2", from: "agent" as const, text: "Hay 3 tratos nuevos y 1 cerrado." }],
    en: [{ id: "1", from: "user" as const, text: "Summarize this week's deals." }, { id: "2", from: "agent" as const, text: "3 new deals and 1 closed." }],
  });
}
