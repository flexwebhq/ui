// Storybook demo copy of the workspace shell in Spanish and English, shared by the page stories so they do not repeat it.
// Not part of the library: the shell takes its text as props.
import type { AgentMessage } from "@/components/organisms";
import type { WorkspaceShellCopy } from "@/components/templates";
import { useCopy } from "./locale";

/** The shell's accessible names and labels in the toolbar language. */
export function useWorkspaceCopy(): WorkspaceShellCopy {
  const text = useCopy({
    es: {
      railChrome: { workspace: "Espacio de trabajo", settings: "Ajustes", organization: "Organización", help: "Ayuda" },
      rail: "Apps", tabs: "Pestañas", menu: "menú", noMenu: "Menú", openMenu: "Abrir menú", closeMenu: "Cerrar menú", collapse: "Contraer barra lateral", expand: "Expandir barra lateral",
      sidebar: { loading: "Cargando el menú", emptyTitle: "Sin entradas", noPermissionTitle: "Sin acceso", noPermissionDescription: "Tu rol no incluye esta app." },
      topBar: {
        context: "Contexto", environment: { production: "Producción", staging: "Pruebas", development: "Desarrollo" },
        changesets: (n: number) => (n === 1 ? "1 cambio pendiente" : `${n} cambios pendientes`), jobs: (n: number) => (n === 1 ? "1 tarea" : `${n} tareas`),
        agent: "Copiloto", toLight: "Cambiar a modo claro", toDark: "Cambiar a modo oscuro",
        notifications: (n: number) => (n ? `Notificaciones, ${n} sin leer` : "Notificaciones"),
        userMenu: "Menú de usuario", profile: "Perfil", preferences: "Preferencias", signOut: "Cerrar sesión",
      },
      panel: {
        title: "Copiloto", open: "Abrir el copiloto", shortcut: "⌘L", close: "Cerrar el copiloto", messages: "Mensajes", composer: "Escribile al copiloto", send: "Enviar", working: "El copiloto está trabajando…",
        aclNote: "Uso los mismos datos que ves", newChat: "Nuevo chat", history: "Historial", modeSwitch: "Cambiar de modo", toLead: "Conversar en grande", toSide: "Copiloto al lado", greeting: (name: string) => `Hola, ${name}`,
        capabilities: "Puedo buscar y resumir con tus permisos.", agentLabel: "COPILOTO", jumpToLatest: "Ir al último", attach: "Adjuntar", dictate: "Dictar", model: "Modelo", contextLabel: "Contexto actual", hint: "⌘L para alternar · Enter para enviar",
      },
      canvas: { title: "Vista previa", count: (n: number) => (n === 1 ? "1 cambio propuesto" : `${n} cambios propuestos`), list: "Cambios propuestos", removed: "quitado", added: "añadido", approve: "Aprobar", discard: "Descartar" },
    },
    en: {
      railChrome: { workspace: "Workspace", settings: "Settings", organization: "Organization", help: "Help" },
      rail: "Apps", tabs: "Tabs", menu: "menu", noMenu: "Menu", openMenu: "Open menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar",
      sidebar: { loading: "Loading the menu", emptyTitle: "No entries", noPermissionTitle: "No access", noPermissionDescription: "Your role does not include this app." },
      topBar: {
        context: "Context", environment: { production: "Production", staging: "Staging", development: "Development" },
        changesets: (n: number) => (n === 1 ? "1 pending change" : `${n} pending changes`), jobs: (n: number) => (n === 1 ? "1 job" : `${n} jobs`),
        agent: "Copilot", toLight: "Switch to light mode", toDark: "Switch to dark mode",
        notifications: (n: number) => (n ? `Notifications, ${n} unread` : "Notifications"),
        userMenu: "User menu", profile: "Profile", preferences: "Preferences", signOut: "Sign out",
      },
      panel: {
        title: "Copilot", open: "Open the copilot", shortcut: "⌘L", close: "Close the copilot", messages: "Messages", composer: "Message the copilot", send: "Send", working: "The copilot is working…",
        aclNote: "I use the same data you see", newChat: "New chat", history: "History", modeSwitch: "Switch mode", toLead: "Lead with the copilot", toSide: "Copilot to the side", greeting: (name: string) => `Hi, ${name}`,
        capabilities: "I can search and summarize within your permissions.", agentLabel: "COPILOT", jumpToLatest: "Jump to latest", attach: "Attach", dictate: "Dictate", model: "Model", contextLabel: "Current context", hint: "⌘L to toggle · Enter to send",
      },
      canvas: { title: "Preview", count: (n: number) => (n === 1 ? "1 proposed change" : `${n} proposed changes`), list: "Proposed changes", removed: "removed", added: "added", approve: "Approve", discard: "Discard" },
    },
  });
  return {
    rail: text.rail, tabs: text.tabs, railChrome: text.railChrome, menuLabel: (name) => (name ? `${name} ${text.menu}` : text.noMenu),
    openMenu: text.openMenu, closeMenu: text.closeMenu, collapseMenu: text.collapse, expandMenu: text.expand,
    sidebar: { label: text.noMenu, ...text.sidebar }, topBar: text.topBar,
    agent: text.panel, canvas: text.canvas,
  };
}

/** A short demo conversation for the agent panel, in the toolbar language. */
export function useAgentMessages(): AgentMessage[] {
  return useCopy({
    es: [{ id: "1", from: "user" as const, text: "Resume los tratos de la semana." }, { id: "2", from: "agent" as const, text: "Hay 3 tratos nuevos y 1 cerrado." }],
    en: [{ id: "1", from: "user" as const, text: "Summarize this week's deals." }, { id: "2", from: "agent" as const, text: "3 new deals and 1 closed." }],
  });
}
